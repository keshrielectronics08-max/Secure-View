import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  ArrowRight,
  Calculator,
  Camera,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { serverGet } from "@/lib/server-api";
import type { Project } from "@/lib/types";
import { SmartImage } from "@/components/ui/SmartImage";

interface ProjectPayload {
  project: Project;
  related: Project[];
}

const getProject = cache((slug: string) => serverGet<ProjectPayload>(`/public/projects/${slug}`));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProject(slug);
  if (!data) return { title: "Project" };
  return {
    title: data.project.title,
    description: data.project.description.slice(0, 160),
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getProject(slug);
  if (!data) notFound();

  const { project, related } = data;
  const gallery = project.gallery?.filter(Boolean) ?? [];

  return (
    <>
      <section className="bg-gradient-to-b from-[#F6FAFE] to-white pb-8 pt-10">
        <div className="container-x">
          <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <Link href="/projects" className="hover:text-navy">Our Projects</Link>
            <span>/</span>
            <span className="text-navy">{project.title}</span>
          </nav>

          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="rounded-full bg-accent-light px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-accent-dark">
                {project.category}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
                {project.title}
              </h1>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-400">
                <MapPin className="h-4 w-4" />
                {project.location || "Location available on request"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="chip !px-3.5 !py-2">
                <Camera className="h-3.5 w-3.5" /> {project.cameraCount} cameras
              </span>
              {project.cameraTypes.slice(0, 3).map((type) => (
                <span key={type} className="chip !px-3.5 !py-2">{type}</span>
              ))}
            </div>
          </div>

          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[1.6rem] border border-white bg-navy-50 shadow-card sm:aspect-[21/9]">
            <SmartImage
              src={project.coverImage}
              alt={project.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <h2 className="text-2xl font-bold text-navy">About this project</h2>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-500">
              {project.description || project.installationDetails}
            </p>

            {project.installationDetails && (
              <div className="mt-6 rounded-2xl border border-navy/10 bg-mist p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-navy">
                  <ShieldCheck className="h-4 w-4 text-accent" />
                  System configuration
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {project.installationDetails}
                </p>
              </div>
            )}

            {project.highlights.length > 0 && (
              <>
                <h2 className="mt-10 text-2xl font-bold text-navy">Project highlights</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {project.highlights.map((highlight) => (
                    <div key={highlight} className="flex items-start gap-2.5 rounded-xl border border-navy/10 bg-white p-4 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {highlight}
                    </div>
                  ))}
                </div>
              </>
            )}

            {gallery.length > 0 && (
              <>
                <h2 className="mt-10 text-2xl font-bold text-navy">Project gallery</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {gallery.map((image, index) => (
                    <div key={`${image}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-navy/10 bg-navy-50">
                      <SmartImage
                        src={image}
                        alt={`${project.title} photo ${index + 1}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover transition duration-500 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft">
              <h2 className="text-base font-semibold text-navy">Project snapshot</h2>
              <dl className="mt-4 divide-y divide-navy/10 text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-slate-400">Location</dt>
                  <dd className="text-right font-semibold text-navy">{project.location || "On request"}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-slate-400">Cameras</dt>
                  <dd className="font-semibold text-navy">{project.cameraCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-slate-400">Category</dt>
                  <dd className="font-semibold text-navy">{project.category}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="mt-0.5 text-slate-400">Equipment</dt>
                  <dd className="text-right font-semibold leading-snug text-navy">
                    {project.cameraTypes.join(", ") || "Mixed"}
                  </dd>
                </div>
              </dl>

              <Link
                href={`/estimator?cameras=${project.cameraCount || 4}&location=${encodeURIComponent(project.category)}`}
                className="btn-primary mt-5 w-full"
              >
                <Calculator className="h-4 w-4" />
                Get Similar Estimate
              </Link>
              <Link href="/contact" className="btn-outline mt-2 w-full">
                <Phone className="h-4 w-4" />
                Talk to our team
              </Link>
            </div>

            <div className="rounded-2xl bg-navy p-6 text-white">
              <ShieldCheck className="h-6 w-6 text-navy-200" />
              <p className="mt-3 text-sm font-semibold text-white">Every project is documented.</p>
              <p className="mt-1 text-xs leading-relaxed text-navy-100/75">
                You receive a full equipment list, camera map and handover walkthrough at
                completion.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-navy/5 bg-mist py-16">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-bold text-navy">Related projects</h2>
              <Link href="/projects" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                All projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link key={item._id} href={`/projects/${item.slug}`} className="group overflow-hidden rounded-2xl border border-navy/10 bg-white transition hover:-translate-y-1 hover:shadow-card">
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy-50">
                    <SmartImage src={item.coverImage} alt={item.title} fill sizes="33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-accent-dark">{item.category}</p>
                    <h3 className="mt-1 text-base font-semibold text-navy">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">{item.location}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
