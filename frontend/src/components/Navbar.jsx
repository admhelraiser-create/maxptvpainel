import React, { useState, useEffect } from "react";
import { useI18n } from "../i18n/I18nContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Tv, Menu, X } from "lucide-react";

export const Navbar = ({ onSubscribeClick, settings }) => {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const brandName = settings?.business_name || "Max IPTV";
  const [first, ...rest] = brandName.split(" ");
  const brandTail = rest.join(" ");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { id: "plans", label: t.nav.plans },
    { id: "features", label: t.nav.features },
    { id: "content", label: t.nav.content },
    { id: "faq", label: t.nav.faq },
  ];

  const goTo = (id) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      data-testid="navbar"
      className={`sticky top-0 inset-x-0 z-40 transition-all ${
        scrolled ? "glass" : "bg-[#050505]/80 backdrop-blur-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8 h-[68px] flex items-center justify-between">
        <a href="/" className="flex items-center gap-2.5" data-testid="brand-logo">
          <span className="grid place-items-center h-9 w-9 rounded-xl bg-[var(--gold)]/10 border border-[var(--gold)]/30">
            <Tv className="h-5 w-5 text-[var(--gold)]" />
          </span>
          <span className="font-display font-black text-lg tracking-tight">
            {first}
            {brandTail && <span className="text-[var(--gold)]"> {brandTail}</span>}
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-9">
          {links.map((l) => (
            <button
              key={l.id}
              data-testid={`nav-link-${l.id}`}
              onClick={() => goTo(l.id)}
              className="relative text-sm text-white/65 hover:text-white transition group font-medium"
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 w-0 group-hover:w-full h-px bg-[var(--gold)] transition-all duration-300" />
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher />
          <button
            data-testid="navbar-cta"
            onClick={onSubscribeClick}
            className="btn-primary rounded-full px-5 py-2 text-sm"
          >
            {t.nav.cta}
          </button>
        </div>

        <button
          data-testid="navbar-mobile-toggle"
          onClick={() => setOpen((o) => !o)}
          className="md:hidden text-white p-2"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#050505]/95 backdrop-blur-xl">
          <div className="px-5 py-4 flex flex-col gap-3">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => goTo(l.id)}
                className="text-left py-2 text-white/80 hover:text-white"
                data-testid={`mobile-nav-link-${l.id}`}
              >
                {l.label}
              </button>
            ))}
            <div className="flex items-center gap-3 pt-3 border-t border-white/10">
              <LanguageSwitcher />
              <button
                onClick={() => {
                  setOpen(false);
                  onSubscribeClick();
                }}
                className="btn-primary rounded-full px-5 py-2 text-sm flex-1"
                data-testid="mobile-navbar-cta"
              >
                {t.nav.cta}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
