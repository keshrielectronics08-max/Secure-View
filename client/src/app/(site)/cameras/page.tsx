import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, ShieldCheck } from "lucide-react";
import { cameraCatalog } from "@/lib/camera-data";
import { SmartImage } from "@/components/ui/SmartImage";

export const metadata: Metadata = {
  title: "Security Cameras",
  description:
    "Compare indoor, outdoor and PTZ CCTV cameras. Learn which camera type fits your home, office or industrial site.",
};

export default function CamerasPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-x relative py-14 lg:py-20">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <span className="text-navy">Security Cameras</span>
          </nav>
          <div className="mt-6 max-w-2xl">
            <span className="eyebrow">
              <Camera className="h-3.5 w-3.5 text-accent" />
              Camera guide
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
              The right camera for every corner.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
              Indoor, outdoor or PTZ: each camera type solves a different problem. Explore the
              differences, then configure a system that fits your site.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-x grid gap-6 md:grid-cols-3">
          {cameraCatalog.map((camera) => (
            <Link
              key={camera.slug}
              href={`/cameras/${camera.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-navy-50">
                <SmartImage
                  src={camera.image}
                  alt={camera.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-navy">
                  {camera.shortName}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-lg font-semibold text-navy">{camera.name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{camera.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-dark">
                  Explore cameras
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="container-x mt-12">
          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-navy px-6 py-8 text-white sm:flex-row sm:items-center sm:px-8">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-white">Not sure which camera you need?</h2>
                <p className="mt-1 text-sm text-navy-100/80">
                  Use the estimator to compare configurations and see an instant cost breakdown.
                </p>
              </div>
            </div>
            <Link href="/estimator" className="btn-dark shrink-0">
              Estimate my setup
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
