"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  X,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WhatsAppIcon } from "@/components/site/WhatsAppFloat";
import { apiFetch, ApiRequestError } from "@/lib/api";
import type { Settings } from "@/lib/types";

const emptyContact = { name: "", phone: "", email: "", subject: "General enquiry", message: "" };
const emptyVisit = { name: "", mobile: "", address: "", message: "" };

type Feedback = { type: "success" | "error"; text: string; errors?: string[] } | null;

export function ContactSection({ settings }: { settings: Settings }) {
  const [visitOpen, setVisitOpen] = useState(false);

  return (
    <section id="contact" className="py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          eyebrow="Contact us"
          title="Let's secure your space."
          subtitle="Tell us about your site and we will recommend the right cameras, storage and installation plan."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoCard
                icon={Phone}
                label="Call us"
                value={settings.phone || "Available on request"}
                href={settings.phone ? `tel:${settings.phone.replace(/\s+/g, "")}` : undefined}
              />
              <InfoCard
                icon={Mail}
                label="Email"
                value={settings.email || "Available on request"}
                href={settings.email ? `mailto:${settings.email}` : undefined}
              />
              <InfoCard
                icon={MessageCircle}
                label="WhatsApp"
                value={
                  settings.whatsapp
                    ? `+${settings.whatsapp.replace(/[^\d]/g, "")}`
                    : "Available on request"
                }
                href={
                  settings.whatsapp
                    ? `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}`
                    : undefined
                }
              />
              <InfoCard
                icon={MapPin}
                label="Visit us"
                value={settings.address || "Address available on request"}
                className="sm:col-span-2"
              />
              <InfoCard
                icon={Clock}
                label="Working hours"
                value={settings.workingHours || "Mon - Sat"}
                className="sm:col-span-2"
              />
            </div>

            {settings.mapEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-navy/10 bg-mist">
                <iframe
                  title="SecureView office location"
                  src={settings.mapEmbedUrl}
                  className="h-[230px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            )}

            <div className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-accent/25 blur-2xl" />
              <h3 className="relative text-lg font-semibold text-white">Prefer to talk first?</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-navy-100/80">
                Book a free site visit and our team will assess your premises before you commit.
              </p>
              <div className="relative mt-5 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setVisitOpen(true)}
                  className="btn-dark flex-1 !px-4 !py-2.5"
                >
                  <CalendarDays className="h-4 w-4" />
                  Request Site Visit
                </button>
                {settings.whatsapp && (
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
                      "Hi SecureView, I would like to discuss a CCTV installation."
                    )}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>

          <ContactForm />
        </div>
      </div>

      <SiteVisitDialog open={visitOpen} onClose={() => setVisitOpen(false)} />
    </section>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
  href,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
  className?: string;
}) {
  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-light text-accent-dark">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
          {label}
        </span>
        <span className="mt-0.5 block text-sm font-semibold leading-snug text-navy">{value}</span>
      </span>
    </>
  );

  const classes = `flex items-start gap-3 rounded-2xl border border-navy/10 bg-white p-4 transition hover:border-navy/20 hover:shadow-soft ${className}`;

  return href ? (
    <a href={href} className={classes}>
      {content}
    </a>
  ) : (
    <div className={classes}>{content}</div>
  );
}

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="field-label">
        {label} {required && <span className="text-accent">*</span>}
      </span>
      {children}
    </label>
  );
}

