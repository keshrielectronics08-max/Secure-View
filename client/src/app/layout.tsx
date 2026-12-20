import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SecureView | CCTV Installation & Security Solutions",
    template: "%s | SecureView",
  },
  description:
    "Professional CCTV installation, smart security solutions, project showcase and online CCTV cost estimation for homes, offices and industries.",
  keywords: [
    "CCTV installation",
    "CCTV camera",
    "security cameras",
    "CCTV cost estimator",
    "CCTV quotation",
    "home security",
    "office security",
    "Bengaluru CCTV",
  ],
  authors: [{ name: "SecureView" }],
  openGraph: {
    type: "website",
    siteName: "SecureView",
    title: "SecureView | Smarter Security. Safer Spaces.",
    description:
      "CCTV installation projects, security solutions and instant online CCTV estimation with downloadable quotations.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SecureView | Smarter Security. Safer Spaces.",
    description:
      "Professional CCTV installation and smart security solutions with an online estimator and quotation generator.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0B2545",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white font-sans text-slate-600 antialiased">{children}</body>
    </html>
  );
}
