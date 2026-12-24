"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Aperture,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  Factory,
  FileText,
  GraduationCap,
  HardDrive,
  House,
  Loader2,
  MapPin,
  Minus,
  Network,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Store,
  Video,
  Warehouse,
  Wifi,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { API_ORIGIN, ApiRequestError, apiFetch } from "@/lib/api";
import { addonQuantity, calculateLocalEstimate, cameraTechMode, isAddonApplicable, resolveAddonIds, resolveCameraTech } from "@/lib/estimate";
import { formatDate, formatINR } from "@/lib/format";
import { trackEvent } from "@/lib/track";
import type {
  EstimateItem,
  PricingConfig,
  QuotationResponse,
  Settings,
} from "@/lib/types";
import { WhatsAppIcon } from "@/components/site/WhatsAppFloat";

const STEP_LABELS = [
  "Location",
  "Cameras",
  "Resolution",
  "Recorder",
  "Storage",
  "Add-ons",
  "Details",
];

const LOCATIONS: { name: string; icon: LucideIcon }[] = [
  { name: "Home", icon: House },
  { name: "Office", icon: Building2 },
  { name: "Shop", icon: Store },
  { name: "School", icon: GraduationCap },
  { name: "Factory", icon: Factory },
  { name: "Warehouse", icon: Warehouse },
  { name: "Other", icon: MapPin },
];

const CAMERA_ICONS: Record<string, LucideIcon> = {
  "indoor-dome": Camera,
  "outdoor-bullet": Video,
  ptz: Aperture,
  ip: Network,
  wifi: Wifi,
};

const CAMERA_BLURBS: Record<string, string> = {
  "indoor-dome": "Best for rooms, reception and corridors",
  "outdoor-bullet": "Weatherproof perimeter coverage",
  ptz: "Pan, tilt and zoom across wide areas",
  ip: "High-detail footage over your network",
  wifi: "Quick setup with fewer wires",
};

const DISCLAIMER =
  "Final quotation may vary depending on site inspection, cable length, installation complexity and actual requirements.";

interface EstimatorWizardProps {
  pricing: PricingConfig;
  settings: Settings;
  initial?: { cameras?: string; location?: string; packageName?: string };
}

