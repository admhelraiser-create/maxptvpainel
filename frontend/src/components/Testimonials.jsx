import React from "react";
import { useI18n } from "../i18n/I18nContext";
import { Star } from "lucide-react";

export const Testimonials = () => {
  const { t } = useI18n();
  return (
    <section data-testid="testimonials-section" className="py-28 md:py-32 px-5 lg:px-8 bg-[#050505] relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full bg-[var(--cyan)]/5 blur-3xl -z-10"
      />
      <div className="max-w-7xl mx-auto">
        <div className="hairline mb-16" />
        <div className="max-w-2xl mb-16">
          <span className="eyebrow">
            <span className="eyebrow-num">05</span>
            <span className="eyebrow-line" />
            <span>Reviews</span>
          </span>
          <h2 className="mt-5 h-display text-4xl md:text-5xl lg:text-6xl">
            {t.testimonials.title}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.testimonials.items.map((it, i) => (
            <div
              key={i}
              data-testid={`testimonial-${i}`}
              className="rounded-2xl bg-[#0A0A0A] border border-white/[0.08] p-8 lift"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, k) => (
                  <Star key={k} className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                ))}
              </div>
              <p className="text-white/80 leading-relaxed text-lg font-light italic">"{it.text}"</p>
              <div className="mt-7 pt-6 border-t border-white/[0.08]">
                <div className="font-semibold tracking-tight">{it.name}</div>
                <div className="text-xs text-white/45 mt-0.5 uppercase tracking-[0.18em]">{it.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
