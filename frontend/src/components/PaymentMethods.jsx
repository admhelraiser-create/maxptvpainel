import React from "react";
import { useI18n } from "../i18n/I18nContext";
import { Shield, Lock, Zap } from "lucide-react";

const Method = ({ label, glyph }) => (
  <div className="flex items-center justify-center min-w-[70px] h-9 px-3 rounded-md border border-white/10 bg-white/[0.03] text-xs font-bold tracking-wider text-white/70">
    {glyph || label}
  </div>
);

export const PaymentMethods = () => {
  const { t } = useI18n();
  return (
    <section data-testid="payment-methods" className="py-16 px-5 lg:px-8 bg-[#050505]">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0A0A0A] p-8 md:p-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5">
              <span className="text-xs uppercase tracking-[0.3em] text-[var(--cyan)] font-semibold">
                {t.payments.eyebrow}
              </span>
              <h3 className="mt-3 font-display font-bold text-2xl md:text-3xl tracking-tight">
                {t.payments.title}
              </h3>
              <p className="mt-2 text-sm text-white/55 font-light">
                {t.payments.subtitle}
              </p>
            </div>

            <div className="md:col-span-7">
              <div className="flex flex-wrap gap-2.5">
                <Method label="PIX" glyph={<span className="text-[var(--cyan)]">PIX</span>} />
                <Method label="VISA" />
                <Method label="MASTER" />
                <Method label="ELO" />
                <Method label="AMEX" />
                <Method label="HIPER" />
                <Method label="BOLETO" />
                <Method label="PayPal" glyph={<span><span className="text-[#003087]" style={{ filter: "brightness(2)" }}>Pay</span><span className="text-[#009cde]">Pal</span></span>} />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 pt-6 border-t border-white/[0.06]">
                <div className="flex items-center gap-2 text-xs text-white/55">
                  <Shield className="h-4 w-4 text-[var(--gold)]" />
                  <span>{t.payments.trust_1}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-white/55">
                  <Lock className="h-4 w-4 text-[var(--gold)]" />
                  <span>{t.payments.trust_2}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-white/55">
                  <Zap className="h-4 w-4 text-[var(--gold)]" />
                  <span>{t.payments.trust_3}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
