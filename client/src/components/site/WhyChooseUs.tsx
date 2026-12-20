import { HardHat, Headphones, MoonStar, Smartphone, CheckCircle2 } from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";

const features = [
  {
    icon: HardHat,
    title: "Professional Installation",
    description:
      "Certified technicians survey the site, plan every camera angle and finish the job with clean, concealed cabling.",
  },
  {
    icon: Smartphone,
    title: "Remote Mobile Monitoring",
    description:
      "Watch live footage, play back events and share access with your team from our mobile and web apps.",
  },
  {
    icon: MoonStar,
    title: "Night Vision Security",
    description:
      "Infrared and low-light cameras keep your premises covered around the clock, in complete darkness.",
  },
  {
    icon: Headphones,
    title: "Easy Installation & Support",
    description:
      "From setup to annual maintenance, one team handles everything with priority support when you need it.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-20 lg:py-24">
      <div className="container-x grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
        <FadeIn>
          <span className="eyebrow">Why choose us</span>
          <h2 className="mt-4 text-3xl font-bold leading-tight text-navy sm:text-4xl">
            Security expertise you can rely on.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-500">
            We are not just camera installers. We design a security plan around your premises,
            install it properly and stay available for the life of the system.
          </p>

          <div className="mt-7 rounded-2xl border border-navy/10 bg-mist p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-navy">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              Every project includes
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              {["Free site survey and camera plan", "Itemised written quotation", "Testing and handover walkthrough"].map(
                (item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>
        </FadeIn>

        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature, index) => (
            <FadeIn key={feature.title} delay={index * 0.07}>
              <div className="h-full rounded-2xl border border-navy/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-card">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-light text-accent-dark">
                  <feature.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-navy">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{feature.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