export function EstimatorWizard({ pricing, settings, initial }: EstimatorWizardProps) {
  const parsedCameras = Number(initial?.cameras);
  const startingCameras =
    Number.isFinite(parsedCameras) && parsedCameras > 0 && parsedCameras <= 256
      ? Math.round(parsedCameras)
      : 0;

  const initialLocation =
    initial?.location &&
    LOCATIONS.some((item) => item.name.toLowerCase() === initial.location?.toLowerCase())
      ? LOCATIONS.find((item) => item.name.toLowerCase() === initial.location?.toLowerCase())!.name
      : "";

  const firstCameraTypeId = pricing.cameraTypes[0]?.id || "";

  const [step, setStep] = useState(1);
  const [location, setLocation] = useState(initialLocation);
  const [otherLocation, setOtherLocation] = useState("");
  const [cameraMix, setCameraMix] = useState<Record<string, number>>(() =>
    startingCameras > 0 && firstCameraTypeId ? { [firstCameraTypeId]: startingCameras } : {}
  );
  const [resolutionId, setResolutionId] = useState("");
  const [recorderType, setRecorderType] = useState<"DVR" | "NVR">("NVR");
  const [recorderId, setRecorderId] = useState("");
  const [storageId, setStorageId] = useState("");
  const [customStorageGB, setCustomStorageGB] = useState(1000);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [customer, setCustomer] = useState({
    name: "",
    mobile: "",
    email: "",
    address: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<QuotationResponse | null>(null);
  const attemptTracked = useRef(false);

  const effectiveLocation = location === "Other" ? otherLocation.trim() || "Other" : location;

  const cameraQty = Object.values(cameraMix).reduce((sum, qty) => sum + (Number(qty) || 0), 0);
  const cameraLines = Object.entries(cameraMix)
    .filter(([, qty]) => qty > 0)
    .map(([cameraTypeId, qty]) => ({ cameraTypeId, qty }));
  const mixSummary = cameraLines
    .map((line) => {
      const type = pricing.cameraTypes.find((item) => item.id === line.cameraTypeId);
      return `${type?.name.replace(/ Camera$/, "") || line.cameraTypeId} ${line.qty}`;
    })
    .join(" · ");
  const resolutionAdd =
    pricing.resolutions.find((item) => item.id === resolutionId)?.priceAdd || 0;
  const techMode = cameraTechMode(cameraLines, pricing.cameraTypes);
  const resolvedAddonIds = resolveAddonIds(pricing.addons, cameraQty, addonIds, techMode);

  const resetMix = () => {
    setCameraMix(firstCameraTypeId ? { [firstCameraTypeId]: Math.max(1, cameraQty) } : {});
  };

  const updateMix = (typeId: string, nextQty: number) => {
    setCameraMix((current) => {
      const copy = { ...current };
      const currentTotal = Object.values(copy).reduce((sum, value) => sum + value, 0);
      const otherTotal = currentTotal - (copy[typeId] || 0);
      const clamped = Math.max(0, Math.min(256 - otherTotal, Math.round(nextQty) || 0));
      if (clamped === 0) delete copy[typeId];
      else copy[typeId] = clamped;
      return copy;
    });
  };

  const estimate = useMemo(
    () =>
      calculateLocalEstimate(
        {
          location: effectiveLocation,
          cameraLines: Object.entries(cameraMix)
            .filter(([, qty]) => qty > 0)
            .map(([cameraTypeId, qty]) => ({ cameraTypeId, qty })),
          resolutionId,
          recorderId,
          storageId,
          customStorageGB,
          addonIds,
        },
        pricing
      ),
    [
      effectiveLocation,
      cameraMix,
      resolutionId,
      recorderId,
      storageId,
      customStorageGB,
      addonIds,
      pricing,
    ]
  );

  const effectiveRecorderType: "DVR" | "NVR" =
    techMode === "ip" ? "NVR" : techMode === "analog" ? "DVR" : recorderType;
  const selectedRecorder = pricing.recorders.find((item) => item.id === recorderId);
  const recordersForType = pricing.recorders.filter(
    (item) => item.type === effectiveRecorderType
  );

  useEffect(() => {
    if (techMode === "mixed") return;
    const forced = techMode === "ip" ? "NVR" : "DVR";
    if (recorderType !== forced) setRecorderType(forced);
    const current = pricing.recorders.find((item) => item.id === recorderId);
    if (current && current.type !== forced) setRecorderId("");
  }, [techMode, recorderType, recorderId, pricing.recorders]);

  const canContinue = (): boolean => {
    switch (step) {
      case 1:
        return Boolean(location) && (location !== "Other" || otherLocation.trim().length > 0);
      case 2:
        return cameraQty >= 1 && cameraQty <= 256 && cameraLines.length > 0;
      case 3:
        return Boolean(resolutionId);
      case 4: {
        const recorder = pricing.recorders.find((item) => item.id === recorderId);
        return recorder?.type === effectiveRecorderType;
      }
      case 5:
        return storageId === "custom" ? customStorageGB >= 100 : Boolean(storageId);
      case 6:
        return true;
      case 7:
        return (
          customer.name.trim().length >= 2 &&
          /^[0-9+\-\s()]{7,18}$/.test(customer.mobile.trim())
        );
      default:
        return false;
    }
  };

  const changeRecorderType = (type: "DVR" | "NVR") => {
    if (type === recorderType) return;
    setRecorderType(type);
    setRecorderId("");
  };

  const toggleAddon = (id: string) => {
    const addon = pricing.addons.find((item) => item.id === id);
    if (!addon || addon.required || addon.autoGroup) return;
    setAddonIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const goNext = () => {
    if (!canContinue()) return;
    if (step < 7) {
      // Reaching the add-ons step means the visitor built a complete estimate
      // (cameras, resolution, recorder and storage) even if they never submit.
      if (step === 5 && estimate && !attemptTracked.current) {
        attemptTracked.current = true;
        trackEvent({
          type: "estimate_attempt",
          path: "/estimator",
          details: `${estimate.config.cameraQty} cameras (${estimate.config.cameraTypeName}) · ${estimate.config.resolutionName} · ${estimate.config.recorderName} · ${estimate.config.storageName}`,
          amount: estimate.total,
        });
      }
      setStep((current) => current + 1);
      return;
    }
    void submitQuotation();
  };

  async function submitQuotation() {
    if (submitting || !estimate) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await apiFetch<QuotationResponse>("/public/quotations", {
        method: "POST",
        body: {
          customer,
          estimate: {
            location: effectiveLocation,
            cameraLines,
            resolutionId,
            recorderId,
            storageId,
            ...(storageId === "custom" ? { customStorageGB } : {}),
            addonIds: resolvedAddonIds,
          },
        },
      });
      setResult(response);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSubmitError(
        error instanceof ApiRequestError
          ? error.message
          : "Could not generate your quotation. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <QuotationResult
        result={result}
        settings={settings}
        onReset={() => {
          setResult(null);
          setStep(1);
          setCustomer({ name: "", mobile: "", email: "", address: "", notes: "" });
        }}
      />
    );
  }

  const summaryRows: { label: string; value: string; step: number }[] = [
    { label: "Location", value: effectiveLocation, step: 1 },
    {
      label: "Cameras",
      value: mixSummary ? `${cameraQty} · ${mixSummary}` : "Not selected",
      step: 2,
    },
    {
      label: "Resolution",
      value: pricing.resolutions.find((item) => item.id === resolutionId)?.name || "Not selected",
      step: 3,
    },
    { label: "Recorder", value: selectedRecorder?.name || "Not selected", step: 4 },
    {
      label: "Storage",
      value:
        storageId === "custom"
          ? `Custom ${customStorageGB}GB`
          : pricing.storage.find((item) => item.id === storageId)?.label || "Not selected",
      step: 5,
    },
    {
      label: "Add-ons",
      value: resolvedAddonIds.length ? `${resolvedAddonIds.length} selected` : "None",
      step: 6,
    },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
      <div>
        {initial?.packageName && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-accent-light px-4 py-2.5 text-xs font-semibold text-accent-dark">
            <Sparkles className="h-3.5 w-3.5" />
            Starting from {initial.packageName}. Adjust anything below.
          </div>
        )}

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
          {STEP_LABELS.map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const done = step > number;
            return (
              <button
                key={label}
                type="button"
                onClick={() => done && setStep(number)}
                disabled={number > step}
                className="flex shrink-0 items-center gap-2"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold transition ${
                    active
                      ? "bg-navy text-white"
                      : done
                        ? "bg-accent-light text-accent-dark"
                        : "bg-mist text-slate-400"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : number}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    active ? "text-navy" : done ? "text-navy-600" : "text-slate-400"
                  }`}
                >
                  {label}
                </span>
                {number < STEP_LABELS.length && <span className="ml-1 h-px w-5 bg-navy/10" />}
              </button>
            );
          })}
        </div>

        <div className="mt-2 h-1 overflow-hidden rounded-full bg-mist">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${(step / 7) * 100}%` }}
          />
        </div>

        <div className="mt-5 rounded-2xl border border-navy/10 bg-white p-5 shadow-soft sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent-dark">
              Step {step} of 7
            </span>
            <span className="text-[11px] font-medium text-slate-400">{STEP_LABELS[step - 1]}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {step === 1 && (
                <StepBlock title="Where will the cameras be installed?" hint="This helps us tune the recommendation.">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {LOCATIONS.map((item) => (
                      <Choice
                        key={item.name}
                        selected={location === item.name}
                        onClick={() => setLocation(item.name)}
                        className="flex items-center gap-3 !p-4"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-light text-accent-dark">
                          <item.icon className="h-4 w-4" />
                        </span>
                        <span className="pr-5 text-sm font-semibold text-navy">{item.name}</span>
                      </Choice>
                    ))}
                  </div>
                  {location === "Other" && (
                    <input
                      className="field-input mt-4"
                      placeholder="Tell us where (e.g. temple, hostel, farmhouse)"
                      value={otherLocation}
                      onChange={(event) => setOtherLocation(event.target.value)}
                      maxLength={80}
                    />
                  )}
                </StepBlock>
              )}

              {step === 2 && (
                <StepBlock
                  title="Build your camera mix"
                  hint="Set how many of each camera type you need. The total updates automatically."
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-mist px-4 py-3">
                    <span className="text-xs font-bold text-navy">
                      {cameraQty} camera{cameraQty === 1 ? "" : "s"} configured
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {cameraLines.length} type{cameraLines.length === 1 ? "" : "s"} selected
                      {cameraQty > 0 && (
                        <button
                          type="button"
                          onClick={resetMix}
                          className="ml-3 font-semibold text-accent-dark hover:underline"
                        >
                          Reset mix
                        </button>
                      )}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {pricing.cameraTypes.map((type) => {
                      const Icon = CAMERA_ICONS[type.id] || Camera;
                      const qty = cameraMix[type.id] || 0;
                      const lineTotal = (type.price + resolutionAdd) * qty;
                      const kind = resolveCameraTech(type);
                      return (
                        <div
                          key={type.id}
                          className={`rounded-xl border p-4 transition ${
                            qty > 0
                              ? "border-navy bg-navy-50/60 ring-1 ring-navy"
                              : "border-navy/10 bg-white"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-light text-accent-dark">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="text-xs font-bold text-navy">
                              {formatINR(type.price)}
                              <span className="font-normal text-slate-400"> / camera</span>
                            </span>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-navy">{type.name}</p>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                                kind === "ip"
                                  ? "bg-sky-50 text-sky-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {kind === "ip" ? "IP · NVR" : "Analog · DVR"}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                            {CAMERA_BLURBS[type.id] || "Professional-grade CCTV camera"}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-3 border-t border-navy/10 pt-3">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateMix(type.id, qty - 1)}
                                disabled={qty <= 0}
                                aria-label={`Remove one ${type.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition hover:bg-mist disabled:opacity-35"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-7 text-center text-sm font-bold text-navy">{qty}</span>
                              <button
                                type="button"
                                onClick={() => updateMix(type.id, qty + 1)}
                                disabled={cameraQty >= 256}
                                aria-label={`Add one ${type.name}`}
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition hover:bg-mist disabled:opacity-35"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span
                              className={`text-[11px] font-bold ${
                                qty > 0 ? "text-navy" : "text-slate-300"
                              }`}
                            >
                              {qty > 0 ? formatINR(lineTotal) : "Not selected"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-4 rounded-xl bg-accent-light px-4 py-3 text-xs leading-relaxed text-accent-dark">
                    <strong>Example:</strong> 2 indoor dome cameras for the living areas plus 4
                    outdoor bullet cameras for the perimeter. The selected resolution applies to all
                    cameras.
                  </p>
                </StepBlock>
              )}

              {step === 3 && (
                <StepBlock title="Select resolution" hint="Higher resolution gives sharper detail but uses more storage.">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {pricing.resolutions.map((resolution) => (
                      <Choice
                        key={resolution.id}
                        selected={resolutionId === resolution.id}
                        onClick={() => setResolutionId(resolution.id)}
                        className="!p-4"
                      >
                        <span className="block pr-5 text-sm font-bold text-navy">{resolution.name}</span>
                        <span className="mt-0.5 block text-[11px] text-slate-400">
                          {resolution.id === "8mp"
                            ? "Ultra-clear 4K detail for large areas"
                            : resolution.id === "5mp"
                              ? "Sharp detail for faces and number plates"
                              : resolution.id === "4mp"
                                ? "Balanced clarity and storage use"
                                : "Everyday HD coverage at the best value"}
                        </span>
                        <span className="mt-2 block text-xs font-bold text-navy">
                          {resolution.priceAdd > 0
                            ? `+ ${formatINR(resolution.priceAdd)} per camera`
                            : "Included in base price"}
                        </span>
                      </Choice>
                    ))}
                  </div>
                </StepBlock>
              )}

              {step === 4 && (
                <StepBlock title="Configure your recorder" hint="The recorder stores and manages footage from every camera.">
                  {techMode === "mixed" ? (
                    <div className="inline-flex rounded-full bg-mist p-1">
                      {(["DVR", "NVR"] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => changeRecorderType(type)}
                          className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                            recorderType === type ? "bg-white text-navy shadow-soft" : "text-slate-400"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-xs font-bold text-navy">
                      <Cpu className="h-3.5 w-3.5 text-accent" />
                      {effectiveRecorderType === "NVR"
                        ? "NVR recorder (for IP cameras)"
                        : "DVR recorder (for HD cameras)"}
                    </div>
                  )}
                  <p className="mt-2 text-[11px] text-slate-400">
                    {effectiveRecorderType === "DVR"
                      ? "DVR works with analog HD cameras and coaxial cabling."
                      : "NVR is built for IP cameras and network-based systems."}
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {recordersForType.map((recorder) => (
                      <Choice
                        key={recorder.id}
                        selected={recorderId === recorder.id}
                        onClick={() => setRecorderId(recorder.id)}
                        className="!p-4"
                      >
                        <span className="block pr-5 text-sm font-bold text-navy">{recorder.name}</span>
                        <span className="mt-0.5 block text-[11px] text-slate-400">
                          {recorder.channels} channels · {recorder.type}
                        </span>
                        <span className="mt-1.5 block text-xs font-bold text-navy">
                          {formatINR(recorder.price)}
                        </span>
                        {recorder.channels >= cameraQty && (
                          <span className="mt-2 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">
                            Fits {cameraQty} cameras
                          </span>
                        )}
                      </Choice>
                    ))}
                  </div>

                  {selectedRecorder && selectedRecorder.channels < cameraQty && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-700">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      This recorder has {selectedRecorder.channels} channels but you selected{" "}
                      {cameraQty} cameras. Consider a higher-channel model.
                    </p>
                  )}
                </StepBlock>
              )}

              {step === 5 && (
                <StepBlock title="Choose storage" hint="Recording retention depends on cameras, resolution and disk size.">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {pricing.storage.map((storage) => (
                      <Choice
                        key={storage.id}
                        selected={storageId === storage.id}
                        onClick={() => setStorageId(storage.id)}
                        className="!p-4"
                      >
                        <span className="flex items-center gap-2 pr-5 text-sm font-bold text-navy">
                          <HardDrive className="h-4 w-4 text-accent" />
                          {storage.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-slate-400">
                          Surveillance-grade hard disk
                        </span>
                        <span className="mt-1.5 block text-xs font-bold text-navy">
                          {formatINR(storage.price)}
                        </span>
                      </Choice>
                    ))}
                  </div>

                  <div
                    className={`mt-3 rounded-xl border p-4 transition ${
                      storageId === "custom" ? "border-navy bg-navy-50/60 ring-1 ring-navy" : "border-navy/10 bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setStorageId("custom")}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <span className="text-sm font-bold text-navy">Custom storage</span>
                      <span className="text-xs font-bold text-navy">
                        {formatINR(customStorageGB * pricing.customStoragePerGB)}
                      </span>
                    </button>
                    {storageId === "custom" && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          min={100}
                          step={100}
                          value={customStorageGB}
                          onChange={(event) => setCustomStorageGB(Number(event.target.value))}
                          className="w-32 rounded-lg border border-navy/15 bg-white px-3 py-2 text-sm font-semibold text-navy outline-none focus:border-accent"
                          aria-label="Custom storage in GB"
                        />
                        <span className="text-xs text-slate-400">
                          GB × {formatINR(pricing.customStoragePerGB)} per GB
                        </span>
                      </div>
                    )}
                  </div>
                </StepBlock>
              )}

              {step === 6 && (
                <StepBlock
                  title="Anything else you need?"
                  hint="Essentials are included automatically. Extras are optional."
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    {pricing.addons.map((addon) => {
                      if (!isAddonApplicable(addon, techMode)) return null;
                      const selected = resolvedAddonIds.includes(addon.id);
                      const locked = addon.required || Boolean(addon.autoGroup);
                      if (addon.autoGroup && !selected) return null;
                      const qty = addonQuantity(addon, cameraQty);
                      const unitLabel =
                        addon.unit === "perCamera"
                          ? "Per camera"
                          : addon.unit === "per8Cameras"
                            ? `Per 8 cameras${qty > 1 ? ` · ×${qty}` : ""}`
                            : "One-time";
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          aria-pressed={selected}
                          disabled={locked}
                          className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                            selected
                              ? "border-navy bg-navy-50/60 ring-1 ring-navy"
                              : "border-navy/10 bg-white hover:border-navy/25"
                          } ${locked ? "cursor-default" : ""}`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              selected
                                ? "border-navy bg-navy text-white"
                                : "border-navy/20 bg-white text-transparent"
                            }`}
                          >
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                          <span className="flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-navy">{addon.name}</span>
                              <span className="text-xs font-bold text-navy">
                                {formatINR(addon.price)}
                              </span>
                            </span>
                            <span className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                              {unitLabel}
                              {addon.required && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-600">
                                  Included
                                </span>
                              )}
                              {addon.autoGroup && (
                                <span className="rounded-full bg-accent-light px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-accent-dark">
                                  Auto · {cameraQty} cameras
                                </span>
                              )}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-4 rounded-xl bg-mist px-4 py-3 text-[11px] leading-relaxed text-slate-500">
                    <strong className="text-navy">Note:</strong>{" "}
                    {techMode === "ip"
                      ? "IP camera system: Cat 6 cable, PoE switch and RJ45 connectors are included; 3+1 cable, BNC/DC connectors and power supply are not needed."
                      : techMode === "analog"
                        ? "Analog HD system: 3+1 cable, BNC/DC connectors and power supply are included; Cat 6 is not needed."
                        : "Mixed system: both analog and IP accessories are included."}{" "}
                    Junction box and installation charge are always included, and cable quantity adjusts per 8 cameras.
                  </p>
                </StepBlock>
              )}

              {step === 7 && (
                <StepBlock title="Where should we send your quotation?" hint="Your quotation is saved and can be downloaded as a PDF.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Full name" required>
                      <input
                        className="field-input"
                        value={customer.name}
                        onChange={(event) =>
                          setCustomer((current) => ({ ...current, name: event.target.value }))
                        }
                        placeholder="Your name"
                        maxLength={100}
                      />
                    </FormField>
                    <FormField label="Mobile number" required>
                      <input
                        className="field-input"
                        value={customer.mobile}
                        onChange={(event) =>
                          setCustomer((current) => ({ ...current, mobile: event.target.value }))
                        }
                        placeholder="+91 98765 43210"
                        maxLength={20}
                        inputMode="tel"
                      />
                    </FormField>
                    <FormField label="Email">
                      <input
                        type="email"
                        className="field-input"
                        value={customer.email}
                        onChange={(event) =>
                          setCustomer((current) => ({ ...current, email: event.target.value }))
                        }
                        placeholder="you@example.com"
                        maxLength={150}
                      />
                    </FormField>
                    <FormField label="Installation address">
                      <input
                        className="field-input"
                        value={customer.address}
                        onChange={(event) =>
                          setCustomer((current) => ({ ...current, address: event.target.value }))
                        }
                        placeholder="Area, city"
                        maxLength={500}
                      />
                    </FormField>
                    <div className="sm:col-span-2">
                      <FormField label="Additional requirements">
                        <textarea
                          className="field-input min-h-[90px] resize-y"
                          value={customer.notes}
                          onChange={(event) =>
                            setCustomer((current) => ({ ...current, notes: event.target.value }))
                          }
                          placeholder="Any specific camera locations, existing wiring, deadlines…"
                          maxLength={1000}
                        />
                      </FormField>
                    </div>
                  </div>

                  {estimate && (
                    <div className="mt-6">
                      <CostSummary
                        items={estimate.items}
                        subtotal={estimate.subtotal}
                        taxPercent={estimate.taxPercent}
                        taxAmount={estimate.taxAmount}
                        total={estimate.total}
                        taxIncluded={estimate.taxIncluded}
                      />
                    </div>
                  )}

                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-[11px] leading-relaxed text-amber-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {DISCLAIMER}
                  </p>

                  {submitError && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-700">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      {submitError}
                    </p>
                  )}
                </StepBlock>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-navy/10 pt-5">
            <button
              type="button"
              onClick={() => setStep((current) => Math.max(1, current - 1))}
              disabled={step === 1}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-navy transition hover:bg-mist disabled:pointer-events-none disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!canContinue() || submitting}
              className="btn-primary !px-5 !py-2.5"
            >
              {step === 7 ? (
                submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4" />
                )
              ) : null}
              {step === 7 ? (submitting ? "Generating…" : "Generate My Quotation") : "Continue"}
              {step < 7 && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-navy">Your estimate</h2>
            <span className="rounded-full bg-accent-light px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-dark">
              Live
            </span>
          </div>

          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Estimated total
          </p>
          <p className="text-2xl font-extrabold tracking-tight text-navy">
            {estimate ? formatINR(estimate.total) : "₹ —"}
          </p>
          <p className="text-[11px] text-slate-400">Inclusive of GST</p>

          <div className="mt-4 divide-y divide-navy/10 border-y border-navy/10 text-xs">
            {summaryRows.map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => row.step < step && setStep(row.step)}
                disabled={row.step >= step}
                className="flex w-full items-center justify-between gap-3 py-2 text-left transition enabled:hover:text-accent-dark disabled:cursor-default"
              >
                <span className="text-slate-400">{row.label}</span>
                <span className="max-w-[60%] truncate text-right font-semibold text-navy">
                  {row.value}
                </span>
              </button>
            ))}
          </div>

          {estimate && (
            <div className="mt-4 space-y-1.5 rounded-xl bg-mist p-3 text-[11px]">
              <div className="flex justify-between text-slate-500">
                <span>Taxable value</span>
                <span>{formatINR(estimate.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>GST included ({estimate.taxPercent}%)</span>
                <span>{formatINR(estimate.taxAmount)}</span>
              </div>
            </div>
          )}

          <p className="mt-4 text-[10px] leading-relaxed text-slate-400">
            Final quotation may vary after a site inspection.
          </p>
        </div>

        <div className="rounded-2xl bg-navy p-5 text-white">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="h-4 w-4" /> Need help choosing?
          </div>
          <p className="mt-1 text-xs leading-relaxed text-navy-100/75">
            Talk to our team and we will build the configuration with you.
          </p>
          {settings.phone && (
            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white"
            >
              <Phone className="h-3.5 w-3.5" /> {settings.phone}
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}

function StepBlock({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-4">
      <h2 className="text-lg font-bold text-navy sm:text-xl">{title}</h2>
      {hint && <p className="mt-1 text-sm text-slate-400">{hint}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Choice({
  selected,
  onClick,
  children,
  className = "",
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative rounded-xl border p-4 text-left transition ${
        selected
          ? "border-navy bg-navy-50/60 ring-1 ring-navy"
          : "border-navy/10 bg-white hover:border-navy/25 hover:bg-mist"
      } ${className}`}
    >
      {children}
      {selected && (
        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-navy text-white">
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="field-label">
        {label} {required && <span className="text-accent">*</span>}
      </span>
      {children}
    </label>
  );
}

function CostSummary({
  items,
  subtotal,
  taxPercent,
  taxAmount,
  total,
  taxIncluded = false,
}: {
  items: EstimateItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  taxIncluded?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-navy/10 bg-mist/60 p-4 sm:p-5">
      <h3 className="text-sm font-bold text-navy">Cost breakdown</h3>
      <div className="mt-3 divide-y divide-navy/10">
        {items.map((item, index) => (
          <div key={`${item.label}-${index}`} className="flex items-start justify-between gap-4 py-2.5">
            <div>
              <p className="text-xs font-semibold text-navy">{item.label}</p>
              <p className="text-[10px] text-slate-400">
                {item.detail}
                {item.qty > 1 ? ` · ${item.qty} × ${formatINR(item.unitPrice)}` : ""}
              </p>
            </div>
            <p className="shrink-0 text-xs font-semibold text-navy">{formatINR(item.amount)}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-1.5 border-t border-navy/10 pt-3 text-xs">
        <div className="flex justify-between text-slate-500">
          <span>{taxIncluded ? "Taxable value" : "Subtotal"}</span>
          <span>{formatINR(subtotal)}</span>
        </div>
        <div className="flex justify-between text-slate-500">
          <span>{taxIncluded ? `GST included (${taxPercent}%)` : `GST (${taxPercent}%)`}</span>
          <span>{formatINR(taxAmount)}</span>
        </div>
        <div className="flex justify-between pt-1 text-base font-extrabold text-navy">
          <span>Estimated total</span>
          <span>{formatINR(total)}</span>
        </div>
      </div>
    </div>
  );
}

function QuotationResult({
  result,
  settings,
  onReset,
}: {
  result: QuotationResponse;
  settings: Settings;
  onReset: () => void;
}) {
  const quotation = result.quotation;
  const [copied, setCopied] = useState(false);
  const pdfHref = `${API_ORIGIN}${result.pdfUrl}`;
  const whatsappNumber = settings.whatsapp?.replace(/[^\d]/g, "");
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(result.whatsappMessage)}`
    : "";

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(quotation.quotationNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-card">
        <div className="relative overflow-hidden bg-navy px-6 py-8 text-white sm:px-8">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> Quotation generated
            </span>
            <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
              Your estimate is ready.
            </h1>
            <p className="mt-1 max-w-lg text-sm text-navy-100/80">
              We have saved your quotation. Download the PDF or send it to our team on WhatsApp.
            </p>

            <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-navy-200">Estimated total</p>
                <p className="text-3xl font-extrabold text-white">{formatINR(quotation.total)}</p>
                <p className="text-[11px] text-navy-200">Incl. GST</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-navy-200">Quotation no.</p>
                <button
                  type="button"
                  onClick={copyNumber}
                  className="mt-1 flex items-center gap-2 text-sm font-bold text-white"
                >
                  {quotation.quotationNo}
                  {copied ? (
                    <CheckCheck className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-navy-200" />
                  )}
                </button>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-navy-200">Valid until</p>
                <p className="mt-1 text-sm font-bold text-white">{formatDate(quotation.validUntil)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h2 className="text-lg font-bold text-navy">Equipment & cost breakdown</h2>
            <div className="mt-4">
              <CostSummary
                items={quotation.items}
                subtotal={quotation.subtotal}
                taxPercent={quotation.taxPercent}
                taxAmount={quotation.taxAmount}
                total={quotation.total}
                taxIncluded={quotation.taxIncluded}
              />
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-[11px] leading-relaxed text-amber-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {DISCLAIMER}
            </p>
          </div>

          <aside className="space-y-4">
            <div className="rounded-xl border border-navy/10 bg-mist p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer</h3>
              <p className="mt-2 text-sm font-bold text-navy">{quotation.customer.name}</p>
              <p className="text-xs text-slate-500">{quotation.customer.mobile}</p>
              {quotation.customer.email && (
                <p className="break-all text-xs text-slate-500">{quotation.customer.email}</p>
              )}
              {quotation.customer.address && (
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {quotation.customer.address}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-navy/10 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Configuration
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  `${quotation.config.cameraQty} cameras`,
                  ...(quotation.config.cameraLines || []).map(
                    (line) => `${line.cameraTypeName.replace(/ Camera$/, "")} × ${line.qty}`
                  ),
                  quotation.config.resolutionName,
                  quotation.config.recorderName,
                  quotation.config.storageName,
                  ...quotation.config.addonNames,
                ].map((chip) => (
                  <span key={chip} className="rounded-full bg-mist px-2.5 py-1 text-[10px] font-medium text-navy-600">
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <a href={pdfHref} target="_blank" rel="noreferrer" className="btn-primary w-full">
                <Download className="h-4 w-4" /> Download PDF Quotation
              </a>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1fb457]"
                >
                  <WhatsAppIcon className="h-4 w-4" /> Send Quotation on WhatsApp
                </a>
              )}
              <Link href="/contact" className="btn-outline w-full">
                <CalendarDays className="h-4 w-4" /> Request Site Visit
              </Link>
              {settings.phone ? (
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="btn-soft w-full">
                  <Phone className="h-4 w-4" /> Talk to Sales Team
                </a>
              ) : (
                <Link href="/support" className="btn-soft w-full">
                  <Phone className="h-4 w-4" /> Talk to Sales Team
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onReset}
          className="text-sm font-semibold text-navy underline decoration-navy/20 underline-offset-4 transition hover:decoration-navy"
        >
          Start a new estimate
        </button>
      </div>
    </div>
  );
}
