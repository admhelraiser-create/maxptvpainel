import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { dictionary, supportedLocales } from "./dictionary";

const I18nContext = createContext(null);

export const I18nProvider = ({ children }) => {
  const [locale, setLocale] = useState(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("locale") : null;
    if (saved && dictionary[saved]) return saved;
    return "pt-BR";
  });

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("locale", locale);
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: dictionary[locale] || dictionary["pt-BR"],
      locales: supportedLocales,
    }),
    [locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
};

export const formatCurrency = (amount, locale) => {
  const map = { "pt-BR": ["pt-BR", "BRL"], en: ["en-US", "USD"], es: ["es-ES", "EUR"] };
  // Always show BRL but with locale formatting (since the business is BR-focused).
  // For simplicity we keep BRL for all to avoid currency conversion confusion.
  try {
    return new Intl.NumberFormat(map[locale]?.[0] || "pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount);
  } catch {
    return `R$ ${Number(amount).toFixed(2)}`;
  }
};
