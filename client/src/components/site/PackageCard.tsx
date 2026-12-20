import Link from "next/link";
import { Check, Star } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { Package } from "@/lib/types";

export function PackageCard({ pkg }: { pkg: Package }) {
  const popular = pkg.popular;

  return (
    <div
      className={`relative flex h-full flex-col rounded-2xl border p-6 transition duration-300 hover:-translate-y-1 ${
        popular
          ? "border-navy bg-navy text-navy-100 shadow-float lg:-translate-y-2 lg:hover:-translate-y-3"
          : "border-navy/10 bg-white hover:shadow-card"
      }`}
    >
      {popular && (
        <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-soft">
          <Star className="h-3 w-3 fill-current" />
          Most popular
        </span>
      )}

      <p
        className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
          popular ? "text-navy-200" : "text-slate-400"
        }`}
      >
        {pkg.recommendedFor}
      </p>
      <h3 className={`mt-2 text-xl font-bold ${popular ? "text-white" : "text-navy"}`}>
        {pkg.name}
      </h3>

      <div className="mt-4">
        <span className={`text-[11px] font-medium ${popular ? "text-navy-200" : "text-slate-400"}`}>
          Starting from
        </span>
        <p className={`text-3xl font-extrabold tracking-tight ${popular ? "text-white" : "text-navy"}`}>
          {formatINR(pkg.startingPrice)}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-1.5 text-center">
        {[
          { label: "Cameras", value: String(pkg.cameraQty) },
          { label: "Resolution", value: pkg.resolution },
          { label: "Storage", value: pkg.storage },
        ].map((spec) => (
          <div
            key={spec.label}
            className={`rounded-lg px-1.5 py-2 ${
              popular ? "bg-white/10" : "bg-mist"
            }`}
          >
            <p className={`truncate text-[11px] font-bold ${popular ? "text-white" : "text-navy"}`}>
              {spec.value}
            </p>
            <p className={`text-[9px] uppercase tracking-wide ${popular ? "text-navy-200" : "text-slate-400"}`}>
              {spec.label}
            </p>
          </div>
        ))}
      </div>

      <ul className="mt-5 flex-1 space-y-2.5 text-[13px]">
        {pkg.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <span
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                popular ? "bg-white/15 text-white" : "bg-accent-light text-accent-dark"
              }`}
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span className={popular ? "text-navy-100" : "text-slate-500"}>{feature}</span>
          </li>
        ))}
      </ul>

      <Link
        href={`/estimator?cameras=${pkg.cameraQty}&package=${encodeURIComponent(pkg.name)}`}
        className={`mt-6 w-full ${popular ? "btn-dark" : "btn-outline"}`}
      >
        Customize Setup
      </Link>
    </div>
  );
}
