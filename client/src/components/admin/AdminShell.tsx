"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3,
  Boxes,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderKanban,
  FolderTree,
  Globe2,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings2,
  SlidersHorizontal,
  Star,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { SmartImage } from "@/components/ui/SmartImage";
import { ApiRequestError, apiFetch, clearToken, getToken } from "@/lib/api";
import { initials } from "@/lib/format";
import type { AdminUser } from "@/lib/types";

const NAV: { group: string; items: { href: string; label: string; icon: LucideIcon }[] }[] = [
  {
    group: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/visits", label: "Website Visits", icon: Globe2 },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/categories", label: "Project Categories", icon: FolderTree },
      { href: "/admin/services", label: "Solutions & Services", icon: Layers },
      { href: "/admin/packages", label: "CCTV Packages", icon: Boxes },
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/testimonials", label: "Testimonials", icon: Star },
      { href: "/admin/banners", label: "Website Banners", icon: ImageIcon },
    ],
  },
  {
    group: "Estimator",
    items: [
      { href: "/admin/pricing", label: "Pricing & Configuration", icon: SlidersHorizontal },
    ],
  },
  {
    group: "Sales",
    items: [
      { href: "/admin/quotations", label: "Quotations", icon: FileText },
      { href: "/admin/leads", label: "Customer Leads", icon: Users },
      { href: "/admin/messages", label: "Contact Messages", icon: Mail },
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    group: "System",
    items: [{ href: "/admin/settings", label: "Website Settings", icon: Settings2 }],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname.startsWith(href);
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    apiFetch<{ admin: AdminUser }>("/admin/auth/me", { auth: true })
      .then((data) => {
        if (!cancelled) setAdmin(data.admin);
      })
      .catch((error) => {
        if (cancelled) return;
        // Only an explicit 401 means the session is invalid. A network hiccup
        // must never wipe the saved session and force a fresh login.
        if (error instanceof ApiRequestError && error.status === 401) {
          clearToken();
          router.replace("/admin/login");
        } else {
          setLoadError("Could not reach the server. Check your internet connection and try again.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  useEffect(() => {
    const onProfileUpdate = (event: Event) => {
      const detail = (event as CustomEvent<AdminUser>).detail;
      if (detail) setAdmin(detail);
    };
    window.addEventListener("secureview:admin-updated", onProfileUpdate);
    return () => window.removeEventListener("secureview:admin-updated", onProfileUpdate);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
        <p className="max-w-sm text-sm text-slate-500">{loadError}</p>
        <button
          type="button"
          onClick={() => setAttempt((value) => value + 1)}
          className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-xs font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!admin) return null;

  return <AdminShell admin={admin}>{children}</AdminShell>;
}

function AdminShell({ admin, children }: { admin: AdminUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const currentItem = NAV.flatMap((group) => group.items)
    .filter((item) => isActive(pathname, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];

  const logout = async () => {
    try {
      await apiFetch("/admin/auth/logout", { method: "POST", auth: true });
    } catch {
      // Network failure: still clear the local token.
    }
    clearToken();
    router.replace("/admin/login");
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <LogoMark className="h-9 w-9" />
        <div className="leading-none">
          <p className="text-sm font-extrabold tracking-tight text-white">
            Secure<span className="text-accent">View</span>
          </p>
          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-navy-300">
            Admin Console
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Admin navigation">
        {NAV.map((group) => (
          <div key={group.group}>
            <p className="px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-navy-400">
              {group.group}
            </p>
            <div className="mt-1.5 space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                      active
                        ? "bg-white/10 text-white"
                        : "text-navy-200 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <item.icon className={`h-4 w-4 ${active ? "text-accent" : "text-navy-300"}`} />
                    {item.label}
                    {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-navy-200 transition hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View website
        </Link>
        <button
          type="button"
          onClick={logout}
          className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-navy-200 transition hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy-950 lg:flex">{sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-navy-950 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-navy-200 hover:bg-white/10 hover:text-white"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Admin
              </p>
              <p className="text-sm font-semibold text-slate-800">
                {currentItem?.label || "Dashboard"}
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => setProfileOpen((value) => !value)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-full p-1 pr-1.5 transition hover:bg-slate-100"
            >
              <span className="hidden text-right sm:block">
                <span className="block text-xs font-semibold text-slate-700">{admin.name}</span>
                <span className="block text-[10px] text-slate-400">{admin.email}</span>
              </span>
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-navy text-[11px] font-bold text-white">
                {admin.avatar ? (
                  <SmartImage
                    src={admin.avatar}
                    alt={admin.name}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  initials(admin.name)
                )}
              </span>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition ${profileOpen ? "rotate-180" : ""}`} />
            </button>

            {profileOpen && (
              <>
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="fixed inset-0 z-10 cursor-default"
                  aria-label="Close profile menu"
                />
                <div className="absolute right-0 top-full z-20 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-xs font-semibold text-slate-800">{admin.name}</p>
                    <p className="truncate text-[10px] text-slate-400">{admin.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href="/admin/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      <Settings2 className="h-3.5 w-3.5" /> Website settings
                    </Link>
                    <Link
                      href="/"
                      target="_blank"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View website
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
