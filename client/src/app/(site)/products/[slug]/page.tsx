import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Product } from "@/lib/types";
import { Product360Viewer } from "@/components/site/Product360Viewer";
import { ProductCard } from "@/components/site/ProductCard";
import { SmartImage } from "@/components/ui/SmartImage";

interface ProductPayload {
  product: Product;
  related: Product[];
}

const getProduct = cache((slug: string) => serverGet<ProductPayload>(`/public/products/${slug}`));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) return { title: "Product" };
  return {
    title: data.product.name,
    description: data.product.shortDescription || data.product.description.slice(0, 160),
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) notFound();

  const { product, related } = data;

  const specs = (product.specs || [])
    .map((line) => {
      const separator = line.indexOf(":");
      if (separator === -1) return { label: line.trim(), value: "" };
      return { label: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim() };
    })
    .filter((spec) => spec.label);

  return (
    <>
      <section className="bg-gradient-to-b from-[#F6FAFE] to-white pb-12 pt-10">
        <div className="container-x">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <Link href="/#products" className="hover:text-navy">Products</Link>
            <span>/</span>
            <span className="text-navy">{product.name}</span>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <Product360Viewer
              images={product.spinImages || []}
              fallback={product.coverImage}
              name={product.name}
            />

            <div className="lg:pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-accent-light px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-dark">
                  {product.category}
                </span>
                {product.brand && (
                  <span className="rounded-full bg-mist px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-navy-600">
                    {product.brand}
                  </span>
                )}
                {product.tech === "analog" && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    Works with DVR
                  </span>
                )}
                {product.tech === "ip" && (
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-700">
                    Works with NVR
                  </span>
                )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  <BadgeCheck className="h-3 w-3" /> Professionally installed
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-500">
                {product.shortDescription}
              </p>

              {specs.length > 0 && (
                <dl className="mt-6 grid gap-2 rounded-2xl border border-navy/10 bg-white p-4 sm:grid-cols-2">
                  {specs.slice(0, 6).map((spec) => (
                    <div key={spec.label} className="rounded-lg bg-mist px-3 py-2">
                      <dt className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        {spec.label}
                      </dt>
                      <dd className="mt-0.5 text-xs font-semibold text-navy">
                        {spec.value || "—"}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/estimator" className="btn-primary">
                  Get an estimate <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-outline">
                  <Phone className="h-4 w-4" /> Talk to sales
                </Link>
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                No price is shown online. Every installation is quoted after a site check.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <h2 className="text-2xl font-bold text-navy">About this product</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-500">
              {product.description || product.shortDescription}
            </p>

            {product.features.length > 0 && (
              <>
                <h2 className="mt-9 text-2xl font-bold text-navy">Features</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {product.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-2.5 rounded-xl border border-navy/10 bg-white p-4 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {feature}
                    </div>
                  ))}
                </div>
              </>
            )}

            {specs.length > 0 && (
              <>
                <h2 className="mt-9 text-2xl font-bold text-navy">Full specifications</h2>
                <dl className="mt-4 divide-y divide-navy/10 rounded-2xl border border-navy/10 bg-white px-5">
                  {specs.map((spec) => (
                    <div key={spec.label} className="flex items-start justify-between gap-6 py-3 text-sm">
                      <dt className="text-slate-400">{spec.label}</dt>
                      <dd className="text-right font-semibold text-navy">{spec.value || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {product.gallery.length > 0 && (
              <>
                <h2 className="mt-9 text-2xl font-bold text-navy">Gallery</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {product.gallery.map((image, index) => (
                    <div key={`${image}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-navy/10 bg-mist">
                      <SmartImage
                        src={image}
                        alt={`${product.name} photo ${index + 1}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-contain p-4 transition duration-500 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl bg-navy p-6 text-white">
              <Sparkles className="h-6 w-6 text-navy-200" />
              <h2 className="mt-3 text-lg font-semibold text-white">Need this installed?</h2>
              <p className="mt-1 text-sm leading-relaxed text-navy-100/80">
                Build a full system estimate with cameras, recorder, storage and installation.
              </p>
              <Link href="/estimator" className="btn-dark mt-5 w-full">
                Open estimator <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-mist p-6">
              <h2 className="text-base font-semibold text-navy">Why buy from us?</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-500">
                {[
                  "Genuine, warranty-backed hardware",
                  "Professional installation included",
                  "Mobile viewing configured for you",
                  "After-sales support and AMC",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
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
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-bold text-navy">More equipment</h2>
              <Link href="/#products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                All products <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
