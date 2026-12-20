"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { apiFetch, downloadAdminPdf } from "@/lib/api";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import type { Paginated, Quotation } from "@/lib/types";
import { Badge, EmptyState, ErrorBanner, Modal, PageHeader } from "@/components/admin/ui";

const STATUS_OPTIONS = ["generated", "sent", "accepted", "expired"] as const;

function statusTone(status: string): "blue" | "green" | "slate" | "amber" {
  if (status === "accepted") return "green";
  if (status === "sent") return "amber";
  if (status === "expired") return "slate";
  return "blue";
}

export default function AdminQuotationsPage() {
  const [data, setData] = useState<Paginated<Quotation> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Quotation | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (query) params.set("q", query);
      if (status) params.set("status", status);
      setData(await apiFetch<Paginated<Quotation>>(`/admin/quotations?${params.toString()}`, { auth: true }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load quotations.");
    } finally {
      setLoading(false);
    }
  }, [page, query, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const download = async (quotation: Quotation) => {
    setDownloading(quotation._id);
    setError("");
    try {
      await downloadAdminPdf(`/admin/quotations/${quotation._id}/pdf`, `${quotation.quotationNo}.pdf`);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "Download failed.");
    } finally {
      setDownloading(null);
    }
  };

  const updateStatus = async (quotation: Quotation, newStatus: string) => {
    setUpdating(true);
    try {
      const updated = await apiFetch<Quotation>(`/admin/quotations/${quotation._id}`, {
        method: "PATCH",
        body: { status: newStatus },
        auth: true,
      });
      setSelected(updated);
      setData((current) =>
        current
          ? { ...current, items: current.items.map((item) => (item._id === updated._id ? updated : item)) }
          : current
      );
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Status update failed.");
    } finally {
      setUpdating(false);
    }
  };

  const remove = async (quotation: Quotation) => {
    if (!window.confirm(`Delete quotation ${quotation.quotationNo}? This cannot be undone.`)) return;
    try {
      await apiFetch(`/admin/quotations/${quotation._id}`, { method: "DELETE", auth: true });
      setSelected(null);
      void load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Delete failed.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Quotations"
        description="Every quotation generated from the estimator is saved here."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setQuery(searchInput.trim());
          }}
          className="flex items-center gap-2"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Quotation no, customer or mobile…"
              className="admin-input w-full pl-9 sm:w-72"
            />
          </div>
          <button type="submit" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
            Search
          </button>
        </form>
        <select
          value={status}
          onChange={(event) => {
            setPage(1);
            setStatus(event.target.value);
          }}
          className="admin-input sm:w-40"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {(query || status || searchInput) && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setQuery("");
              setStatus("");
              setPage(1);
            }}
            className="text-xs font-medium text-slate-400 hover:text-slate-600"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && <div className="mb-4"><ErrorBanner message={error} /></div>}

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3 font-bold">Quotation</th>
                <th className="px-4 py-3 font-bold">Customer</th>
                <th className="px-4 py-3 font-bold">Configuration</th>
                <th className="px-4 py-3 font-bold">Total</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td colSpan={6} className="px-4 py-4">
                      <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : (
                data?.items.map((quotation) => (
                  <tr key={quotation._id} className="transition hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-800">{quotation.quotationNo}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">{formatDate(quotation.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium text-slate-700">{quotation.customer.name}</p>
                      <p className="text-[10px] text-slate-400">{quotation.customer.mobile}</p>
                    </td>
                    <td className="max-w-[220px] px-4 py-3.5">
                      <p className="truncate text-xs text-slate-500">
                        {quotation.config.cameraQty} × {quotation.config.cameraTypeName}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">
                        {quotation.config.resolutionName} · {quotation.config.recorderName} ·{" "}
                        {quotation.config.storageName}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-slate-800">
                      {formatINR(quotation.total)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={statusTone(quotation.status)}>{quotation.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelected(quotation)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-navy/30 hover:text-navy"
                          aria-label="View quotation"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void download(quotation)}
                          disabled={downloading === quotation._id}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-navy/30 hover:text-navy disabled:opacity-50"
                          aria-label="Download PDF"
                        >
                          {downloading === quotation._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && (!data || data.items.length === 0) && (
          <div className="p-4">
            <EmptyState
              title="No quotations found"
              description="Quotations appear here automatically when a customer completes the estimator."
            />
          </div>
        )}

        {data && data.pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-[11px] text-slate-400">
              Page {data.page} of {data.pages} · {data.total} quotations
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(data.pages, current + 1))}
                disabled={page >= data.pages}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Quotation ${selected.quotationNo}` : "Quotation"}
        description={selected ? `Created ${formatDateTime(selected.createdAt)}` : undefined}
        wide
        footer={
          selected ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void remove(selected)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void download(selected)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status</p>
                <select
                  value={selected.status}
                  onChange={(event) => void updateStatus(selected, event.target.value)}
                  disabled={updating}
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Valid until</p>
                <p className="mt-1 text-xs font-semibold text-slate-700">{formatDate(selected.validUntil)}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</p>
                <p className="mt-1 text-sm font-bold text-navy">{formatINR(selected.total)}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer</h3>
              <div className="mt-2 rounded-lg border border-slate-100 p-3 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">{selected.customer.name}</p>
                <p className="mt-0.5">{selected.customer.mobile}</p>
                {selected.customer.email && <p>{selected.customer.email}</p>}
                {selected.customer.address && <p className="mt-1">{selected.customer.address}</p>}
                {selected.customer.notes && (
                  <p className="mt-2 rounded bg-slate-50 p-2 text-slate-500">{selected.customer.notes}</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Configuration</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  `${selected.config.cameraQty} cameras`,
                  ...(selected.config.cameraLines || []).map(
                    (line) => `${line.cameraTypeName.replace(/ Camera$/, "")} × ${line.qty}`
                  ),
                  selected.config.resolutionName,
                  selected.config.recorderName,
                  selected.config.storageName,
                  ...selected.config.addonNames,
                ].map((chip) => (
                  <span key={chip} className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Items</h3>
              <div className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-100">
                {selected.items.map((item, index) => (
                  <div key={`${item.label}-${index}`} className="flex items-start justify-between gap-4 px-3 py-2.5">
                    <div>
                      <p className="text-xs font-medium text-slate-700">{item.label}</p>
                      <p className="text-[10px] text-slate-400">{item.detail}</p>
                    </div>
                    <p className="shrink-0 text-xs font-semibold text-slate-700">{formatINR(item.amount)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 ml-auto max-w-[240px] space-y-1 text-xs">
                <div className="flex justify-between text-slate-500"><span>{selected.taxIncluded ? "Taxable value" : "Subtotal"}</span><span>{formatINR(selected.subtotal)}</span></div>
                <div className="flex justify-between text-slate-500"><span>{selected.taxIncluded ? `GST included (${selected.taxPercent}%)` : `GST (${selected.taxPercent}%)`}</span><span>{formatINR(selected.taxAmount)}</span></div>
                <div className="flex justify-between border-t border-slate-200 pt-1 text-sm font-bold text-navy"><span>Total</span><span>{formatINR(selected.total)}</span></div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
