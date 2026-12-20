import Link from "next/link";
import { ArrowLeft, FolderKanban, ShieldQuestion } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mist px-5 py-20">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="relative w-full max-w-lg text-center">
        <LogoMark className="mx-auto h-14 w-14" />
        <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.25em] text-accent-dark">
          Error 404
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">
          This page is out of frame.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
          The page you are looking for may have moved or never existed. Our cameras are still on
          the job.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
          <Link href="/projects" className="btn-outline">
            <FolderKanban className="h-4 w-4" /> View projects
          </Link>
        </div>
        <p className="mt-8 inline-flex items-center gap-2 text-xs text-slate-400">
          <ShieldQuestion className="h-4 w-4" />
          Need help? <Link href="/contact" className="font-semibold text-navy underline underline-offset-2">Contact us</Link>
        </p>
      </div>
    </div>
  );
}
