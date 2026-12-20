import Link from "next/link";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const has360 = (product.spinImages?.length || 0) >= 1;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-card"
    >
      <div className="relative aspect-square overflow-hidden bg-mist">
        <SmartImage
          src={product.coverImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          className="object-contain p-5 transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-navy backdrop-blur">
          {product.category}
        </span>
        {has360 && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-navy/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur">
            <RotateCw className="h-3 w-3" /> 360°
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {product.brand && (
          <p className="text-[10px] font-bold uppercase tracking-wider text-accent-dark">
            {product.brand}
          </p>
        )}
        <h3 className="mt-1 line-clamp-1 text-base font-semibold text-navy">{product.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {product.shortDescription}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy">
          View details
          <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
