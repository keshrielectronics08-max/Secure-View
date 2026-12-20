import { Quote, Star } from "lucide-react";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { initials } from "@/lib/format";
import type { Testimonial } from "@/lib/types";

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  if (!testimonials.length) return null;

  return (
    <section className="bg-mist py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          eyebrow="Customer stories"
          title="Trusted by homes and businesses."
          subtitle="Real feedback from customers who chose SecureView for their security needs."
          align="center"
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {testimonials.map((testimonial, index) => (
            <FadeIn key={testimonial._id} delay={index * 0.06}>
              <div className="flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-card">
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5" aria-label={`${testimonial.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className={`h-3.5 w-3.5 ${
                          starIndex < testimonial.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="h-6 w-6 text-navy-100" />
                </div>

                <p className="mt-4 line-clamp-5 flex-1 text-sm leading-relaxed text-slate-500">
                  “{testimonial.review}”
                </p>

                <div className="mt-5 flex items-center gap-3 border-t border-navy/5 pt-4">
                  {testimonial.avatar ? (
                    <SmartImage
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                      {initials(testimonial.name)}
                    </span>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-navy">{testimonial.name}</p>
                    <p className="text-[11px] text-slate-400">{testimonial.projectType}</p>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
