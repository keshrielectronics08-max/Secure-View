import { ApiError } from "../errors";
import { PricingConfig, type IAddon, type IPricingConfig } from "../models/PricingConfig";
import { roundMoney } from "../utils";

export interface CameraLineInput {
  cameraTypeId: string;
  qty: number;
}

export interface EstimateInput {
  location: string;
  cameraLines: CameraLineInput[];
  resolutionId: string;
  recorderId: string;
  storageId: string;
  customStorageGB?: number;
  addonIds: string[];
}

export interface EstimateItem {
  label: string;
  detail: string;
  qty: number;
  unitPrice: number;
  amount: number;
}

export interface EstimateConfigSnapshot {
  location: string;
  cameraQty: number;
  cameraLines: { cameraTypeId: string; cameraTypeName: string; qty: number }[];
  cameraTypeId: string;
  cameraTypeName: string;
  resolutionId: string;
  resolutionName: string;
  recorderId: string;
  recorderName: string;
  storageId: string;
  storageName: string;
  addonIds: string[];
  addonNames: string[];
}

export interface EstimateResult {
  items: EstimateItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  taxIncluded: boolean;
  currency: string;
  config: EstimateConfigSnapshot;
}

export async function getPricing(): Promise<IPricingConfig> {
  let pricing = await PricingConfig.findOne({ key: "pricing" });
  if (!pricing) pricing = await PricingConfig.create({ key: "pricing" });

  // Backfill camera technology for pricing rows saved before the `tech` field existed.
  let changed = false;
  for (const type of pricing.cameraTypes) {
    if (type.tech !== "analog" && type.tech !== "ip") {
      type.tech = resolveCameraTech(type);
      changed = true;
    }
  }
  if (changed) await pricing.save();
  return pricing;
}

/** Quantity for an add-on line based on the total number of cameras. */
export function addonQuantity(addon: Pick<IAddon, "unit">, cameraQty: number): number {
  if (addon.unit === "perCamera") return Math.max(1, cameraQty);
  if (addon.unit === "per8Cameras") return Math.max(1, Math.ceil(cameraQty / 8));
  return 1;
}

export type CameraTech = "analog" | "ip" | "mixed";

const LEGACY_NETWORK_CAMERA_IDS = new Set(["ip", "wifi"]);

/**
 * Resolves a camera type to analog or IP. Uses the admin-selected `tech`
 * field; legacy records that predate it fall back to id/name heuristics.
 */
export function resolveCameraTech(type: {
  id: string;
  name?: string;
  tech?: string;
}): "analog" | "ip" {
  if (type.tech === "ip" || type.tech === "analog") return type.tech;
  if (LEGACY_NETWORK_CAMERA_IDS.has(type.id)) return "ip";
  if (type.name && /\bip\b|wi-?fi|network/i.test(type.name)) return "ip";
  return "analog";
}

/** Classifies the system from the selected camera lines. */
export function cameraTechMode(
  lines: { cameraTypeId: string; qty: number }[],
  cameraTypes: { id: string; name?: string; tech?: string }[] = []
): CameraTech {
  let network = 0;
  let analog = 0;
  for (const line of lines) {
    if (line.qty < 1) continue;
    const type = cameraTypes.find((item) => item.id === line.cameraTypeId);
    const kind = resolveCameraTech(type ?? { id: line.cameraTypeId });
    if (kind === "ip") network += line.qty;
    else analog += line.qty;
  }
  if (network > 0 && analog === 0) return "ip";
  if (network === 0 && analog > 0) return "analog";
  return "mixed";
}

export function isAddonApplicable(
  addon: Pick<IAddon, "tech">,
  tech: CameraTech
): boolean {
  if (tech === "mixed") return true;
  if (!addon.tech || addon.tech === "all") return true;
  return addon.tech === tech;
}

/**
 * Normalises add-on selection:
 * - add-ons that don't match the camera technology are excluded
 * - required add-ons are always included
 * - within an auto group (e.g. power supply), exactly one matching tier is
 *   selected based on the camera count
 */
export function resolveAddons(
  addons: IAddon[],
  cameraQty: number,
  requestedIds: string[],
  tech: CameraTech = "mixed"
): IAddon[] {
  const applicable = addons.filter((addon) => isAddonApplicable(addon, tech));
  const chosen = new Set<string>();
  const available = new Set(applicable.map((addon) => addon.id));
  for (const id of requestedIds) if (available.has(id)) chosen.add(id);

  for (const addon of applicable) if (addon.required) chosen.add(addon.id);

  const groups = new Map<string, IAddon[]>();
  for (const addon of applicable) {
    if (!addon.autoGroup) continue;
    groups.set(addon.autoGroup, [...(groups.get(addon.autoGroup) || []), addon]);
  }

  for (const group of groups.values()) {
    for (const addon of group) chosen.delete(addon.id);
    const eligible = group
      .filter((addon) => !addon.maxCameras || cameraQty <= addon.maxCameras)
      .sort(
        (a, b) => (a.maxCameras || Number.MAX_SAFE_INTEGER) - (b.maxCameras || Number.MAX_SAFE_INTEGER)
      );
    const selected = eligible[0] || group[group.length - 1];
    if (selected) chosen.add(selected.id);
  }

  return applicable.filter((addon) => chosen.has(addon.id));
}