function ContactForm() {
  const [form, setForm] = useState(emptyContact);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const update = (key: keyof typeof emptyContact, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const result = await apiFetch<{ message: string }>("/public/contact", {
        method: "POST",
        body: form,
      });
      setFeedback({ type: "success", text: result.message });
      setForm(emptyContact);
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setFeedback({
          type: "error",
          text: error.message,
          errors: error.fieldErrors.map((item) => item.message),
        });
      } else {
        setFeedback({ type: "error", text: "Could not send your message. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-navy/10 bg-white p-6 shadow-soft sm:p-8"
      noValidate
    >
      <h3 className="text-xl font-semibold text-navy">Send us a message</h3>
      <p className="mt-1 text-sm text-slate-400">We usually respond within one business day.</p>

      {feedback && (
        <div
          role="status"
          className={`mt-5 flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>
            {feedback.text}
            {feedback.errors && feedback.errors.length > 0 && (
              <span className="mt-1 block text-xs opacity-80">{feedback.errors.join(" ")}</span>
            )}
          </span>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Your name" required>
          <input
            className="field-input"
            placeholder="Full name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            required
            maxLength={100}
          />
        </Field>
        <Field label="Phone number" required>
          <input
            className="field-input"
            placeholder="+91 98765 43210"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            required
            maxLength={20}
          />
        </Field>
        <Field label="Email">
          <input
            type="email"
            className="field-input"
            placeholder="you@example.com"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            maxLength={150}
          />
        </Field>
        <Field label="Subject">
          <select
            className="field-select"
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
          >
            {[
              "General enquiry",
              "New CCTV installation",
              "Service / repair",
              "Annual maintenance",
              "Site visit",
              "Other",
            ].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="How can we help?" required>
            <textarea
              className="field-input min-h-[130px] resize-y"
              placeholder="Tell us about your premises, number of cameras or any issue you are facing…"
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
              required
              maxLength={2000}
            />
          </Field>
        </div>
      </div>

      <button type="submit" className="btn-primary mt-6 w-full sm:w-auto" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? "Sending…" : "Send Message"}
      </button>
      <p className="mt-3 text-[11px] text-slate-400">
        By submitting, you agree to be contacted about your enquiry. We never share your details.
      </p>
    </form>
  );
}

function SiteVisitDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState(emptyVisit);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        setSuccess(false);
        setError("");
        setForm(emptyVisit);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const update = (key: keyof typeof emptyVisit, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch<{ message: string }>("/public/leads", {
        method: "POST",
        body: { ...form, source: "site-visit" },
      });
      setSuccess(true);
    } catch (requestError) {
      setError(
        requestError instanceof ApiRequestError
          ? requestError.message
          : "Could not submit your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Request a site visit"
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-float sm:p-7"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-mist hover:text-navy"
            >
              <X className="h-4 w-4" />
            </button>

            {success ? (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-xl font-semibold text-navy">Request received</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Our team will call you to confirm a convenient time for the site visit.
                </p>
                <button type="button" onClick={onClose} className="btn-primary mt-6">
                  Done
                </button>
              </div>
            ) : (
              <>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-light text-accent-dark">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-xl font-semibold text-navy">Request a free site visit</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Share your details and we will call you to schedule a convenient time.
                </p>

                {error && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <form onSubmit={onSubmit} className="mt-5 space-y-3.5" noValidate>
                  <Field label="Your name" required>
                    <input
                      className="field-input"
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      placeholder="Full name"
                      required
                      maxLength={100}
                    />
                  </Field>
                  <Field label="Mobile number" required>
                    <input
                      className="field-input"
                      value={form.mobile}
                      onChange={(event) => update("mobile", event.target.value)}
                      placeholder="+91 98765 43210"
                      required
                      maxLength={20}
                    />
                  </Field>
                  <Field label="Installation address">
                    <input
                      className="field-input"
                      value={form.address}
                      onChange={(event) => update("address", event.target.value)}
                      placeholder="Area, city"
                      maxLength={500}
                    />
                  </Field>
                  <Field label="Anything we should know?">
                    <textarea
                      className="field-input min-h-[80px] resize-y"
                      value={form.message}
                      onChange={(event) => update("message", event.target.value)}
                      placeholder="Approximate cameras needed, property type…"
                      maxLength={1000}
                    />
                  </Field>
                  <button type="submit" className="btn-primary w-full" disabled={loading}>
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CalendarDays className="h-4 w-4" />
                    )}
                    {loading ? "Submitting…" : "Request Site Visit"}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
