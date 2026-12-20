import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Wrench } from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Service } from "@/lib/types";
import { getIcon } from "@/lib/icon-map";
import { FadeIn } from "@/components/ui/FadeIn";

export const metadata: Metadata = {
  title: "Services",
  description:
    "CCTV installation, annual maintenance, remote monitoring and security consultation services.",
};

export default async function ServicesPage() {
  const services = (await serverGet<Service[]>("/public/services?kind=service")) ?? [];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-x relative py-14 lg:py-20">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <span className="text-navy">Services</span>
          </nav>
          <div className="mt-6 max-w-2xl">
            <span className="eyebrow">
              <Wrench className="h-3.5 w-3.5 text-accent" />
              Our services
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
              More than installation.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
              Design, installation, maintenance and monitoring: one team for the full life of your
              security system.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-x grid gap-5 md:grid-cols-2">
          {services.map((service, index) => {
            const Icon = getIcon(service.icon);
            return (
              <FadeIn key={service._id} delay={index * 0.05}>
                <div className="group flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-card sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-light text-accent-dark">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-5 text-xl font-semibold text-navy">{service.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {service.shortDescription}
                  </p>
                  {service.features.length > 0 && (
                    <ul className="mt-4 grid flex-1 gap-2 sm:grid-cols-2">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-slate-500">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent-light text-accent-dark">
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={`/services/${service.slug}`}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-dark"
                  >
                    Learn more <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </Link>
                </div>
              </FadeIn>
            );
          })}
        </div>
        {services.length === 0 && (
          <div className="rounded-2xl border border-dashed border-navy/15 bg-mist px-6 py-20 text-center">
            <h2 className="text-lg font-semibold text-navy">Services are being updated</h2>
            <p className="mt-1 text-sm text-slate-500">Please check back soon or contact us directly.</p>
          </div>
        )}
      </section>
    </>
  );
}
