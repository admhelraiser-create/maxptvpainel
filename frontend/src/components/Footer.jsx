import React from "react";
import { useI18n } from "../i18n/I18nContext";
import { Tv, Mail, MessageCircle, Instagram } from "lucide-react";

export const Footer = ({ settings }) => {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  const brandName = settings?.business_name || "Max IPTV Stream";
  const [first, ...rest] = brandName.split(" ");
  const brandTail = rest.join(" ");
  const ig = (settings?.instagram || "").replace("@", "");
  return (
    <footer data-testid="footer" className="border-t border-white/10 bg-[#050505] px-5 lg:px-8 py-14">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid place-items-center h-9 w-9 rounded-xl bg-[var(--gold)]/10 border border-[var(--gold)]/30">
              <Tv className="h-5 w-5 text-[var(--gold)]" />
            </span>
            <span className="font-display font-black text-lg tracking-tight">
              {first}
              {brandTail && <span className="text-[var(--gold)]"> {brandTail}</span>}
            </span>
          </div>
          <p className="mt-4 max-w-md text-white/55">{t.footer.tagline}</p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">{t.footer.contact}</h4>
          <ul className="space-y-3 text-sm">
            <li>
              <a
                href={`mailto:${settings?.support_email || "contato@maxptv.pt"}`}
                className="flex items-center gap-2 text-white/70 hover:text-[var(--gold)] transition"
              >
                <Mail className="h-4 w-4" /> {settings?.support_email || "contato@maxptv.pt"}
              </a>
            </li>
            <li>
              <span className="flex items-center gap-2 text-white/70">
                <MessageCircle className="h-4 w-4" /> +{settings?.whatsapp_number || "351932193881"}
              </span>
            </li>
            <li>
              <a
                href={ig ? `https://instagram.com/${ig}` : "#"}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-white/70 hover:text-[var(--gold)] transition"
              >
                <Instagram className="h-4 w-4" /> {settings?.instagram || "@dissedias"}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-white/40 mb-4">{t.footer.legal}</h4>
          <ul className="space-y-3 text-sm">
            <li><a href="#" className="text-white/70 hover:text-white">{t.footer.terms}</a></li>
            <li><a href="#" className="text-white/70 hover:text-white">{t.footer.privacy}</a></li>
            <li><a href="/admin" className="text-white/40 hover:text-white" data-testid="footer-admin-link">Admin</a></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-white/5 text-xs text-white/40 flex flex-col md:flex-row gap-2 justify-between">
        <span>© {year} {brandName}. {t.footer.rights}</span>
        <span>Streaming &middot; 4K &middot; 24/7</span>
      </div>
    </footer>
  );
};
