import Link from "next/link";
import { ArrowRight, Calculator, FileText, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";

const steps = [
  { icon: SlidersHorizontal, label: "Configure your setup" },
  { icon: Calculator, label: "See live pricing" },
  { icon: FileText, label: "Download quotation" },
];

export function EstimatorCta() {
  return (
    <section className="py-10 lg:py-14">
      <div className="container-x">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />
            <div className="pointer-events-none absolute -right-24 -top-24 h-[320px] w-[320px] rounded-full bg-accent/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-[300px] w-[300px] rounded-full bg-white/5 blur-3xl" />

            <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Online CCTV Estimator
                </span>
                <h2 className="mt-5 max-w-xl text-3xl font-bold leading-tight text-white sm:text-4xl">
                  Know your CCTV cost in minutes.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-navy-100/85 sm:text-base">
                  Configure cameras, recorder, storage and installation. Get an itemised estimate
                  and a professional downloadable quotation instantly.
                </p>

                <div className="mt-7 flex flex-wrap gap-2">
                  {steps.map((step) => (
                    <span
                      key={step.label}
                      className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-medium text-navy-50"
                    >
                      <step.icon className="h-3.5 w-3.5" />
                      {step.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:items-stretch">
                <Link href="/estimator" className="btn-dark w-full">
                  Start Free Estimate
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/support"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Talk to an expert
                </Link>
                <p className="mt-1 text-center text-[11px] text-navy-200/70">
                  No signup needed · Instant quotation PDF
                </p>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
