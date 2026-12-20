import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { getIcon } from "@/lib/icon-map";
import type { Service } from "@/lib/types";

export function SolutionCard({ solution }: { solution: Service }) {
  const Icon = getIcon(solution.icon);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative aspect-[16/9] overflow-hidden bg-navy-50">
        <SmartImage
          src={solution.image}
          alt={solution.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/35 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-accent-dark shadow-soft">
          <Icon className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold text-navy">{solution.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {solution.shortDescription}
        </p>
        <Link
          href={`/solutions/${solution.slug}`}
          className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent-dark transition group-hover:gap-2.5"
        >
          Explore Solution
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
