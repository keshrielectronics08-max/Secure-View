import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { getIcon } from "@/lib/icon-map";
import type { Service } from "@/lib/types";

interface ServiceDetailProps {
  service: Service;
  related: Service[];
  basePath: "solutions" | "services";
  label: string;
}

export function ServiceDetail({ service, related, basePath, label }: ServiceDetailProps) {
  const Icon = getIcon(service.icon);

  return (
    <>
      <section className="bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="container-x py-12 lg:py-16">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <Link href={`/${basePath}`} className="hover:text-navy">{label}</Link>
            <span>/</span>
            <span className="text-navy">{service.title}</span>
          </nav>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-light text-accent-dark">
                <Icon className="h-6 w-6" />
              </span>
              <h1 className="mt-5 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
                {service.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
                {service.shortDescription}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/estimator" className="btn-primary">
                  Get an estimate
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-outline">Book a consultation</Link>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-[2.4rem] bg-accent/10 blur-2xl" />
              {service.image ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white bg-white shadow-card">
                  <SmartImage
                    src={service.image}
                    alt={service.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover"
                    priority
                  />
                </div>
              ) : (
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-white bg-navy shadow-card">
                  <div className="hero-grid absolute inset-0 opacity-10" />
                  <Icon className="relative h-24 w-24 text-white/90" strokeWidth={1.1} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-2xl font-bold text-navy">What this covers</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-500">
              {service.description || service.shortDescription}
            </p>

            {service.features.length > 0 && (
              <>
                <h2 className="mt-9 text-2xl font-bold text-navy">Included in this service</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {service.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-2.5 rounded-xl border border-navy/10 bg-white p-4 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {feature}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl bg-navy p-6 text-white">
              <ShieldCheck className="h-6 w-6 text-navy-200" />
              <h2 className="mt-3 text-lg font-semibold text-white">Plan it with an expert</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-100/80">
                Tell us about your premises and we will put together a camera plan and a clear
                itemised quote.
              </p>
              <Link href="/contact" className="btn-dark mt-5 w-full">
                Request a callback
              </Link>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-mist p-6">
              <h2 className="text-base font-semibold text-navy">Good to know</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-500">
                {[
                  "Free site survey before installation",
                  "GST-compliant quotations",
                  "Warranty-backed workmanship",
                  "Support after the project is done",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-navy/5 bg-mist py-16">
          <div className="container-x">
            <h2 className="text-2xl font-bold text-navy">Explore more {label.toLowerCase()}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => {
                const RelatedIcon = getIcon(item.icon);
                return (
                  <Link
                    key={item._id}
                    href={`/${basePath}/${item.slug}`}
                    className="group flex items-start gap-3 rounded-2xl border border-navy/10 bg-white p-5 transition hover:-translate-y-1 hover:shadow-card"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-light text-accent-dark">
                      <RelatedIcon className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-navy">{item.title}</span>
                      <span className="mt-1 line-clamp-2 block text-xs text-slate-400">
                        {item.shortDescription}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