export async function calculateEstimate(input: EstimateInput): Promise<EstimateResult> {
  const pricing = await getPricing();

  // Merge duplicate camera type selections (e.g. if a client sends the same type twice).
  const merged = new Map<string, number>();
  for (const line of input.cameraLines || []) {
    const qty = Math.round(Number(line.qty));
    if (!Number.isFinite(qty) || qty < 1) {
      throw new ApiError(400, "Each camera type needs at least one camera.");
    }
    const type = pricing.cameraTypes.find((item) => item.id === line.cameraTypeId);
    if (!type) throw new ApiError(400, "Please select a valid camera type.");
    merged.set(type.id, (merged.get(type.id) || 0) + qty);
  }

  const cameraLines = Array.from(merged.entries()).map(([id, qty]) => ({
    type: pricing.cameraTypes.find((item) => item.id === id)!,
    qty,
  }));
  const cameraQty = cameraLines.reduce((sum, line) => sum + line.qty, 0);

  if (cameraQty < 1) throw new ApiError(400, "Add at least one camera to your setup.");
  if (cameraQty > 256) throw new ApiError(400, "A maximum of 256 cameras can be estimated online.");

  const resolution = pricing.resolutions.find((item) => item.id === input.resolutionId);
  if (!resolution) throw new ApiError(400, "Please select a valid camera resolution.");

  const tech = cameraTechMode(
    cameraLines.map((line) => ({ cameraTypeId: line.type.id, qty: line.qty })),
    pricing.cameraTypes
  );

  const recorder = pricing.recorders.find((item) => item.id === input.recorderId);
  if (!recorder) throw new ApiError(400, "Please select a valid DVR/NVR.");
  if (tech === "ip" && recorder.type !== "NVR") {
    throw new ApiError(400, "IP cameras need an NVR recorder. Please choose an NVR.");
  }
  if (tech === "analog" && recorder.type !== "DVR") {
    throw new ApiError(400, "Analog HD cameras need a DVR recorder. Please choose a DVR.");
  }

  let storageLabel = "";
  let storagePrice = 0;
  if (input.storageId === "custom") {
    const gb = Number(input.customStorageGB || 0);
    if (!Number.isFinite(gb) || gb < 100 || gb > 100000) {
      throw new ApiError(400, "Custom storage must be between 100GB and 100000GB.");
    }
    storageLabel = `Custom ${gb}GB`;
    storagePrice = roundMoney(gb * pricing.customStoragePerGB);
  } else {
    const storage = pricing.storage.find((item) => item.id === input.storageId);
    if (!storage) throw new ApiError(400, "Please select a valid storage option.");
    storageLabel = storage.label;
    storagePrice = storage.price;
  }

  const items: EstimateItem[] = [];

  for (const line of cameraLines) {
    const unitPrice = roundMoney(line.type.price + resolution.priceAdd);
    items.push({
      label: /camera$/i.test(line.type.name.trim())
        ? line.type.name
        : `${line.type.name} Camera`,
      detail: `${resolution.name} resolution · ${line.qty} cameras`,
      qty: line.qty,
      unitPrice,
      amount: roundMoney(unitPrice * line.qty),
    });
  }

  items.push({
    label: recorder.name,
    detail: `${recorder.type} recorder · ${recorder.channels} channels`,
    qty: 1,
    unitPrice: recorder.price,
    amount: recorder.price,
  });

  items.push({
    label: `Hard Disk · ${storageLabel}`,
    detail: "Surveillance-grade storage",
    qty: 1,
    unitPrice: storagePrice,
    amount: storagePrice,
  });

  const requestedAddonIds = Array.from(new Set(input.addonIds || []));
  const resolvedAddons = resolveAddons(pricing.addons, cameraQty, requestedAddonIds, tech);
  const addonIds = resolvedAddons.map((addon) => addon.id);
  const addonNames: string[] = [];
  for (const addon of resolvedAddons) {
    const qty = addonQuantity(addon, cameraQty);
    addonNames.push(addon.name);
    items.push({
      label: addon.name,
      detail:
        addon.unit === "perCamera"
          ? "Per camera"
          : addon.unit === "per8Cameras"
            ? "Per 8 cameras"
            : "One-time",
      qty,
      unitPrice: addon.price,
      amount: roundMoney(addon.price * qty),
    });
  }

  const itemsTotal = roundMoney(items.reduce((sum, item) => sum + item.amount, 0));
  const taxPercent = pricing.taxPercent;
  // Admin-entered prices are GST-inclusive: the tax portion is extracted for
  // the breakdown, never added on top of the configured price.
  const taxAmount = roundMoney(itemsTotal - (itemsTotal * 100) / (100 + taxPercent));
  const subtotal = roundMoney(itemsTotal - taxAmount);
  const total = itemsTotal;

  return {
    items,
    subtotal,
    taxPercent,
    taxAmount,
    total,
    taxIncluded: true,
    currency: pricing.currency,
    config: {
      location: input.location,
      cameraQty,
      cameraLines: cameraLines.map((line) => ({
        cameraTypeId: line.type.id,
        cameraTypeName: line.type.name,
        qty: line.qty,
      })),
      cameraTypeId: cameraLines[0]?.type.id || "",
      cameraTypeName: cameraLines.map((line) => `${line.type.name} ×${line.qty}`).join(", "),
      resolutionId: resolution.id,
      resolutionName: resolution.name,
      recorderId: recorder.id,
      recorderName: recorder.name,
      storageId: input.storageId,
      storageName: storageLabel,
      addonIds,
      addonNames,
    },
  };
}

export function summarizeConfig(config: EstimateConfigSnapshot): string {
  const mix = config.cameraLines?.length
    ? config.cameraLines
        .map((line) => `${line.cameraTypeName.replace(/ Camera$/, "")} ×${line.qty}`)
        .join(", ")
    : config.cameraTypeName;
  const parts = [
    config.location,
    `${config.cameraQty} cameras${mix ? ` (${mix})` : ""}`,
    config.resolutionName,
    config.recorderName,
    config.storageName,
  ];
  if (config.addonNames.length) parts.push(`Add-ons: ${config.addonNames.join(", ")}`);
  return parts.join(" · ");
}
