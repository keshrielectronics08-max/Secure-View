import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Calculator, FileText, ListChecks, ShieldCheck } from "lucide-react";
import { getSettings, serverGet } from "@/lib/server-api";
import { defaultSettings } from "@/lib/defaults";
import type { PricingConfig, Settings } from "@/lib/types";
import { EstimatorWizard } from "@/components/site/EstimatorWizard";

interface EstimatorConfigResponse {
  pricing: PricingConfig;
  settings: Settings | null;
}

export const metadata: Metadata = {
  title: "CCTV Cost Estimator",
  description:
    "Configure cameras, recorder, storage and installation to get an instant CCTV cost estimate and a downloadable quotation PDF.",
};

export default async function EstimatorPage({
  searchParams,
}: {
  searchParams: Promise<{ cameras?: string; location?: string; package?: string }>;
}) {
  const params = await searchParams;
  const config = await serverGet<EstimatorConfigResponse>("/public/estimator-config");
  const settings = config?.settings ?? (await getSettings()) ?? defaultSettings;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-x relative py-10 lg:py-14">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <span className="text-navy">Estimator</span>
          </nav>

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">
                <Calculator className="h-3.5 w-3.5 text-accent" />
                Online CCTV estimator
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
                Build your system. See the cost instantly.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
                Seven quick steps: build your camera mix, then choose resolution, recorder, storage
                and extras, and download a professional quotation. No signup needed.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { icon: ListChecks, label: "7 quick steps" },
                { icon: ShieldCheck, label: "No signup" },
                { icon: FileText, label: "PDF quotation" },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-navy-700">
                  <item.icon className="h-3.5 w-3.5 text-accent" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20 pt-4">
        <div className="container-x">
          {config?.pricing ? (
            <EstimatorWizard
              pricing={config.pricing}
              settings={settings}
              initial={{
                cameras: params.cameras,
                location: params.location,
                packageName: params.package,
              }}
            />
          ) : (
            <div className="mx-auto max-w-xl rounded-2xl border border-navy/10 bg-mist p-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-amber-500 shadow-soft">
                <AlertCircle className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-xl font-bold text-navy">Estimator is temporarily unavailable</h2>
              <p className="mt-2 text-sm text-slate-500">
                We could not load the current pricing configuration. Please try again in a moment,
                or contact our team for a manual quote.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Link href="/contact" className="btn-primary">Contact us</Link>
                <Link href="/support" className="btn-outline">Support</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
