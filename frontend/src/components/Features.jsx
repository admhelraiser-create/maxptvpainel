import React from "react";
import { useI18n } from "../i18n/I18nContext";
import {
  Sparkles,
  Tv2,
  CalendarRange,
  Film,
  Zap,
  Headphones,
} from "lucide-react";

export const Features = () => {
  const { t } = useI18n();

  const items = [
    { icon: Sparkles, title: t.features.f1_title, desc: t.features.f1_desc, span: "md:col-span-7", glow: "gold" },
    { icon: Tv2, title: t.features.f2_title, desc: t.features.f2_desc, span: "md:col-span-5", glow: "cyan" },
    { icon: CalendarRange, title: t.features.f3_title, desc: t.features.f3_desc, span: "md:col-span-4", glow: "cyan" },
    { icon: Film, title: t.features.f4_title, desc: t.features.f4_desc, span: "md:col-span-4", glow: "gold" },
    { icon: Zap, title: t.features.f5_title, desc: t.features.f5_desc, span: "md:col-span-4", glow: "cyan" },
    { icon: Headphones, title: t.features.f6_title, desc: t.features.f6_desc, span: "md:col-span-12", glow: "gold" },
  ];

  return (
    <section id="features" data-testid="features-section" className="py-28 md:py-32 px-5 lg:px-8 bg-[#050505]">
      <div className="max-w-7xl mx-auto">
        <div className="hairline mb-16" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-16 items-end">
          <div className="md:col-span-7">
            <span className="eyebrow">
              <span className="eyebrow-num">02</span>
              <span className="eyebrow-line" />
              <span>Tech</span>
            </span>
            <h2 className="mt-5 h-display text-4xl md:text-5xl lg:text-6xl">
              {t.features.title}
            </h2>
          </div>
          <p className="md:col-span-5 text-white/55 text-base md:text-lg leading-relaxed font-light">
            {t.features.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {items.map((it, i) => {
            const Icon = it.icon;
            const glow = it.glow === "gold" ? "var(--gold)" : "var(--cyan)";
            return (
              <div
                key={i}
                data-testid={`feature-card-${i}`}
                className={`relative group rounded-2xl border border-white/[0.08] bg-[#0A0A0A] p-8 lift overflow-hidden ${it.span}`}
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-16 -right-16 h-44 w-44 rounded-full opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-500"
                  style={{ background: glow }}
                />
                <div
                  className="grid place-items-center h-12 w-12 rounded-xl border border-white/10 bg-white/5"
                  style={{ color: glow }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-6 font-display font-bold text-xl md:text-2xl tracking-tight">{it.title}</h3>
                <p className="mt-3 text-white/55 leading-relaxed font-light">{it.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
