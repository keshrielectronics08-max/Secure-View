import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Headphones,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { getSettings } from "@/lib/server-api";
import { defaultSettings } from "@/lib/defaults";

export const metadata: Metadata = {
  title: "Support",
  description:
    "FAQs, warranty information and service support for your CCTV system.",
};

const faqs = [
  {
    question: "How long does a typical installation take?",
    answer:
      "A standard 4-8 camera home setup is usually completed in one day. Larger office or industrial projects take 2-5 days depending on cabling and network work. We confirm the exact schedule after the site survey.",
  },
  {
    question: "Do I need internet for CCTV to work?",
    answer:
      "Recording works locally without internet. Internet is only needed for remote viewing on your phone and for software updates.",
  },
  {
    question: "How many days of footage can I store?",
    answer:
      "It depends on camera count, resolution and hard disk size. As a guide, 8 cameras at 4MP on a 1TB disk keep roughly 10-14 days. The estimator lets you choose storage before you buy.",
  },
  {
    question: "Can I view my cameras on my phone?",
    answer:
      "Yes. We configure the mobile app for you at handover, with secure access for family members or staff as needed.",
  },
  {
    question: "What kind of maintenance do you provide?",
    answer:
      "We offer one-time service visits and annual maintenance contracts (AMC) that include cleaning, health checks, firmware updates and priority support.",
  },
  {
    question: "What warranty comes with the installation?",
    answer:
      "Hardware carries the manufacturer's warranty, typically 1-2 years. Our installation workmanship is warranted for 1 year.",
  },
  {
    question: "Can you upgrade an existing CCTV system?",
    answer:
      "Yes. We inspect your existing DVR/NVR and cameras and reuse compatible equipment where it makes sense, so you only pay for what you need.",
  },
  {
    question: "Do you provide a quotation before starting?",
    answer:
      "Always. We share an itemised quotation after a site inspection so you know exactly what is included before any work begins.",
  },
];

export default async function SupportPage() {
  const settings = (await getSettings()) ?? defaultSettings;
  const whatsappNumber = settings.whatsapp?.replace(/[^\d]/g, "");

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F6FAFE] to-white">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="container-x relative py-14 lg:py-20">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-400" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link>
            <span>/</span>
            <span className="text-navy">Support</span>
          </nav>
          <div className="mt-6 max-w-2xl">
            <span className="eyebrow">
              <Headphones className="h-3.5 w-3.5 text-accent" />
              Help center
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-navy sm:text-4xl lg:text-5xl">
              How can we help?
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
              Answers to common questions, plus direct ways to reach our support team.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <h2 className="text-2xl font-bold text-navy">Frequently asked questions</h2>
            <div className="mt-5 space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-xl border border-navy/10 bg-white p-5 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-navy">
                    {faq.question}
                    <span className="text-lg leading-none text-accent transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{faq.answer}</p>
                </details>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-navy/10 bg-mist p-5">
                <ShieldCheck className="h-5 w-5 text-accent" />
                <h3 className="mt-3 text-base font-semibold text-navy">Warranty support</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  Keep your invoice handy and contact us with your quotation number for any
                  hardware issue.
                </p>
              </div>
              <div className="rounded-2xl border border-navy/10 bg-mist p-5">
                <Wrench className="h-5 w-5 text-accent" />
                <h3 className="mt-3 text-base font-semibold text-navy">AMC plans</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  Annual maintenance keeps recordings reliable with scheduled checks and priority
                  repairs.
                </p>
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl bg-navy p-6 text-white">
              <h2 className="text-lg font-semibold text-white">Talk to support</h2>
              <p className="mt-1 text-sm text-navy-100/80">
                Real people, ready to help with your system.
              </p>
              <div className="mt-5 space-y-3">
                {settings.phone && (
                  <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15">
                    <Phone className="h-4 w-4" /> {settings.phone}
                  </a>
                )}
                {whatsappNumber && (
                  <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer noopener" className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15">
                    <MessageCircle className="h-4 w-4" /> WhatsApp us
                  </a>
                )}
                {settings.email && (
                  <a href={`mailto:${settings.email}`} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15">
                    <Mail className="h-4 w-4" /> {settings.email}
                  </a>
                )}
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-navy-200">
                <Clock className="h-3.5 w-3.5" /> {settings.workingHours || "Mon - Sat"}
              </p>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-white p-6">
              <h2 className="text-base font-semibold text-navy">Need an on-site visit?</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Raise a service request and we will call you to schedule a technician.
              </p>
              <Link href="/contact" className="btn-outline mt-4 w-full">
                Contact support <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
