import React from "react";
import { useI18n } from "../i18n/I18nContext";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";

export const FAQ = () => {
  const { t } = useI18n();
  return (
    <section id="faq" data-testid="faq-section" className="py-24 px-5 lg:px-8 bg-[#050505]">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <span className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">✦ FAQ</span>
          <h2 className="mt-3 font-display font-black text-4xl md:text-5xl tracking-tighter">
            {t.faq.title}
          </h2>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {t.faq.items.map((it, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              data-testid={`faq-item-${i}`}
              className="border-b border-white/10"
            >
              <AccordionTrigger className="text-left text-lg font-medium hover:no-underline hover:text-[var(--gold)]">
                {it.q}
              </AccordionTrigger>
              <AccordionContent className="text-white/65 leading-relaxed pb-5">
                {it.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};
