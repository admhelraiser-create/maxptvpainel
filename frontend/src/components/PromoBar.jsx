import React from "react";
import { useI18n } from "../i18n/I18nContext";
import { Sparkles, Star } from "lucide-react";

export const PromoBar = ({ onTrialClick }) => {
  const { t } = useI18n();
  return (
    <div
      data-testid="promo-bar"
      className="relative z-50 bg-gradient-to-r from-[var(--gold)]/10 via-black to-[var(--cyan)]/10 border-b border-white/10 text-xs"
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8 h-9 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-white/70">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-[var(--gold)]" />
            <span className="font-medium">{t.promo.subscribers}</span>
          </span>
          <span className="hidden sm:flex items-center gap-1 text-white/50">
            <Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" />
            <span>{t.promo.rating}</span>
          </span>
          <span className="hidden md:inline text-white/40">·</span>
          <span className="hidden md:inline text-white/55">{t.promo.uptime}</span>
        </div>
        <button
          onClick={onTrialClick}
          data-testid="promo-trial-cta"
          className="text-[var(--gold)] font-semibold hover:text-[var(--gold-hover)] transition uppercase tracking-[0.18em] text-[10px]"
        >
          {t.promo.trial_cta} →
        </button>
      </div>
    </div>
  );
};
