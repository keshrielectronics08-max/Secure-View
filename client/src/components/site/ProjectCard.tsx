import Link from "next/link";
import { ArrowRight, Camera, MapPin } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-navy-50">
        <SmartImage
          src={project.coverImage}
          alt={project.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-navy backdrop-blur">
          {project.category}
        </span>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-navy/85 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
          <Camera className="h-3 w-3" />
          {project.cameraCount} cameras
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-semibold text-navy">
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
          <MapPin className="h-3.5 w-3.5" />
          {project.location || "Location available on request"}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {project.installationDetails || project.description}
        </p>

        {project.cameraTypes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.cameraTypes.slice(0, 2).map((type) => (
              <span key={type} className="rounded-full bg-mist px-2.5 py-1 text-[10px] font-medium text-navy-600">
                {type}
              </span>
            ))}
            {project.cameraTypes.length > 2 && (
              <span className="rounded-full bg-mist px-2.5 py-1 text-[10px] font-medium text-navy-600">
                +{project.cameraTypes.length - 2}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex flex-col gap-2 border-t border-navy/5 pt-4 sm:flex-row">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-navy px-3 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
          >
            View Project
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/estimator?cameras=${project.cameraCount || 4}&location=${encodeURIComponent(project.category)}`}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-navy/15 px-3 py-2 text-xs font-semibold text-navy transition hover:bg-mist"
          >
            Get Similar Estimate
          </Link>
        </div>
      </div>
    </article>
  );
}
