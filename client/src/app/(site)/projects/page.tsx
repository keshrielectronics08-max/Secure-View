import type { Metadata } from "next";
import Link from "next/link";
import { Camera, FolderKanban, Search } from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Project, ProjectCategory } from "@/lib/types";
import { ProjectCard } from "@/components/site/ProjectCard";
import { FadeIn } from "@/components/ui/FadeIn";

export const metadata: Metadata = {
  title: "Our Projects",
  description:
    "Explore completed CCTV installation projects for homes, offices, commercial spaces and industries.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.category) query.set("category", params.category);
  if (params.q) query.set("q", params.q);

  const [projects, categories] = await Promise.all([
    serverGet<Project[]>(`/public/projects${query.toString() ? `?${query.toString()}` : ""}`),
    serverGet<ProjectCategory[]>("/public/categories"),
  ]);

  const items = projects ?? [];
  const categoryList = categories ?? [];
  const activeCategory = params.category || "";

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-x relative py-14 lg:py-20">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <span className="text-navy">Our Projects</span>
          </nav>
          <div className="mt-6 max-w-2xl">
            <span className="eyebrow">
              <FolderKanban className="h-3.5 w-3.5 text-accent" />
              Project showcase
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
              Work we are proud of.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
              Explore our professional CCTV installation projects across homes, offices, commercial
              spaces and industries.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-x">
          <div className="flex flex-col gap-4 rounded-2xl border border-navy/10 bg-white p-4 shadow-soft md:flex-row md:items-center md:justify-between">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
              <Link
                href="/projects"
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                  !activeCategory
                    ? "bg-navy text-white"
                    : "bg-mist text-navy-700 hover:bg-navy-100"
                }`}
              >
                All projects
              </Link>
              {categoryList.map((category) => (
                <Link
                  key={category._id}
                  href={`/projects?category=${encodeURIComponent(category.name)}`}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                    activeCategory === category.name
                      ? "bg-navy text-white"
                      : "bg-mist text-navy-700 hover:bg-navy-100"
                  }`}
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <form action="/projects" className="flex items-center gap-2">
              {params.category && <input type="hidden" name="category" value={params.category} />}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  name="q"
                  defaultValue={params.q || ""}
                  placeholder="Search projects…"
                  className="w-full rounded-full border border-navy/15 bg-white py-2 pl-9 pr-4 text-xs text-navy outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20 md:w-56"
                  aria-label="Search projects"
                />
              </div>
              <button type="submit" className="rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-800">
                Search
              </button>
            </form>
          </div>

          {params.q && (
            <p className="mt-5 text-sm text-slate-500">
              Results for <span className="font-semibold text-navy">“{params.q}”</span>
              {activeCategory ? ` in ${activeCategory}` : ""} ·{" "}
              <Link href="/projects" className="text-accent-dark underline underline-offset-2">
                clear
              </Link>
            </p>
          )}

          {items.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((project, index) => (
                <FadeIn key={project._id} delay={index * 0.05}>
                  <ProjectCard project={project} />
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy/15 bg-mist px-6 py-20 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-navy-300 shadow-soft">
                <Camera className="h-6 w-6" />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-navy">No projects found</h2>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Try a different category or search term, or get in touch for a custom installation.
              </p>
              <Link href="/projects" className="btn-outline mt-6">
                Reset filters
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
