import Link from "next/link";
import { ArrowUpRight, Camera } from "lucide-react";
import { serverGet, getSettings } from "@/lib/server-api";
import { defaultSettings } from "@/lib/defaults";
import type { HomeData } from "@/lib/types";
import { Hero } from "@/components/site/Hero";
import { BrandMarquee } from "@/components/site/BrandMarquee";
import { ProjectCard } from "@/components/site/ProjectCard";
import { SolutionCard } from "@/components/site/SolutionCard";
import { PackageCard } from "@/components/site/PackageCard";
import { ProductCard } from "@/components/site/ProductCard";
import { EstimatorCta } from "@/components/site/EstimatorCta";
import { WhyChooseUs } from "@/components/site/WhyChooseUs";
import { Testimonials } from "@/components/site/Testimonials";
import { ContactSection } from "@/components/site/ContactSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FadeIn } from "@/components/ui/FadeIn";

export default async function HomePage() {
  const data = await serverGet<HomeData>("/public/home");
  const settings = data?.settings ?? (await getSettings()) ?? defaultSettings;
  const projects = data?.projects ?? [];
  const solutions = data?.solutions ?? [];
  const packages = data?.packages ?? [];
  const testimonials = data?.testimonials ?? [];
  const products = data?.products ?? [];

  return (
    <>
      <Hero settings={settings} />
      <BrandMarquee />

      <section id="projects" className="py-20 lg:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our portfolio"
            title="Our Projects"
            subtitle="Explore our professional CCTV installation projects."
            action={
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-navy"
              >
                View all projects
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 transition group-hover:border-navy group-hover:bg-navy group-hover:text-white">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            }
          />

          {projects.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {projects.map((project, index) => (
                <FadeIn key={project._id} delay={index * 0.06}>
                  <ProjectCard project={project} />
                </FadeIn>
              ))}
            </div>
          ) : (
            <EmptyState text="Project showcase is being updated. Check back soon." />
          )}
        </div>
      </section>

      {solutions.length > 0 && (
        <section id="solutions" className="bg-mist py-20 lg:py-24">
          <div className="container-x">
            <SectionHeading
              eyebrow="CCTV solutions"
              title="Security that fits your space."
              subtitle="Purpose-built camera systems for every kind of property."
              action={
                <Link
                  href="/solutions"
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-navy"
                >
                  All solutions
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 transition group-hover:border-navy group-hover:bg-navy group-hover:text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              }
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {solutions.map((solution, index) => (
                <FadeIn key={solution._id} delay={index * 0.05}>
                  <SolutionCard solution={solution} />
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      {packages.length > 0 && (
        <section id="packages" className="py-20 lg:py-24">
          <div className="container-x">
            <SectionHeading
              eyebrow="Ready-made setups"
              title="CCTV setup packages."
              subtitle="A clear starting point for every budget. Every package can be customised."
              align="center"
            />
            <div className="mt-14 grid gap-5 pt-3 sm:grid-cols-2 xl:grid-cols-4">
              {packages.map((pkg, index) => (
                <FadeIn key={pkg._id} delay={index * 0.06}>
                  <PackageCard pkg={pkg} />
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section id="products" className="bg-mist py-20 lg:py-24">
          <div className="container-x">
            <SectionHeading
              eyebrow="Our equipment"
              title="Products we install."
              subtitle="Cameras, recorders and accessories we trust. Open any product for full details and specs."
              align="center"
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {products.map((product, index) => (
                <FadeIn key={product._id} delay={index * 0.05}>
                  <ProductCard product={product} />
                </FadeIn>
              ))}
            </div>
          </div>
        </section>
      )}

      <EstimatorCta />
      <WhyChooseUs />
      <Testimonials testimonials={testimonials} />
      <ContactSection settings={settings} />
    </>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy/15 bg-mist px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-navy-300 shadow-soft">
        <Camera className="h-5 w-5" />
      </span>
      <p className="mt-4 text-sm font-medium text-navy-600">{text}</p>
    </div>
  );
}
