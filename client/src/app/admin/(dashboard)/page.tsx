"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  FileText,
  FolderKanban,
  Mail,
  Plus,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import type { DashboardData } from "@/lib/types";
import { Badge, ErrorBanner, PageHeader, StatCard } from "@/components/admin/ui";

function statusTone(status: string): "blue" | "green" | "slate" | "amber" | "red" {
  if (status === "New") return "blue";
  if (status === "Converted") return "green";
  if (status === "Closed") return "slate";
  if (status === "Follow-up") return "amber";
  return "amber";
}

const quickActions = [
  { href: "/admin/projects", label: "Add a project", icon: FolderKanban },
  { href: "/admin/pricing", label: "Update pricing", icon: SlidersHorizontal },
  { href: "/admin/leads", label: "Review leads", icon: Users },
  { href: "/admin/quotations", label: "View quotations", icon: FileText },
];

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<DashboardData>("/admin/dashboard", { auth: true })
      .then(setData)
      .catch((requestError) =>
        setError(requestError instanceof Error ? requestError.message : "Could not load dashboard.")
      );
  }, []);

  if (error) {
    return (
      <div>
        <PageHeader title="Dashboard" />
        <ErrorBanner message={error} />
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Loading your latest activity…" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="admin-card h-[104px] animate-pulse bg-slate-100/60" />
          ))}
        </div>
        <div className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <div className="admin-card h-72 animate-pulse bg-slate-100/60" />
          <div className="admin-card h-72 animate-pulse bg-slate-100/60" />
        </div>
      </div>
    );
  }

  const maxStatus = Math.max(...data.leadsByStatus.map((row) => row.count), 1);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A quick view of your leads, quotations and content."
        actions={
          <Link
            href="/admin/quotations"
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-navy-800"
          >
            View quotations <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="New leads"
          value={data.counts.newLeads}
          hint={`${data.counts.leads} leads in total`}
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="Quotations"
          value={data.counts.quotations}
          hint="Generated from the estimator"
          icon={FileText}
          tone="navy"
        />
        <StatCard
          label="Quotation value"
          value={formatINR(data.quotationValue)}
          hint={`${data.convertedLeads} leads converted`}
          icon={TrendingUp}
          tone="green"
        />
        <StatCard
          label="Unread messages"
          value={data.counts.unreadMessages}
          hint="From the contact form"
          icon={Mail}
          tone="amber"
        />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="admin-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-800">Recent leads</h2>
            <Link href="/admin/leads" className="text-xs font-semibold text-accent-dark hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-2 divide-y divide-slate-100">
            {data.recentLeads.map((lead) => (
              <div key={lead._id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{lead.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {lead.mobile} · {lead.source} · {formatDate(lead.createdAt)}
                  </p>
                </div>
                <Badge tone={statusTone(lead.status)}>{lead.status}</Badge>
              </div>
            ))}
            {data.recentLeads.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-400">No leads yet.</p>
            )}
          </div>
        </div>

        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Leads by status</h2>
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
              <p className="py-6 text-center text-xs text-slate-400">No lead activity yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="admin-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5">
            <h2 className="text-sm font-semibold text-slate-800">Recent quotations</h2>
            <Link href="/admin/quotations" className="text-xs font-semibold text-accent-dark hover:underline">
              Open
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-slate-50/70 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-2.5 font-bold">Quotation</th>
                  <th className="px-5 py-2.5 font-bold">Customer</th>
                  <th className="px-5 py-2.5 font-bold">Total</th>
                  <th className="px-5 py-2.5 font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentQuotations.map((quotation) => (
                  <tr key={quotation._id}>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-700">{quotation.quotationNo}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{quotation.customer.name}</td>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-800">
                      {formatINR(quotation.total)}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-400">{formatDate(quotation.createdAt)}</td>
                  </tr>
                ))}
                {data.recentQuotations.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-xs text-slate-400">
                      No quotations generated yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-slate-800">Quick actions</h2>
          <div className="mt-3 grid gap-2">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-navy/20 hover:bg-slate-50 hover:text-navy"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-light text-accent-dark">
                  <action.icon className="h-3.5 w-3.5" />
                </span>
                {action.label}
                <ArrowRight className="ml-auto h-3.5 w-3.5 text-slate-300" />
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-navy p-4 text-white">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <CalendarCheck className="h-4 w-4" /> Content at a glance
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-navy-100">
              <span className="rounded-lg bg-white/10 px-2.5 py-2">{data.counts.projects} projects</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-2">{data.counts.services} solutions</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-2">{data.counts.packages} packages</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-2">{data.counts.testimonials} reviews</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/admin/projects" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-semibold text-slate-600 hover:border-navy/25 hover:text-navy">
          <Plus className="h-3 w-3" /> New project
        </Link>
        <Link href="/admin/pricing" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-semibold text-slate-600 hover:border-navy/25 hover:text-navy">
          <SlidersHorizontal className="h-3 w-3" /> Estimator pricing
        </Link>
      </div>
    </div>
  );
}
