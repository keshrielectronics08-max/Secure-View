import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/server-api";
import { defaultSettings } from "@/lib/defaults";
import { ContactSection } from "@/components/site/ContactSection";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact SecureView for CCTV installation, service, site visits and security consultation.",
};

export default async function ContactPage() {
  const settings = (await getSettings()) ?? defaultSettings;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-x relative py-12 lg:py-16">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <span className="text-navy">Contact</span>
          </nav>
          <h1 className="mt-6 max-w-2xl text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
            Let&apos;s secure your space.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
            Questions, a new project or an existing system that needs attention: we are here.
          </p>
        </div>
      </section>

      <ContactSection settings={settings} />
    </>
  );
}
