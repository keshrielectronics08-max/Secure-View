import Link from "next/link";
import { ArrowRight, Calculator, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Settings } from "@/lib/types";

export function Hero({ settings }: { settings: Settings }) {
  const sentences = settings.heroHeading
    .split(".")
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] via-[#F1F8FD] to-white">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-accent/10 blur-3xl" />

      <div className="container-x relative grid items-center gap-12 py-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:py-20 xl:gap-16">
        <FadeIn>
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Smart CCTV & Security Systems
          </span>

          <h1 className="mt-5 text-[38px] font-extrabold leading-[1.06] tracking-tight text-navy sm:text-5xl xl:text-[58px]">
            {sentences.map((sentence, index) => (
              <span key={`${sentence}-${index}`}>
                <span className={index === sentences.length - 1 && index > 0 ? "text-accent" : ""}>
                  {sentence}
                </span>
                {index < sentences.length - 1 ? (
                  <>
                    .{" "}
                    <br className="hidden sm:block" />
                  </>
                ) : settings.heroHeading.trim().endsWith(".") ? (
                  "."
                ) : null}
              </span>
            ))}
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
            {settings.heroSubheading}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/projects" className="btn-primary">
              Explore Our Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/estimator" className="btn-outline">
              <Calculator className="h-4 w-4" />
              Get Free Estimate
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-navy/10 pt-6">
            {["Certified installation", "Warranty-backed", "Mobile monitoring"].map((item) => (
              <span key={item} className="inline-flex items-center gap-2 text-xs font-semibold text-navy-700">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                {item}
              </span>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.12} className="relative">
          <div className="relative mx-auto max-w-[560px]">
            <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-tr from-accent/20 via-sky-100/50 to-transparent blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white shadow-float">
              <div className="relative aspect-[4/3]">
                <SmartImage
                  src={settings.heroImage || "/images/hero-cctv.svg"}
                  alt="CCTV camera installed on a modern smart building"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy-900/10 to-transparent" />
            </div>

            <div className="absolute -left-4 top-8 hidden items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-card backdrop-blur sm:flex">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50">
                <span className="absolute h-2.5 w-2.5 animate-pulse-soft rounded-full bg-emerald-500" />
              </span>
              <span>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Live monitoring
                </span>
                <span className="mt-1 flex items-end gap-0.5" aria-hidden="true">
                  {[6, 10, 7, 12, 8, 11, 6].map((height, index) => (
                    <span
                      key={index}
                      className="w-1 rounded-full bg-accent/70"
                      style={{ height }}
                    />
                  ))}
                </span>
              </span>
            </div>

            <div className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-white shadow-float">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <ShieldCheck className="h-5 w-5 text-white" />
              </span>
              <span>
                <span className="block text-sm font-bold leading-tight">24/7 Protection</span>
                <span className="text-[11px] text-navy-200">Always watching</span>
              </span>
            </div>

            <div className="absolute -right-2 top-5 rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-navy shadow-soft">
              4K Ultra HD
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
