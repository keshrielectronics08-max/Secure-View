import Link from "next/link";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import type { Settings } from "@/lib/types";

const exploreLinks = [
  { href: "/projects", label: "Our Projects" },
  { href: "/#products", label: "Our Products" },
  { href: "/solutions", label: "CCTV Solutions" },
  { href: "/services", label: "Services" },
  { href: "/estimator", label: "Cost Estimator" },
  { href: "/support", label: "Support" },
];

const cameraLinks = [
  { href: "/cameras/indoor", label: "Indoor Cameras" },
  { href: "/cameras/outdoor", label: "Outdoor Cameras" },
  { href: "/cameras/ptz", label: "PTZ Cameras" },
  { href: "/cameras", label: "All Camera Types" },
];

export function Footer({ settings }: { settings: Settings }) {
  const socials = [
    { href: settings.socialLinks?.facebook, icon: Facebook, label: "Facebook" },
    { href: settings.socialLinks?.instagram, icon: Instagram, label: "Instagram" },
    { href: settings.socialLinks?.youtube, icon: Youtube, label: "YouTube" },
    { href: settings.socialLinks?.linkedin, icon: Linkedin, label: "LinkedIn" },
  ].filter((item) => item.href);

  return (
    <footer className="relative overflow-hidden bg-navy-900 text-navy-200">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
        }}
      />
      <div className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-accent/20 blur-3xl" />

      <div className="container-x relative py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-navy-200/80">
              {settings.footerText ||
                "Professional CCTV installation, maintenance and smart security solutions for homes, businesses and industries."}
            </p>
            {socials.length > 0 && (
              <div className="mt-6 flex items-center gap-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-navy-100 transition hover:border-accent hover:bg-accent hover:text-white"
                  >
                    <social.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">Cameras</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {cameraLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">Contact</h3>
            <ul className="mt-5 space-y-4 text-sm">
              {settings.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="hover:text-white">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="leading-relaxed">{settings.address}</span>
                </li>
              )}
            </ul>
            <Link href="/estimator" className="btn-primary mt-6 !bg-white !text-navy hover:!bg-navy-50">
              Get a free estimate
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-navy-200/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.businessName || "SecureView"}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/support" className="hover:text-white">
              Privacy & terms
            </Link>
            <Link href="/admin/login" className="hover:text-white">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
