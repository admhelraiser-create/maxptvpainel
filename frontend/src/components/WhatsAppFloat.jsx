import React from "react";
import { useI18n } from "../i18n/I18nContext";
import { buildWhatsappUrl } from "../lib/api";
import { MessageCircle } from "lucide-react";

export const WhatsAppFloat = ({ number }) => {
  const { t } = useI18n();
  const url = buildWhatsappUrl(number, t.whatsapp.message_intro + " 👋");
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      data-testid="whatsapp-float-btn"
      aria-label={t.whatsapp.cta}
      className="fixed bottom-6 right-6 z-40 grid place-items-center h-14 w-14 rounded-full text-white shadow-lg transition hover:scale-110"
      style={{ background: "var(--whatsapp)", boxShadow: "0 10px 30px rgba(37, 211, 102, 0.45)" }}
    >
      <MessageCircle className="h-6 w-6" />
      <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-white animate-ping opacity-75" />
    </a>
  );
};
