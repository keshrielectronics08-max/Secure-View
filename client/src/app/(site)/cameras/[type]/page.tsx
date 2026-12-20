import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { cameraCatalog, getCameraInfo } from "@/lib/camera-data";
import { SmartImage } from "@/components/ui/SmartImage";

export function generateStaticParams() {
  return cameraCatalog.map((camera) => ({ type: camera.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  const camera = getCameraInfo(type);
  return {
    title: camera?.name || "Security Cameras",
    description: camera?.tagline,
  };
}

export default async function CameraTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const camera = getCameraInfo(type);
  if (!camera) notFound();

  const others = cameraCatalog.filter((item) => item.slug !== camera.slug);

  return (
    <>
      <section className="bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="container-x py-12 lg:py-16">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <Link href="/cameras" className="hover:text-navy">Security Cameras</Link>
            <span>/</span>
            <span className="text-navy">{camera.shortName}</span>
          </nav>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="eyebrow">Camera type</span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
                {camera.name}
              </h1>
              <p className="mt-4 text-lg font-medium text-navy-600">{camera.tagline}</p>
              <p className="mt-4 max-w-xl leading-relaxed text-slate-500">{camera.description}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/estimator" className="btn-primary">
                  Estimate with {camera.shortName}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/projects" className="btn-outline">See installed projects</Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2.4rem] bg-accent/10 blur-2xl" />
              <div className="relative overflow-hidden rounded-2xl border border-white bg-white shadow-card">
                <div className="relative aspect-[4/3]">
                  <SmartImage
                    src={camera.image}
                    alt={camera.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h2 className="text-2xl font-bold text-navy">Key features</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {camera.features.map((feature) => (
                <div key={feature} className="flex items-start gap-2.5 rounded-xl border border-navy/10 bg-white p-4 text-sm text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {feature}
                </div>
              ))}
            </div>

            <h2 className="mt-10 text-2xl font-bold text-navy">Common questions</h2>
            <div className="mt-5 space-y-3">
              {camera.faqs.map((faq) => (
                <details key={faq.question} className="group rounded-xl border border-navy/10 bg-white p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-navy">
                    {faq.question}
                    <span className="text-lg leading-none text-accent transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-navy/10 bg-mist p-6">
              <h2 className="text-base font-semibold text-navy">Typical specifications</h2>
              <dl className="mt-4 divide-y divide-navy/10 text-sm">
                {camera.specs.map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-slate-500">{spec.label}</dt>
                    <dd className="font-semibold text-navy">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-white p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold text-navy">
                <MapPin className="h-4 w-4 text-accent" /> Best for
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {camera.bestFor.map((place) => (
                  <span key={place} className="rounded-full bg-accent-light px-3 py-1.5 text-xs font-semibold text-accent-dark">
                    {place}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-navy p-6 text-white">
              <ShieldCheck className="h-6 w-6 text-navy-200" />
              <h2 className="mt-3 text-base font-semibold text-white">Need a camera plan?</h2>
              <p className="mt-1 text-sm text-navy-100/80">
                We will map blind spots and recommend the right mix of cameras.
              </p>
              <Link href="/support" className="mt-4 inline-flex text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                Talk to our team →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-x">
          <h2 className="text-xl font-bold text-navy">Explore other camera types</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {others.map((other) => (
              <Link key={other.slug} href={`/cameras/${other.slug}`} className="group flex items-center justify-between rounded-2xl border border-navy/10 bg-white px-6 py-5 transition hover:border-navy/20 hover:shadow-soft">
                <span>
                  <span className="block font-semibold text-navy">{other.name}</span>
                  <span className="mt-0.5 block text-sm text-slate-400">{other.tagline}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-navy-300 transition group-hover:translate-x-1 group-hover:text-accent" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
