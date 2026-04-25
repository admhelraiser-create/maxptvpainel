import React from "react";
import { useI18n } from "../i18n/I18nContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Globe } from "lucide-react";

export const LanguageSwitcher = () => {
  const { locale, setLocale, locales } = useI18n();
  const current = locales.find((l) => l.code === locale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-testid="lang-switcher-trigger"
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/80 hover:border-[var(--cyan)]/40 hover:text-white transition"
      >
        <Globe className="h-4 w-4" />
        <span className="font-medium">{current?.label || "PT"}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-[#0A0A0A] border-white/10 text-white">
        {locales.map((l) => (
          <DropdownMenuItem
            key={l.code}
            data-testid={`lang-option-${l.code}`}
            onClick={() => setLocale(l.code)}
            className="cursor-pointer focus:bg-white/10 focus:text-white"
          >
            <span className="mr-2">{l.flag}</span>
            <span className="font-medium">{l.label}</span>
            {locale === l.code && <span className="ml-auto text-[var(--gold)]">●</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
