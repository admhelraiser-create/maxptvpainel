import React from "react";
import { useI18n } from "../i18n/I18nContext";
import { ArrowRight, Play } from "lucide-react";

const HERO_BG = "https://images.unsplash.com/photo-1639323251610-d8218455e596?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzl8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGRhcmslMjBuZW9uJTIwYmFja2dyb3VuZHxlbnwwfHx8fDE3NzcxNTAxMTB8MA&ixlib=rb-4.1.0&q=85";

export const Hero = ({ onCtaClick, onSecondaryClick }) => {
  const { t } = useI18n();

  return (
    <section
      data-testid="hero-section"
      className="relative isolate min-h-[92vh] flex items-center grain overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: `url(${HERO_BG})`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#050505] via-[#050505]/85 to-[#050505]/30"
      />
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-32 -z-10 h-96 w-96 rounded-full bg-[var(--gold)]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-[var(--cyan)]/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto w-full px-5 lg:px-8 py-32">
        <div className="max-w-3xl">
          <span
            data-testid="hero-eyebrow"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--cyan)]/30 bg-[var(--cyan)]/5 px-3 py-1 text-xs font-medium tracking-[0.2em] text-[var(--cyan)] fade-up"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--cyan)] animate-pulse" />
            {t.hero.eyebrow}
          </span>

          <h1
            data-testid="hero-title"
            className="mt-6 font-display font-black text-5xl sm:text-6xl lg:text-7xl leading-[1.02] tracking-tighter fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            <span className="block">{t.hero.title_1}</span>
            <span className="block text-[var(--gold)]">{t.hero.title_2}</span>
          </h1>

          <p
            data-testid="hero-subtitle"
            className="mt-7 text-lg md:text-xl text-white/70 max-w-2xl leading-relaxed fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            {t.hero.subtitle}
          </p>

          <div
            className="mt-10 flex flex-wrap items-center gap-4 fade-up"
            style={{ animationDelay: "0.3s" }}
          >
            <button
              onClick={onCtaClick}
              data-testid="hero-cta-primary"
              className="btn-primary rounded-full px-7 py-4 text-base inline-flex items-center gap-2"
            >
              {t.hero.cta_primary}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onSecondaryClick}
              data-testid="hero-cta-secondary"
              className="btn-ghost-cyan rounded-full px-7 py-4 text-base inline-flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              {t.hero.cta_secondary}
            </button>
          </div>

          <div
            className="mt-14 grid grid-cols-3 max-w-lg gap-6 fade-up"
            style={{ animationDelay: "0.4s" }}
          >
            {[
              { v: t.hero.stat_1_value, l: t.hero.stat_1_label },
              { v: t.hero.stat_2_value, l: t.hero.stat_2_label },
              { v: t.hero.stat_3_value, l: t.hero.stat_3_label },
            ].map((s, i) => (
              <div key={i} data-testid={`hero-stat-${i}`}>
                <div className="font-display font-black text-3xl md:text-4xl text-white">{s.v}</div>
                <div className="text-xs uppercase tracking-widest text-white/50 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
