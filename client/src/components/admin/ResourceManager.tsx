"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { apiFetch, uploadImage } from "@/lib/api";
import { SmartImage } from "@/components/ui/SmartImage";
import { EmptyState, ErrorBanner, Modal, PageHeader } from "@/components/admin/ui";

export interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "checkbox" | "select" | "tags" | "lines" | "image" | "images";
  options?: { label: string; value: string }[];
  placeholder?: string;
  help?: string;
  span?: 1 | 2;
}

export interface ColumnDef<T> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
  className?: string;
}

interface ResourceManagerProps<T extends { _id: string }> {
  title: string;
  singular: string;
  description?: string;
  endpoint: string;
  fields: FieldDef[];
  columns: ColumnDef<T>[];
  defaults: Record<string, unknown>;
}

export function ResourceManager<T extends { _id: string }>({
  title,
  singular,
  description,
  endpoint,
  fields,
  columns,
  defaults,
}: ResourceManagerProps<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await apiFetch<T[]>(
        `${endpoint}${query ? `?q=${encodeURIComponent(query)}` : ""}`,
        { auth: true }
      );
      setItems(data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [endpoint, query]);

  useEffect(() => {
    void load();
  }, [load]);

  const buildForm = (item: T | null): Record<string, unknown> => {
    const next: Record<string, unknown> = {};
    for (const field of fields) {
      const source = item
        ? (item as unknown as Record<string, unknown>)[field.key]
        : defaults[field.key];
      if (field.type === "tags") {
        next[field.key] = Array.isArray(source) ? source.join(", ") : source ?? "";
      } else if (field.type === "lines") {
        next[field.key] = Array.isArray(source) ? source.join("\n") : source ?? "";
      } else if (field.type === "images") {
        next[field.key] = Array.isArray(source) ? source : source ? [source] : [];
      } else if (field.type === "checkbox") {
        next[field.key] = Boolean(source);
      } else {
        next[field.key] = source ?? "";
      }
    }
    return next;
  };

  const openCreate = () => {
    setEditing(null);
    setForm(buildForm(null));
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (item: T) => {
    setEditing(item);
    setForm(buildForm(item));
    setFormError("");
    setModalOpen(true);
  };

  const submit = async () => {
    setSaving(true);
    setFormError("");
    try {
      const payload: Record<string, unknown> = {};
      for (const field of fields) {
        const value = form[field.key];
        if (field.type === "tags") {
          payload[field.key] = String(value || "")
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean);
        } else if (field.type === "lines") {
          payload[field.key] = String(value || "")
            .split("\n")
            .map((part) => part.trim())
            .filter(Boolean);
        } else if (field.type === "images") {
          payload[field.key] = Array.isArray(value) ? value.filter(Boolean) : [];
        } else if (field.type === "number") {
          payload[field.key] = Number(value) || 0;
        } else if (field.type === "checkbox") {
          payload[field.key] = Boolean(value);
        } else {
          payload[field.key] = value;
        }
      }

      if (editing) {
        await apiFetch(`${endpoint}/${editing._id}`, { method: "PUT", body: payload, auth: true });
      } else {
        await apiFetch(endpoint, { method: "POST", body: payload, auth: true });
      }
      setModalOpen(false);
      await load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save the record.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await apiFetch(`${endpoint}/${id}`, { method: "DELETE", auth: true });
      setConfirmDelete(null);
      await load();
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not delete the record.");
    }
  };

  const renderValue = (item: T, column: ColumnDef<T>): ReactNode => {
    if (column.render) return column.render(item);
    const raw = (item as unknown as Record<string, unknown>)[column.key];
    if (Array.isArray(raw)) return raw.join(", ") || "—";
    if (typeof raw === "boolean") return raw ? "Yes" : "No";
    if (raw === null || raw === undefined || raw === "") return "—";
    return String(raw);
  };

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add {singular}
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(searchInput.trim());
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}…`}
              className="admin-input w-full pl-9 sm:w-64"
              aria-label={`Search ${title}`}
            />
          </div>
          <button type="submit" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">
            Search
          </button>
          {(query || searchInput) && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setQuery("");
              }}
              className="text-xs font-medium text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          )}
        </form>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>
            {items.length} {items.length === 1 ? "record" : "records"}
          </span>
          <button type="button" onClick={() => void load()} className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-navy">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {loadError && <div className="mb-4"><ErrorBanner message={loadError} /></div>}

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className={`px-4 py-3 font-bold ${column.className || ""}`}>
                    {column.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={index}>
                    {columns.map((column) => (
                      <td key={column.key} className="px-4 py-4">
                        <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                      </td>
                    ))}
                    <td className="px-4 py-4" />
                  </tr>
                ))
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="transition hover:bg-slate-50/60">
                    {columns.map((column) => (
                      <td key={column.key} className={`px-4 py-3.5 align-middle text-slate-600 ${column.className || ""}`}>
                        {renderValue(item, column)}
                      </td>
                    ))}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {confirmDelete === item._id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void remove(item._id)}
                              className="rounded-md bg-rose-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(null)}
                              className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-navy/30 hover:text-navy"
                              aria-label={`Edit ${singular}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(item._id)}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Delete ${singular}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && items.length === 0 && (
          <div className="p-4">
            <EmptyState
              title={`No ${title.toLowerCase()} yet`}
              description={`Create your first ${singular.toLowerCase()} to see it on the website.`}
              action={
                <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-white">
                  <Plus className="h-3.5 w-3.5" /> Add {singular}
                </button>
              }
            />
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${editing ? "Edit" : "Add"} ${singular}`}
        description={editing ? "Update the details and save your changes." : "Fill in the details below."}
        wide
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="resource-form"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editing ? "Save changes" : `Add ${singular}`}
            </button>
          </div>
        }
      >
        <form
          id="resource-form"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          {formError && (
            <div className="sm:col-span-2">
              <ErrorBanner message={formError} />
            </div>
          )}

          {fields.map((field) => (
            <div key={field.key} className={field.span === 2 ? "sm:col-span-2" : ""}>
              {field.type === "checkbox" ? (
                <label className="mt-6 flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(form[field.key])}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, [field.key]: event.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-accent focus:ring-accent"
                  />
                  {field.label}
                </label>
              ) : (
                <>
                  <label className="admin-label" htmlFor={`field-${field.key}`}>
                    {field.label}
                  </label>
                  <FieldInput
                    field={field}
                    value={form[field.key]}
                    onChange={(value) =>
                      setForm((current) => ({ ...current, [field.key]: value }))
                    }
                  />
                </>
              )}
              {field.help && <p className="mt-1 text-[10px] text-slate-400">{field.help}</p>}
            </div>
          ))}
        </form>
      </Modal>
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const id = `field-${field.key}`;
  const stringValue = value === null || value === undefined ? "" : String(value);

  switch (field.type) {
    case "textarea":
      return (
        <textarea
          id={id}
          rows={3}
          className="admin-input"
          value={stringValue}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "number":
      return (
        <input
          id={id}
          type="number"
          className="admin-input"
          value={stringValue}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "select":
      return (
        <select
          id={id}
          className="admin-input"
          value={stringValue}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Select…</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "tags":
      return (
        <input
          id={id}
          className="admin-input"
          value={stringValue}
          placeholder={field.placeholder || "One, two, three"}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "lines":
      return (
        <textarea
          id={id}
          rows={4}
          className="admin-input"
          value={stringValue}
          placeholder={field.placeholder || "One item per line"}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "image":
      return <ImageField value={stringValue} onChange={onChange} />;
    case "images":
      return (
        <ImagesField
          value={Array.isArray(value) ? (value as string[]) : []}
          onChange={onChange}
        />
      );
    default:
      return (
        <input
          id={id}
          className="admin-input"
          value={stringValue}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      );
  }
}

function ImageField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await uploadImage(file);
      onChange(result.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
        {value ? (
          <SmartImage src={value} alt="Preview" width={112} height={80} className="h-full w-full object-cover" />
        ) : (
          <ImageIcon className="h-5 w-5 text-slate-300" />
        )}
      </div>
      <div className="min-w-[200px] flex-1">
        <input
          className="admin-input"
          value={value}
          placeholder="/uploads/image.jpg or https://…"
          onChange={(event) => onChange(event.target.value)}
        />
        <div className="mt-2 flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50">
            {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-[11px] font-medium text-rose-500 hover:underline"
            >
              Remove
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-[10px] text-rose-500">{error}</p>}
      </div>
    </div>
  );
}

function ImagesField({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [urlInput, setUrlInput] = useState("");

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const result = await uploadImage(file);
        uploaded.push(result.url);
      }
      onChange([...value, ...uploaded]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    onChange([...value, url]);
    setUrlInput("");
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {value.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="group relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
          >
            <SmartImage
              src={url}
              alt={`Upload ${index + 1}`}
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-navy/80 text-[8px] font-bold text-white">
              {index + 1}
            </span>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-navy/75 px-0.5 py-0.5 opacity-0 transition group-hover:opacity-100">
              <button
                type="button"
                onClick={() => move(index, -1)}
                className="flex h-4 w-4 items-center justify-center text-[9px] text-white disabled:opacity-30"
                disabled={index === 0}
                aria-label="Move image left"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
                className="flex h-4 w-4 items-center justify-center text-white hover:text-rose-300"
                aria-label="Remove image"
              >
                <X className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                className="flex h-4 w-4 items-center justify-center text-[9px] text-white disabled:opacity-30"
                disabled={index === value.length - 1}
                aria-label="Move image right"
              >
                →
              </button>
            </div>
          </div>
        ))}

        <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-slate-400 transition hover:border-accent hover:text-accent">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span className="text-[9px] font-semibold">{uploading ? "Uploading" : "Add"}</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => void handleFiles(event.target.files)}
          />
        </label>
      </div>

      <div className="mt-2 flex gap-2">
        <input
          className="admin-input"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addUrl();
            }
          }}
          placeholder="Or paste an image URL and press Enter"
        />
        <button
          type="button"
          onClick={addUrl}
          className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
        >
          Add
        </button>
      </div>

      {error && <p className="mt-1 text-[10px] text-rose-500">{error}</p>}
      <p className="mt-1 text-[10px] text-slate-400">
        Order matters: the first image is the main photo. Multiple images power the 360° viewer.
      </p>
    </div>
  );
}
