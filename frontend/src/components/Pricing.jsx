import React from "react";
import { useI18n, formatCurrency } from "../i18n/I18nContext";
import { Check } from "lucide-react";

const nameKey = (locale) => (locale === "en" ? "name_en" : locale === "es" ? "name_es" : "name_pt");
const featuresKey = (locale) => (locale === "en" ? "features_en" : locale === "es" ? "features_es" : "features_pt");
const badgeKey = (locale) => (locale === "en" ? "badge_en" : locale === "es" ? "badge_es" : "badge_pt");

export const Pricing = ({ plans = [], onSelect }) => {
  const { t, locale } = useI18n();

  return (
    <section id="plans" data-testid="pricing-section" className="py-28 md:py-32 px-5 lg:px-8 bg-[#050505] relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-[var(--gold)]/[0.03] to-transparent" />
      <div className="max-w-7xl mx-auto">
        <div className="hairline mb-16" />
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-16 items-end">
          <div className="md:col-span-7">
            <span className="eyebrow">
              <span className="eyebrow-num">04</span>
              <span className="eyebrow-line" />
              <span>{t.nav.plans}</span>
            </span>
            <h2 className="mt-5 h-display text-4xl md:text-5xl lg:text-6xl">
              {t.pricing.title}
            </h2>
          </div>
          <p className="md:col-span-5 text-white/55 text-base md:text-lg leading-relaxed font-light">
            {t.pricing.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {plans.map((p) => {
            const isHighlighted = p.highlight;
            const monthly = p.price / Math.max(1, p.months);
            const features = p[featuresKey(locale)] || [];
            const badge = p[badgeKey(locale)];
            return (
              <div
                key={p.id}
                data-testid={`pricing-card-${p.key}`}
                className={`relative rounded-2xl bg-[#0A0A0A] p-8 flex flex-col lift ${
                  isHighlighted
                    ? "tracing-border border border-transparent glow-gold"
                    : "border border-white/[0.08]"
                }`}
              >
                {badge && (
                  <span
                    className={`absolute -top-3 left-7 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-[0.22em] ${
                      isHighlighted
                        ? "bg-[var(--gold)] text-black shadow-[0_0_24px_rgba(255,215,0,0.4)]"
                        : "bg-black border border-[var(--cyan)]/40 text-[var(--cyan)]"
                    }`}
                    data-testid={`pricing-badge-${p.key}`}
                  >
                    {badge}
                  </span>
                )}

                <h3 className="font-display font-bold text-2xl tracking-tight">{p[nameKey(locale)]}</h3>
                <p className="mt-1 text-xs text-white/40 uppercase tracking-[0.2em] font-medium">
                  {p.months} {locale === "en" ? (p.months > 1 ? "months" : "month") : locale === "es" ? (p.months > 1 ? "meses" : "mes") : (p.months > 1 ? "meses" : "mês")}
                </p>

                <div className="mt-7 pb-7 border-b border-white/[0.06]">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display font-black text-4xl md:text-[2.6rem] tracking-tighter">
                      {formatCurrency(monthly, locale)}
                    </span>
                    <span className="text-sm text-white/45">{t.pricing.per_month}</span>
                  </div>
                  <div className="mt-2 text-xs text-white/45">
                    {t.pricing.total}: <span className="text-white/70 font-medium">{formatCurrency(p.price, locale)}</span>
                    {p.original_price && (
                      <span className="ml-2 line-through text-white/25">
                        {formatCurrency(p.original_price, locale)}
                      </span>
                    )}
                  </div>
                </div>

                <ul className="mt-7 space-y-3.5 flex-1">
                  {features.map((f, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-white/70 font-light">
                      <Check
                        className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                          isHighlighted ? "text-[var(--gold)]" : "text-[var(--cyan)]"
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => onSelect(p)}
                  data-testid={`pricing-cta-${p.key}`}
                  className={`mt-8 rounded-full px-5 py-3 font-semibold text-sm transition tracking-wide ${
                    isHighlighted
                      ? "btn-primary"
                      : "border border-white/15 hover:border-[var(--cyan)] hover:text-[var(--cyan)] hover:bg-[var(--cyan)]/[0.04]"
                  }`}
                >
                  {t.pricing.cta} →
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
