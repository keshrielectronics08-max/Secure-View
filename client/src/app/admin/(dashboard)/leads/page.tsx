"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { apiFetch, downloadAdminPdf } from "@/lib/api";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import { LEAD_STATUSES, type Lead, type Paginated } from "@/lib/types";
import { Badge, EmptyState, ErrorBanner, Modal, PageHeader } from "@/components/admin/ui";

function statusTone(status: string): "blue" | "green" | "slate" | "amber" | "red" {
  if (status === "Converted") return "green";
  if (status === "Closed") return "slate";
  if (status === "New") return "blue";
  if (status === "Quotation Sent" || status === "Site Visit Scheduled") return "blue";
  return "amber";
}

export default function AdminLeadsPage() {
  const [data, setData] = useState<Paginated<Lead> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Lead | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (query) params.set("q", query);
      if (status) params.set("status", status);
      setData(await apiFetch<Paginated<Lead>>(`/admin/leads?${params.toString()}`, { auth: true }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load leads.");
    } finally {
      setLoading(false);
    }
  }, [page, query, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const openLead = (lead: Lead) => {
    setSelected(lead);
    setEditStatus(lead.status);
    setEditNotes(lead.notes || "");
  };

  const saveLead = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await apiFetch<Lead>(`/admin/leads/${selected._id}`, {
        method: "PATCH",
        body: { status: editStatus, notes: editNotes },
        auth: true,
      });
      setData((current) =>
        current
          ? { ...current, items: current.items.map((item) => (item._id === updated._id ? updated : item)) }
          : current
      );
      setSelected(null);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update the lead.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (lead: Lead) => {
    if (!window.confirm(`Delete lead from ${lead.name}? This cannot be undone.`)) return;
    try {
      await apiFetch(`/admin/leads/${lead._id}`, { method: "DELETE", auth: true });
      void load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete the lead.");
    }
  };

  const exportCsv = async () => {
    try {
      await downloadAdminPdf("/admin/leads/export.csv", "secureview-leads.csv");
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : "Export failed.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Customer Leads"
        description="Every estimator submission, quotation request, site visit and contact form lands here."
        actions={
          <>
            <button
              type="button"
              onClick={() => void exportCsv()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </>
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
              placeholder="Name, mobile or quotation no…"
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
          className="admin-input sm:w-44"
          aria-label="Filter by lead status"
        >
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((option) => (
            <option key={option} value={option}>{option}</option>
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
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3 font-bold">Lead</th>
                <th className="px-4 py-3 font-bold">Source</th>
                <th className="px-4 py-3 font-bold">Requirement</th>
                <th className="px-4 py-3 font-bold">Estimate</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : (
                data?.items.map((lead) => (
                  <tr key={lead._id} className="transition hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-semibold text-slate-800">{lead.name}</p>
                      <p className="text-[10px] text-slate-400">{lead.mobile}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={lead.source === "estimator" ? "blue" : "slate"}>{lead.source}</Badge>
                    </td>
                    <td className="max-w-[240px] px-4 py-3.5">
                      <p className="truncate text-xs text-slate-500">
                        {lead.configSummary || lead.message || "General enquiry"}
                      </p>
                      {lead.quotationNo && (
                        <p className="text-[10px] text-slate-400">{lead.quotationNo}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                      {lead.estimatedAmount ? formatINR(lead.estimatedAmount) : "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={statusTone(lead.status)}>{lead.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-400">{formatDate(lead.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openLead(lead)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-navy/30 hover:text-navy"
                          aria-label="View lead"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void remove(lead)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete lead"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
              title="No leads found"
              description="Leads appear automatically when customers use the estimator or contact forms."
              action={<Users className="h-8 w-8 text-slate-300" />}
            />
          </div>
        )}

        {data && data.pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
            <p className="text-[11px] text-slate-400">
              Page {data.page} of {data.pages} · {data.total} leads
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
        title={selected ? `Lead · ${selected.name}` : "Lead"}
        description={selected ? `Received ${formatDateTime(selected.createdAt)}` : undefined}
        footer={
          selected ? (
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600">
                Cancel
              </button>
              <button type="button" onClick={() => void saveLead()} disabled={saving} className="rounded-lg bg-navy px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mobile</p>
                <p className="mt-1 font-semibold text-slate-700">{selected.mobile}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Source</p>
                <p className="mt-1 font-semibold capitalize text-slate-700">{selected.source}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Quotation</p>
                <p className="mt-1 font-semibold text-slate-700">{selected.quotationNo || "—"}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Estimated amount</p>
                <p className="mt-1 font-semibold text-slate-700">
                  {selected.estimatedAmount ? formatINR(selected.estimatedAmount) : "—"}
                </p>
              </div>
            </div>

            {selected.email && <p className="text-slate-500"><span className="font-semibold text-slate-700">Email:</span> {selected.email}</p>}
            {selected.address && <p className="text-slate-500"><span className="font-semibold text-slate-700">Address:</span> {selected.address}</p>}
            {selected.configSummary && (
              <div>
                <p className="font-semibold text-slate-700">Selected configuration</p>
                <p className="mt-1 rounded-lg bg-slate-50 p-3 leading-relaxed text-slate-500">{selected.configSummary}</p>
              </div>
            )}
            {selected.message && (
              <div>
                <p className="font-semibold text-slate-700">Message</p>
                <p className="mt-1 rounded-lg bg-slate-50 p-3 leading-relaxed text-slate-500">{selected.message}</p>
              </div>
            )}

            <label className="block">
              <span className="admin-label">Lead status</span>
              <select value={editStatus} onChange={(event) => setEditStatus(event.target.value)} className="admin-input">
                {LEAD_STATUSES.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="admin-label">Admin notes</span>
              <textarea
                value={editNotes}
                onChange={(event) => setEditNotes(event.target.value)}
                rows={4}
                className="admin-input"
                placeholder="Follow-up details, site visit notes, quoted amount…"
              />
            </label>
          </div>
        )}
      </Modal>
    </div>
  );
}
