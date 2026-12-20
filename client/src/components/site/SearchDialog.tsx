"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Boxes,
  FolderKanban,
  Layers,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Package, Project, Service } from "@/lib/types";

interface SearchResults {
  projects: Project[];
  services: Service[];
  packages: Package[];
}

const emptyResults: SearchResults = { projects: [], services: [], packages: [] };

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setResults(null);
    setLoading(false);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 80);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setResults(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await apiFetch<SearchResults>(`/public/search?q=${encodeURIComponent(q)}`);
        setResults(data);
      } catch {
        setResults(emptyResults);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, open]);

  const totalResults = results
    ? results.projects.length + results.services.length + results.packages.length
    : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-navy-950/45 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search the site"
            className="relative mx-auto mt-[10vh] w-[92%] max-w-2xl overflow-hidden rounded-2xl border border-white/40 bg-white shadow-float"
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <div className="flex items-center gap-3 border-b border-navy/10 px-5">
              <Search className="h-5 w-5 shrink-0 text-navy-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search projects, solutions, packages…"
                className="h-16 w-full bg-transparent text-base text-navy outline-none placeholder:text-slate-400"
                aria-label="Search query"
              />
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-navy-400" />
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-navy-400 hover:bg-mist hover:text-navy"
                  aria-label="Close search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {query.trim().length < 2 && (
                <div className="p-3">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Quick links
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { href: "/projects", label: "Our Projects" },
                      { href: "/estimator", label: "Cost Estimator" },
                      { href: "/solutions", label: "Solutions" },
                      { href: "/support", label: "Support" },
                    ].map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={onClose}
                        className="rounded-full border border-navy/10 px-4 py-2 text-sm font-medium text-navy transition hover:bg-mist"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results && totalResults === 0 && query.trim().length >= 2 && (
                <div className="px-3 py-10 text-center">
                  <p className="font-semibold text-navy">No results for “{query.trim()}”</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Try a different keyword, or explore the estimator.
                  </p>
                </div>
              )}

              {results && results.projects.length > 0 && (
                <div className="mb-2">
                  <p className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                    <FolderKanban className="h-3.5 w-3.5" /> Projects
                  </p>
                  {results.projects.map((project) => (
                    <Link
                      key={project._id}
                      href={`/projects/${project.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-navy transition hover:bg-mist"
                    >
                      <span>
                        {project.title}
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {project.location}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-navy-300" />
                    </Link>
                  ))}
                </div>
              )}

              {results && results.services.length > 0 && (
                <div className="mb-2">
                  <p className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                    <Layers className="h-3.5 w-3.5" /> Solutions & services
                  </p>
                  {results.services.map((service) => (
                    <Link
                      key={service._id}
                      href={`/${service.kind === "solution" ? "solutions" : "services"}/${service.slug}`}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-navy transition hover:bg-mist"
                    >
                      {service.title}
                      <ArrowRight className="h-4 w-4 text-navy-300" />
                    </Link>
                  ))}
                </div>
              )}

              {results && results.packages.length > 0 && (
                <div>
                  <p className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                    <Boxes className="h-3.5 w-3.5" /> Packages
                  </p>
                  {results.packages.map((pkg) => (
                    <Link
                      key={pkg._id}
                      href={`/estimator?package=${encodeURIComponent(pkg.name)}`}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-navy transition hover:bg-mist"
                    >
                      <span>
                        {pkg.name}
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {pkg.cameraQty} cameras · {pkg.resolution}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-navy-300" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
