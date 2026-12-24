"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { resolveCameraTech } from "@/lib/estimate";
import type { PricingConfig } from "@/lib/types";
import { ErrorBanner, PageHeader, SuccessBanner } from "@/components/admin/ui";

type CameraRow = PricingConfig["cameraTypes"][number];
type ResolutionRow = PricingConfig["resolutions"][number];
type RecorderRow = PricingConfig["recorders"][number];
type StorageRow = PricingConfig["storage"][number];
type AddonRow = PricingConfig["addons"][number];

type TabKey = "cameras" | "resolutions" | "recorders" | "storage" | "addons" | "installation";

const TABS: { key: TabKey; label: string }[] = [
  { key: "cameras", label: "Cameras" },
  { key: "resolutions", label: "Resolutions" },
  { key: "recorders", label: "DVR / NVR" },
  { key: "storage", label: "Storage" },
  { key: "addons", label: "Cable & Accessories" },
  { key: "installation", label: "Tax & Settings" },
];

const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export default function AdminPricingPage() {
  const [pricing, setPricing] = useState<PricingConfig | null>(null);
  const [tab, setTab] = useState<TabKey>("cameras");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<PricingConfig>("/admin/pricing", { auth: true });
      setPricing({
        ...data,
        cameraTypes: (data.cameraTypes || []).map((type) => ({
          ...type,
          tech: resolveCameraTech(type),
        })),
      });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load pricing.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const patch = (values: Partial<PricingConfig>) =>
    setPricing((current) => (current ? { ...current, ...values } : current));

  const save = async () => {
    if (!pricing) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await apiFetch<PricingConfig>("/admin/pricing", {
        method: "PUT",
        auth: true,
        body: {
          currency: pricing.currency,
          taxPercent: pricing.taxPercent,
          cameraTypes: pricing.cameraTypes,
          resolutions: pricing.resolutions,
          recorders: pricing.recorders,
          storage: pricing.storage,
          addons: pricing.addons,
          customStoragePerGB: pricing.customStoragePerGB,
        },
      });
      setPricing(updated);
      setSuccess("Pricing saved. New estimates use these values immediately.");
      window.setTimeout(() => setSuccess(""), 3000);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save pricing.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Pricing & Configuration"
        description="Every value here powers the online estimator and the quotations it generates."
        actions={
          <>
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Reload
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving || !pricing}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </>
        }
      />

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}
      {success && <div className="mb-4"><SuccessBanner message={success} /></div>}

      <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${
              tab === item.key ? "bg-navy text-white" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading || !pricing ? (
        <div className="admin-card h-64 animate-pulse bg-slate-100/60" />
      ) : (
        <div>
          {tab === "cameras" && (
            <Section
              title="Camera types"
              description="Base price per camera. The selected resolution adds its own surcharge. Technology decides the recorder and accessories: Analog cameras use a DVR with 3+1 cable, IP cameras use an NVR with Cat 6 + PoE."
            >
              <EditableList<CameraRow>
                rows={pricing.cameraTypes}
                onChange={(rows) => patch({ cameraTypes: rows })}
                addLabel="Add camera type"
                makeNew={() => ({
                  id: newId("camera"),
                  name: "New camera",
                  price: 0,
                  tech: "analog",
                })}
                columns={[
                  { key: "name", label: "Camera name" },
                  {
                    key: "tech",
                    label: "Technology (recorder)",
                    type: "select",
                    options: [
                      { label: "Analog HD (DVR)", value: "analog" },
                      { label: "IP (NVR)", value: "ip" },
                    ],
                  },
                  { key: "price", label: "Price (INR)", type: "number" },
                ]}
              />
            </Section>
          )}

          {tab === "resolutions" && (
            <Section
              title="Resolution add-ons"
              description="Added to the camera base price for each camera. Set to 0 for the base resolution."
            >
              <EditableList<ResolutionRow>
                rows={pricing.resolutions}
                onChange={(rows) => patch({ resolutions: rows })}
                addLabel="Add resolution"
                makeNew={() => ({ id: newId("res"), name: "New resolution", priceAdd: 0 })}
                columns={[
                  { key: "name", label: "Resolution label" },
                  { key: "priceAdd", label: "Extra price (INR)", type: "number" },
                ]}
              />
            </Section>
          )}

          {tab === "recorders" && (
            <Section
              title="DVR / NVR recorders"
              description="Channel capacity and price for each recorder. Customers pick one in step 5."
            >
              <EditableList<RecorderRow>
                rows={pricing.recorders}
                onChange={(rows) => patch({ recorders: rows })}
                addLabel="Add recorder"
                makeNew={() => ({
                  id: newId("recorder"),
                  name: "New recorder",
                  type: "NVR",
                  channels: 8,
                  price: 0,
                })}
                columns={[
                  { key: "name", label: "Recorder name" },
                  {
                    key: "type",
                    label: "Type",
                    type: "select",
                    options: [
                      { label: "DVR", value: "DVR" },
                      { label: "NVR", value: "NVR" },
                    ],
                  },
                  { key: "channels", label: "Channels", type: "number" },
                  { key: "price", label: "Price (INR)", type: "number" },
                ]}
              />
            </Section>
          )}

          {tab === "storage" && (
            <Section
              title="Hard disk storage"
              description="Storage options shown in step 6. Custom storage is priced per GB below."
            >
              <EditableList<StorageRow>
                rows={pricing.storage}
                onChange={(rows) => patch({ storage: rows })}
                addLabel="Add storage option"
                makeNew={() => ({ id: newId("storage"), label: "New size", sizeGB: 1000, price: 0 })}
                columns={[
                  { key: "label", label: "Label" },
                  { key: "sizeGB", label: "Size (GB)", type: "number" },
                  { key: "price", label: "Price (INR)", type: "number" },
                ]}
              />
            </Section>
          )}

          {tab === "addons" && (
            <Section
              title="Cable & accessories"
              description="Required items are locked into every estimate. Items sharing an auto group are picked automatically based on camera count (Max cams 0 = unlimited). Tech controls whether an item applies to analog, IP or all systems."
            >
              <EditableList<AddonRow>
                rows={pricing.addons}
                onChange={(rows) => patch({ addons: rows })}
                addLabel="Add accessory"
                makeNew={() => ({
                  id: newId("addon"),
                  key: newId("key"),
                  name: "New accessory",
                  price: 0,
                  unit: "fixed",
                  required: false,
                  autoGroup: "",
                  maxCameras: 0,
                  tech: "all",
                })}
                columns={[
                  { key: "name", label: "Display name" },
                  { key: "price", label: "Price (INR)", type: "number" },
                  {
                    key: "unit",
                    label: "Unit",
                    type: "select",
                    options: [
                      { label: "Per camera", value: "perCamera" },
                      { label: "Per 8 cameras", value: "per8Cameras" },
                      { label: "One-time", value: "fixed" },
                    ],
                  },
                  { key: "required", label: "Required", type: "checkbox" },
                  { key: "autoGroup", label: "Auto group" },
                  { key: "maxCameras", label: "Max cams", type: "number" },
                  {
                    key: "tech",
                    label: "Tech",
                    type: "select",
                    options: [
                      { label: "All", value: "all" },
                      { label: "Analog", value: "analog" },
                      { label: "IP", value: "ip" },
                    ],
                  },
                ]}
              />
            </Section>
          )}

          {tab === "installation" && (
            <Section
              title="Tax, currency & custom storage"
              description="GST is treated as included in the prices you enter. Installation is charged through the add-ons above."
            >
              <div className="admin-card p-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <NumberField
                    label="GST included in prices (%)"
                    value={pricing.taxPercent}
                    onChange={(value) => patch({ taxPercent: value })}
                  />
                  <NumberField
                    label="Custom storage per GB (INR)"
                    value={pricing.customStoragePerGB}
                    onChange={(value) => patch({ customStoragePerGB: value })}
                  />
                  <label className="block">
                    <span className="admin-label">Currency</span>
                    <input
                      className="admin-input"
                      value={pricing.currency}
                      onChange={(event) => patch({ currency: event.target.value })}
                    />
                  </label>
                </div>
                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-400">
                  Prices you enter are treated as <strong>GST-inclusive</strong>: the GST portion is
                  shown as a breakdown on estimates and quotations, but it is never added on top of
                  the configured price.
                </p>
              </div>
            </Section>
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
        <p className="mt-0.5 text-xs text-slate-400">{description}</p>
      </div>
      {children}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      <input
        type="number"
        className="admin-input"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
      />
    </label>
  );
}

interface ListColumn<T> {
  key: keyof T & string;
  label: string;
  type?: "text" | "number" | "select" | "checkbox";
  options?: { label: string; value: string }[];
}

function EditableList<T extends { id: string }>({
  rows,
  columns,
  onChange,
  makeNew,
  addLabel,
}: {
  rows: T[];
  columns: ListColumn<T>[];
  onChange: (rows: T[]) => void;
  makeNew: () => T;
  addLabel: string;
}) {
  const updateRow = (index: number, key: string, value: string | boolean) => {
    onChange(
      rows.map((row, rowIndex) => {
        if (rowIndex !== index) return row;
        const column = columns.find((item) => item.key === key);
        let next: unknown = value;
        if (column?.type === "number") next = Number(value) || 0;
        if (column?.type === "checkbox") next = Boolean(value);
        return { ...row, [key]: next };
      })
    );
  };

  const removeRow = (index: number) =>
    onChange(rows.filter((_, rowIndex) => rowIndex !== index));

  const renderSelect = (column: ListColumn<T>, value: string, onChange: (value: string) => void, className = "") => (
    <select className={`admin-input ${className}`} value={value} onChange={(event) => onChange(event.target.value)}>
      {column.options?.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  const renderInput = (column: ListColumn<T>, value: string, onChange: (value: string) => void, className = "") => (
    <input
      type={column.type === "number" ? "number" : "text"}
      inputMode={column.type === "number" ? "decimal" : undefined}
      className={`admin-input ${className}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );

  return (
    <div className="admin-card overflow-hidden">
      {/* Mobile / APK: roomy labelled cards so prices and details are easy to read and edit */}
      <div className="divide-y divide-slate-100 md:hidden">
        {rows.map((row, index) => (
          <div key={row.id} className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Item {index + 1}
              </span>
              <button
                type="button"
                onClick={() => removeRow(index)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Remove row"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {columns.map((column) => {
                const value = String(row[column.key] ?? "");
                const wide = column.key === "name" || column.key === "label";
                if (column.type === "checkbox") {
                  return (
                    <label key={column.key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
                      <span className="text-sm font-semibold text-slate-600">{column.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(row[column.key])}
                        onChange={(event) => updateRow(index, column.key, event.target.checked)}
                        className="h-5 w-5 rounded border-slate-300 text-accent focus:ring-accent"
                        aria-label={column.label}
                      />
                    </label>
                  );
                }
                return (
                  <label key={column.key} className={`block ${wide ? "sm:col-span-2" : ""}`}>
                    <span className="admin-label">{column.label}</span>
                    {column.type === "select"
                      ? renderSelect(column, value, (next) => updateRow(index, column.key, next), "!py-3 !text-base")
                      : renderInput(column, value, (next) => updateRow(index, column.key, next), "!py-3 !text-base")}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-slate-400">
            Nothing configured yet. Add your first entry below.
          </p>
        )}
      </div>

      {/* Desktop / tablet: wider table with larger inputs */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3 font-bold">
                  {column.label}
                </th>
              ))}
              <th className="w-16 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, index) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-2.5">
                    {column.type === "select" ? (
                      <div className="min-w-[180px]">
                        {renderSelect(column, String(row[column.key] ?? ""), (next) =>
                          updateRow(index, column.key, next),
                          "!py-2.5 !text-sm"
                        )}
                      </div>
                    ) : column.type === "checkbox" ? (
                      <input
                        type="checkbox"
                        checked={Boolean(row[column.key])}
                        onChange={(event) => updateRow(index, column.key, event.target.checked)}
                        className="h-5 w-5 rounded border-slate-300 text-accent focus:ring-accent"
                        aria-label={column.label}
                      />
                    ) : (
                      <div className={column.type === "number" ? "min-w-[120px]" : "min-w-[200px]"}>
                        {renderInput(column, String(row[column.key] ?? ""), (next) =>
                          updateRow(index, column.key, next),
                          "!py-2.5 !text-sm"
                        )}
                      </div>
                    )}
                  </td>
                ))}
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => removeRow(index)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove row"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-400">
                  Nothing configured yet. Add your first entry below.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={() => onChange([...rows, makeNew()])}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-navy/25 hover:text-navy sm:w-auto"
        >
          <Plus className="h-4 w-4" /> {addLabel}
        </button>
      </div>
    </div>
  );
}
