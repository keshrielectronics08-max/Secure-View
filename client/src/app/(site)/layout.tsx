import type { ReactNode } from "react";
import { getSettings } from "@/lib/server-api";
import { defaultSettings } from "@/lib/defaults";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { AnalyticsTracker } from "@/components/site/AnalyticsTracker";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = (await getSettings()) ?? defaultSettings;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloat whatsapp={settings.whatsapp} businessName={settings.businessName} />
      <AnalyticsTracker />
    </div>
  );
}
