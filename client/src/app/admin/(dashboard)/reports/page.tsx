"use client";

import { useEffect, useState } from "react";
import { Download, FileText, IndianRupee, TrendingUp } from "lucide-react";
import { apiFetch, downloadAdminPdf } from "@/lib/api";
import { formatINR, monthLabel } from "@/lib/format";
import type { ReportsData } from "@/lib/types";
import { ErrorBanner, PageHeader, StatCard } from "@/components/admin/ui";

function compactINR(value: number): string {
  if (value >= 10000000) return `INR ${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `INR ${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `INR ${Math.round(value / 1000)}k`;
  return `INR ${value}`;
}

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<ReportsData>("/admin/reports", { auth: true })
      .then(setData)
      .catch((requestError) =>
        setError(requestError instanceof Error ? requestError.message : "Could not load reports.")
      );
  }, []);

  if (error) {
    return (
      <div>
        <PageHeader title="Reports" />
        <ErrorBanner message={error} />
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <PageHeader title="Reports" description="Loading performance data…" />
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="admin-card h-24 animate-pulse bg-slate-100/60" />
          ))}
        </div>
        <div className="admin-card mt-4 h-72 animate-pulse bg-slate-100/60" />
      </div>
    );
  }

  const maxMonthValue = Math.max(...data.quotationMonthly.map((row) => row.value), 1);
  const maxStatus = Math.max(...data.leadsByStatus.map((row) => row.count), 1);

  const exportLeads = async () => {
    try {
      await downloadAdminPdf("/admin/leads/export.csv", "secureview-leads.csv");
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : "Export failed.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Quotation value and lead pipeline at a glance."
        actions={
          <button
            type="button"
            onClick={() => void exportLeads()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export leads CSV
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total quotations" value={data.totals.count} icon={FileText} tone="navy" />
        <StatCard
          label="Total estimated value"
          value={formatINR(data.totals.value)}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="Average quotation"
          value={formatINR(data.totals.average)}
          icon={IndianRupee}
          tone="blue"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Quotation value · recent months</h2>
          {data.quotationMonthly.length === 0 ? (
            <p className="py-16 text-center text-xs text-slate-400">
              No quotations in this period yet.
            </p>
          ) : (
            <div className="mt-6 flex h-56 items-end gap-3">
              {data.quotationMonthly.map((row) => (
                <div
                  key={`${row._id.year}-${row._id.month}`}
                  className="flex h-full flex-1 flex-col items-center justify-end"
                  title={`${monthLabel(row._id.month)} ${row._id.year}: ${row.count} quotations · ${formatINR(row.value)}`}
                >
                  <span className="mb-1.5 text-[9px] font-semibold text-slate-400">
                    {compactINR(row.value)}
                  </span>
                  <div
                    className="w-full max-w-[46px] rounded-t-md bg-gradient-to-t from-accent/60 to-accent transition-all hover:from-accent hover:to-accent-dark"
                    style={{ height: `${Math.max((row.value / maxMonthValue) * 170, 4)}px` }}
                  />
                  <span className="mt-2 text-[10px] font-medium text-slate-400">
                    {monthLabel(row._id.month)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Lead pipeline</h2>
          <div className="mt-4 space-y-3">
            {data.leadsByStatus.map((row) => (
              <div key={row._id}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-slate-500">{row._id}</span>
                  <span className="font-semibold text-slate-700">{row.count}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(row.count / maxStatus) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {data.leadsByStatus.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-400">No leads yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="admin-card mt-4 overflow-hidden">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-sm font-semibold text-slate-800">Camera types requested</h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Which camera types appear most in saved quotations.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-slate-50/70 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-2.5 font-bold">Camera type</th>
                <th className="px-5 py-2.5 font-bold">Quotations</th>
                <th className="px-5 py-2.5 font-bold">Total value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.topCameras.map((row) => (
                <tr key={row._id || "unknown"}>
                  <td className="px-5 py-3 text-xs font-medium text-slate-700">{row._id || "Not specified"}</td>
                  <td className="px-5 py-3 text-xs text-slate-500">{row.count}</td>
                  <td className="px-5 py-3 text-xs font-semibold text-slate-700">{formatINR(row.value)}</td>
                </tr>
              ))}
              {data.topCameras.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-xs text-slate-400">
                    No quotation data yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
