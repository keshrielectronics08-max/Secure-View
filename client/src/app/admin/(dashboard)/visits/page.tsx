"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  FileText,
  Globe2,
  Loader2,
  MapPin,
  MousePointerClick,
  RefreshCw,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { AnalyticsData } from "@/lib/types";
import { ErrorBanner, PageHeader, StatCard } from "@/components/admin/ui";

const PERIODS = [
  { days: 1, label: "24 hours" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDay(value: string): string {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function locationLabel(city: string, region: string, country: string): string {
  return [city, region, country].filter(Boolean).join(", ") || "Unknown / Local";
}

function deviceLabel(device: string): string {
  if (device === "mobile") return "Mobile";
  if (device === "tablet") return "Tablet";
  if (device === "desktop") return "Desktop";
  return device || "—";
}

export default function AdminVisitsPage() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiFetch<AnalyticsData>(`/admin/analytics?days=${days}`, { auth: true }));
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not load visitor analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void load();
  }, [load]);

  const maxDaily = Math.max(...(data?.daily.map((row) => row.pageviews) || [0]), 1);

  return (
    <div>
      <PageHeader
        title="Website Visits"
        description="Live visitor activity: page views, city-level location from IP, estimator attempts and generated quotations."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
        {PERIODS.map((period) => (
          <button
            key={period.days}
            type="button"
            onClick={() => setDays(period.days)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition ${
              days === period.days ? "bg-navy text-white" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {loading || !data ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="admin-card h-[104px] animate-pulse bg-slate-100/60" />
            ))}
          </div>
          <div className="admin-card h-64 animate-pulse bg-slate-100/60" />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-accent-light px-4 py-3 text-[11px] font-medium text-accent-dark">
            <span>
              <strong>Last 24 hours:</strong> {data.today.uniqueVisitors} visitor
              {data.today.uniqueVisitors === 1 ? "" : "s"}
            </span>
            <span>{data.today.pageviews} page views</span>
            <span>{data.today.estimateAttempts} estimator attempts</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Unique visitors"
              value={data.summary.uniqueVisitors}
              hint={`${data.summary.pageviews} page views`}
              icon={Users}
              tone="navy"
            />
            <StatCard
              label="Estimator page views"
              value={data.summary.estimateViews}
              hint="Opened the estimator"
              icon={Eye}
              tone="blue"
            />
            <StatCard
              label="Estimator attempts"
              value={data.summary.estimateAttempts}
              hint="Completed configuration up to add-ons"
              icon={MousePointerClick}
              tone="amber"
            />
            <StatCard
              label="Quotations generated"
              value={data.summary.quotations}
              hint={`${data.summary.conversionRate}% of attempts`}
              icon={FileText}
              tone="green"
            />
          </div>

          {data.summary.pageviews === 0 && data.recentEvents.length === 0 ? (
            <div className="admin-card p-8 text-center">
              <Globe2 className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No visits recorded yet in this period
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-400">
                Tracking starts from this update. As soon as visitors open the public website,
                their page views, city and estimator attempts will appear here. Admin panel visits
                are not counted.
              </p>
            </div>
          ) : (
            <>
              <div className="admin-card p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-800">Daily traffic</h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Navy = page views · Amber = estimator attempts
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Last {data.periodDays === 1 ? "24 hours" : `${data.periodDays} days`}
                  </span>
                </div>
                <div className="overflow-x-auto pb-1">
                  <div
                    className="flex items-end gap-1.5"
                    style={{ minWidth: `${Math.max(data.daily.length * 34, 320)}px`, height: "140px" }}
                  >
                    {data.daily.map((row) => (
                      <div key={row.date} className="flex min-w-[28px] flex-1 flex-col items-center gap-1.5">
                        <div className="flex h-24 w-full items-end justify-center gap-0.5">
                          <div
                            className="w-2.5 rounded-t bg-navy"
                            style={{
                              height: `${row.pageviews ? Math.max(5, (row.pageviews / maxDaily) * 100) : 2}%`,
                            }}
                            title={`${row.date}: ${row.pageviews} page views, ${row.visitors} visitors`}
                          />
                          <div
                            className="w-2.5 rounded-t bg-accent"
                            style={{
                              height: `${row.estimateAttempts ? Math.max(5, (row.estimateAttempts / maxDaily) * 100) : 0}%`,
                            }}
                            title={`${row.date}: ${row.estimateAttempts} estimator attempts`}
                          />
                        </div>
                        <span className="whitespace-nowrap text-[9px] text-slate-400">
                          {formatDay(row.date)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <div className="admin-card overflow-hidden">
                  <div className="border-b border-slate-100 p-4">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <MapPin className="h-4 w-4 text-accent" /> Visitors by location
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Approximate city from visitor IP (not GPS). Local/unknown = no geo header.
                    </p>
                  </div>
                  {data.topCities.length === 0 ? (
                    <p className="p-5 text-sm text-slate-400">No location data yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.topCities.map((row) => (
                        <div
                          key={`${row.city}-${row.region}-${row.country}`}
                          className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800">{row.city}</p>
                            <p className="text-[11px] text-slate-400">
                              {[row.region, row.country].filter(Boolean).join(", ") || "—"}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                            <span className="rounded-full bg-navy/10 px-2.5 py-1 text-navy">
                              {row.visitors} visitor{row.visitors === 1 ? "" : "s"}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">
                              {row.pageviews} views
                            </span>
                            {row.estimateAttempts > 0 && (
                              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">
                                {row.estimateAttempts} estimate{row.estimateAttempts === 1 ? "" : "s"}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-card overflow-hidden">
                  <div className="border-b border-slate-100 p-4">
                    <h2 className="text-sm font-semibold text-slate-800">Most viewed pages</h2>
                    <p className="mt-0.5 text-xs text-slate-400">Which pages visitors open most.</p>
                  </div>
                  {data.topPages.length === 0 ? (
                    <p className="p-5 text-sm text-slate-400">No page views yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.topPages.map((row) => (
                        <div
                          key={row.path}
                          className="flex items-center justify-between gap-3 px-4 py-3"
                        >
                          <p className="min-w-0 truncate text-xs font-semibold text-slate-700">
                            {row.path === "/" ? "Home page" : row.path}
                          </p>
                          <span className="shrink-0 text-[11px] font-semibold text-slate-500">
                            {row.views} views · {row.visitors} visitors
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
                <div className="admin-card overflow-hidden">
                  <div className="border-b border-slate-100 p-4">
                    <h2 className="text-sm font-semibold text-slate-800">Recent visitor activity</h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Latest page views and estimator attempts. Visitor ID is anonymous.
                    </p>
                  </div>
                  {data.recentEvents.length === 0 ? (
                    <p className="p-5 text-sm text-slate-400">No activity yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.recentEvents.map((event) => (
                        <div key={event.id} className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide ${
                                  event.type === "estimate_attempt"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-accent-light text-accent-dark"
                                }`}
                              >
                                {event.type === "estimate_attempt" ? "Estimator attempt" : "Page view"}
                              </span>
                              <span className="text-xs font-semibold text-slate-700">
                                {event.type === "estimate_attempt"
                                  ? event.details || "Built an estimate"
                                  : event.path === "/"
                                    ? "Home page"
                                    : event.path || "/"}
                              </span>
                              {event.type === "estimate_attempt" && event.amount > 0 && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                  {formatINR(event.amount)}
                                </span>
                              )}
                            </div>
                            <span className="whitespace-nowrap text-[10px] text-slate-400">
                              {formatDateTime(event.createdAt)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {locationLabel(event.city, event.region, event.country)}
                            </span>
                            <span>{deviceLabel(event.device)}</span>
                            <span>Visitor #{event.visitor}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-card overflow-hidden self-start">
                  <div className="border-b border-slate-100 p-4">
                    <h2 className="text-sm font-semibold text-slate-800">Recent quotations</h2>
                    <p className="mt-0.5 text-xs text-slate-400">Generated in this period.</p>
                  </div>
                  {data.recentQuotations.length === 0 ? (
                    <p className="p-5 text-sm text-slate-400">No quotations in this period.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.recentQuotations.map((quotation) => (
                        <div key={quotation._id} className="px-4 py-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-800">
                              {quotation.customer?.name || "Customer"}
                            </p>
                            <p className="text-xs font-bold text-navy">{formatINR(quotation.total)}</p>
                          </div>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {quotation.quotationNo}
                            {quotation.customer?.mobile ? ` · ${quotation.customer.mobile}` : ""}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {formatDateTime(quotation.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
