import type { Addon, EstimateItem, EstimateResult, PricingConfig } from "./types";

export interface CameraMixLine {
  cameraTypeId: string;
  qty: number;
}

export interface EstimateSelection {
  location: string;
  cameraLines: CameraMixLine[];
  resolutionId: string;
  recorderId: string;
  storageId: string;
  customStorageGB: number;
  addonIds: string[];
}

const round = (value: number) => Math.round(value * 100) / 100;

export function addonQuantity(addon: Pick<Addon, "unit">, cameraQty: number): number {
  if (addon.unit === "perCamera") return Math.max(1, cameraQty);
  if (addon.unit === "per8Cameras") return Math.max(1, Math.ceil(cameraQty / 8));
  return 1;
}

/** Mirrors the server's required / auto-tier add-on normalisation. */
export function resolveAddonIds(
  addons: Addon[],
  cameraQty: number,
  requestedIds: string[],
  tech: CameraTech = "mixed"
): string[] {
  const applicable = addons.filter((addon) => isAddonApplicable(addon, tech));
  const chosen = new Set<string>();
  const available = new Set(applicable.map((addon) => addon.id));
  for (const id of requestedIds) if (available.has(id)) chosen.add(id);

  for (const addon of applicable) if (addon.required) chosen.add(addon.id);

  const groups = new Map<string, Addon[]>();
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

  return applicable.filter((addon) => chosen.has(addon.id)).map((addon) => addon.id);
}

export type CameraTech = "analog" | "ip" | "mixed";

const LEGACY_NETWORK_CAMERA_IDS = new Set(["ip", "wifi"]);

/** Mirrors the server: admin-selected `tech`, with legacy id/name fallback. */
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

export function cameraTechMode(
  lines: CameraMixLine[],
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
  addon: Pick<Addon, "tech">,
  tech: CameraTech
): boolean {
  if (tech === "mixed") return true;
  if (!addon.tech || addon.tech === "all") return true;
  return addon.tech === tech;
}

/**
 * Mirrors the server's authoritative calculation so the wizard can show a
 * live preview. The saved quotation is always recalculated on the server.
 */
export function calculateLocalEstimate(
  selection: EstimateSelection,
  pricing: PricingConfig
): EstimateResult | null {
  const resolution = pricing.resolutions.find((item) => item.id === selection.resolutionId);
  const recorder = pricing.recorders.find((item) => item.id === selection.recorderId);
  if (!resolution || !recorder) return null;

  const merged = new Map<string, number>();
  for (const line of selection.cameraLines) {
    const qty = Math.round(Number(line.qty));
    if (!Number.isFinite(qty) || qty < 1) continue;
    const type = pricing.cameraTypes.find((item) => item.id === line.cameraTypeId);
    if (!type) continue;
    merged.set(type.id, (merged.get(type.id) || 0) + qty);
  }

  const cameraLines = Array.from(merged.entries()).map(([id, qty]) => ({
    type: pricing.cameraTypes.find((item) => item.id === id)!,
    qty,
  }));
  const cameraQty = cameraLines.reduce((sum, line) => sum + line.qty, 0);
  if (cameraQty < 1) return null;

  let storageLabel = "";
  let storagePrice = 0;
  if (selection.storageId === "custom") {
    if (selection.customStorageGB < 100) return null;
    storageLabel = `Custom ${selection.customStorageGB}GB`;
    storagePrice = round(selection.customStorageGB * pricing.customStoragePerGB);
  } else {
    const storage = pricing.storage.find((item) => item.id === selection.storageId);
    if (!storage) return null;
    storageLabel = storage.label;
    storagePrice = storage.price;
  }

  const items: EstimateItem[] = [];

  for (const line of cameraLines) {
    const unitPrice = round(line.type.price + resolution.priceAdd);
    items.push({
      label: /camera$/i.test(line.type.name.trim())
        ? line.type.name
        : `${line.type.name} Camera`,
      detail: `${resolution.name} resolution · ${line.qty} cameras`,
      qty: line.qty,
      unitPrice,
      amount: round(unitPrice * line.qty),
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

  const tech = cameraTechMode(
    cameraLines.map((line) => ({ cameraTypeId: line.type.id, qty: line.qty })),
    pricing.cameraTypes
  );
  const addonIds = resolveAddonIds(pricing.addons, cameraQty, selection.addonIds, tech);
  const addonNames: string[] = [];
  for (const addonId of addonIds) {
    const addon = pricing.addons.find((item) => item.id === addonId);
    if (!addon) continue;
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
      amount: round(addon.price * qty),
    });
  }

  const itemsTotal = round(items.reduce((sum, item) => sum + item.amount, 0));
  const taxPercent = pricing.taxPercent;
  // Prices are GST-inclusive: extract the tax portion instead of adding it.
  const taxAmount = round(itemsTotal - (itemsTotal * 100) / (100 + taxPercent));
  const subtotal = round(itemsTotal - taxAmount);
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
      location: selection.location,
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
      storageId: selection.storageId,
      storageName: storageLabel,
      addonIds,
      addonNames,
    },
  };
}
