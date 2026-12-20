"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Aperture,
  ArrowRight,
  Camera,
  ChevronDown,
  Menu,
  Phone,
  Search,
  Video,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SearchDialog } from "@/components/site/SearchDialog";
import type { Settings } from "@/lib/types";

const cameraLinks = [
  { href: "/cameras/indoor", label: "Indoor Cameras", icon: Camera, hint: "Dome & compact" },
  { href: "/cameras/outdoor", label: "Outdoor Cameras", icon: Video, hint: "Bullet & weatherproof" },
  { href: "/cameras/ptz", label: "PTZ Cameras", icon: Aperture, hint: "Pan, tilt & zoom" },
];

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Our Projects" },
  { href: "/solutions", label: "Solutions" },
  { href: "/services", label: "Services" },
  { href: "/estimator", label: "Get Free Estimate" },
  { href: "/support", label: "Support" },
];

export function Navbar({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [camerasOpen, setCamerasOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setCamerasOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const camerasActive = pathname.startsWith("/cameras");

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-navy/[0.07] bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/75">
        <div className="container-x flex h-[76px] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navLinks.slice(0, 1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors hover:text-navy ${
                  isActive(link.href) ? "text-navy" : "text-slate-500"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-accent" />
                )}
              </Link>
            ))}

            <div className="group relative">
              <button
                type="button"
                className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors hover:text-navy ${
                  camerasActive ? "text-navy" : "text-slate-500"
                }`}
                aria-haspopup="true"
              >
                Security Cameras
                <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
              </button>
              <div className="invisible absolute left-1/2 top-full w-[320px] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white p-2 shadow-float">
                  {cameraLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-mist"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-light text-accent-dark">
                        <item.icon className="h-4 w-4" />
                      </span>
                      <span className="flex flex-col">
                        <span className="text-sm font-semibold text-navy">{item.label}</span>
                        <span className="text-[11px] text-slate-400">{item.hint}</span>
                      </span>
                    </Link>
                  ))}
                  <Link
                    href="/cameras"
                    className="mt-1 flex items-center justify-between rounded-xl bg-navy px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                  >
                    Compare all cameras
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            {navLinks.slice(1).map((link) => {
              const isEstimate = link.href === "/estimator";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors hover:text-navy ${
                    isEstimate
                      ? "hidden font-semibold text-accent-dark xl:inline-flex"
                      : isActive(link.href)
                        ? "text-navy"
                        : "text-slate-500"
                  }`}
                >
                  {link.label}
                  {isActive(link.href) && (
                    <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-accent" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-navy transition hover:bg-mist"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            <a
              href={settings.phone ? `tel:${settings.phone.replace(/\s+/g, "")}` : "/support"}
              className="hidden items-center gap-2 text-[13px] font-semibold text-navy xl:flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-light text-accent-dark">
                <Phone className="h-3.5 w-3.5" />
              </span>
              {settings.phone || "Talk to us"}
            </a>
            <Link href="/contact" className="btn-primary hidden !px-5 !py-2.5 sm:inline-flex">
              Contact
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-navy transition hover:bg-mist lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="absolute inset-x-0 top-[76px] max-h-[calc(100vh-76px)] overflow-y-auto border-t border-navy/5 bg-white shadow-card lg:hidden">
            <div className="container-x flex flex-col gap-1 py-5">
              <Link href="/" className="rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-mist">
                Home
              </Link>
              <button
                type="button"
                onClick={() => setCamerasOpen((value) => !value)}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-mist"
                aria-expanded={camerasOpen}
              >
                Security Cameras
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${camerasOpen ? "rotate-180" : ""}`}
                />
              </button>
              {camerasOpen && (
                <div className="ml-3 flex flex-col border-l border-navy/10 pl-3">
                  <Link href="/cameras" className="rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-mist">
                    All cameras
                  </Link>
                  {cameraLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-mist"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
              {navLinks.slice(1).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-navy hover:bg-mist"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3">
                <Link href="/contact" className="btn-primary w-full">
                  Contact
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
