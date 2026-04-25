import React from "react";
import { useI18n } from "../i18n/I18nContext";

export const Marquee = () => {
  const { t } = useI18n();
  const items = [...t.marquee, ...t.marquee];
  return (
    <div
      data-testid="marquee"
      className="border-y border-white/10 bg-black/40 py-5 overflow-hidden"
    >
      <div className="marquee gap-12 px-6 whitespace-nowrap">
        {items.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.2em] text-white/50"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};
