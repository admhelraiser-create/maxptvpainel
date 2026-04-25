import React from "react";
import { useI18n } from "../i18n/I18nContext";
import { Marquee } from "./Marquee";

const SPORTS = "https://images.unsplash.com/photo-1776160043138-52e2cf9c6e4e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwyfHxzb2NjZXIlMjBzdGFkaXVtJTIwbmlnaHR8ZW58MHx8fHwxNzc3MTUwMTAyfDA&ixlib=rb-4.1.0&q=85";
const CINEMA = "https://images.pexels.com/photos/8273617/pexels-photo-8273617.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

export const ContentShowcase = () => {
  const { t } = useI18n();
  return (
    <section id="content" data-testid="content-showcase" className="bg-[#050505]">
      <Marquee />
      <div className="py-24 md:py-28 px-5 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-12 items-end">
            <div className="md:col-span-7">
              <span className="eyebrow">
                <span className="eyebrow-num">03</span>
                <span className="eyebrow-line" />
                <span>{t.nav.content}</span>
              </span>
              <h2 className="mt-5 h-display text-4xl md:text-5xl lg:text-6xl">
                {t.locale === "en" ? "Everything you love. In one place." : t.locale === "es" ? "Todo lo que amas. En un solo lugar." : "Tudo o que você ama. Em um só lugar."}
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div
            data-testid="showcase-sports"
            className="relative md:col-span-7 rounded-2xl overflow-hidden border border-white/10 group lift"
            style={{ minHeight: "420px" }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url(${SPORTS})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
            <div className="relative h-full p-8 flex flex-col justify-end">
              <span className="text-xs tracking-[0.3em] uppercase text-[var(--cyan)]">Live</span>
              <h3 className="mt-2 font-display font-black text-3xl md:text-4xl tracking-tight">
                {t.locale === "en" ? "Sports without limits" : t.locale === "es" ? "Deportes sin límites" : "Esportes sem limites"}
              </h3>
              <p className="mt-2 text-white/70 max-w-md">
                {t.locale === "en"
                  ? "Premier League, NBA, UFC, F1, Champions and more — all in one place."
                  : t.locale === "es"
                  ? "Champions, NBA, UFC, F1 y más — todo en un solo lugar."
                  : "Brasileirão, Champions, NBA, UFC, F1 — tudo em um só lugar."}
              </p>
            </div>
          </div>

          <div
            data-testid="showcase-cinema"
            className="relative md:col-span-5 rounded-2xl overflow-hidden border border-white/10 group lift"
            style={{ minHeight: "420px" }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url(${CINEMA})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
            <div className="relative h-full p-8 flex flex-col justify-end">
              <span className="text-xs tracking-[0.3em] uppercase text-[var(--gold)]">VOD</span>
              <h3 className="mt-2 font-display font-black text-3xl md:text-4xl tracking-tight">
                {t.locale === "en" ? "Cinema at home" : t.locale === "es" ? "Cine en casa" : "Cinema em casa"}
              </h3>
              <p className="mt-2 text-white/70 max-w-md">
                {t.locale === "en"
                  ? "Latest blockbusters, classics & exclusive series in 4K."
                  : t.locale === "es"
                  ? "Estrenos, clásicos y series exclusivas en 4K."
                  : "Lançamentos, clássicos e séries exclusivas em 4K."}
              </p>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};
