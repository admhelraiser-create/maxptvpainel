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
    <section id="features" data-testid="features-section" className="py-24 px-5 lg:px-8 bg-[#050505]">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <span className="text-xs uppercase tracking-[0.3em] text-[var(--cyan)]">
            {/* small label */} ✦ tech
          </span>
          <h2 className="mt-3 font-display font-black text-4xl md:text-5xl tracking-tighter">
            {t.features.title}
          </h2>
          <p className="mt-4 text-white/60 text-lg">{t.features.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {items.map((it, i) => {
            const Icon = it.icon;
            const glow = it.glow === "gold" ? "var(--gold)" : "var(--cyan)";
            return (
              <div
                key={i}
                data-testid={`feature-card-${i}`}
                className={`relative group rounded-2xl border border-white/10 bg-[#0A0A0A] p-7 lift overflow-hidden ${it.span}`}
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
                <h3 className="mt-5 font-display font-bold text-xl tracking-tight">{it.title}</h3>
                <p className="mt-2 text-white/60 leading-relaxed">{it.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
