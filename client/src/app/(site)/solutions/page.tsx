import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Service } from "@/lib/types";
import { SolutionCard } from "@/components/site/SolutionCard";
import { FadeIn } from "@/components/ui/FadeIn";

export const metadata: Metadata = {
  title: "CCTV Solutions",
  description:
    "CCTV solutions for homes, offices, shops, schools, hospitals, factories and warehouses.",
};

export default async function SolutionsPage() {
  const solutions = (await serverGet<Service[]>("/public/services?kind=solution")) ?? [];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-x relative py-14 lg:py-20">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <span className="text-navy">Solutions</span>
          </nav>
          <div className="mt-6 max-w-2xl">
            <span className="eyebrow">
              <Layers className="h-3.5 w-3.5 text-accent" />
              CCTV solutions
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
              Security that fits your space.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
              Purpose-built camera systems for every kind of property, from a single shop to a
              full industrial campus.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-x">
          {solutions.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {solutions.map((solution, index) => (
                <FadeIn key={solution._id} delay={index * 0.04}>
                  <SolutionCard solution={solution} />
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy/15 bg-mist px-6 py-20 text-center">
              <h2 className="text-lg font-semibold text-navy">Solutions are being updated</h2>
              <p className="mt-1 text-sm text-slate-500">Please check back soon or contact us directly.</p>
            </div>
          )}

          <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl bg-navy px-6 py-8 text-white sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="text-lg font-semibold text-white">Not sure where to start?</h2>
              <p className="mt-1 text-sm text-navy-100/80">
                Build a configuration in the estimator and see a full cost breakdown.
              </p>
            </div>
            <Link href="/estimator" className="btn-dark shrink-0">
              Open estimator <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
