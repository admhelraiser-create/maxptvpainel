import React from "react";
import { useI18n } from "../i18n/I18nContext";

// Real channel logos via Wikipedia/CDN — using their public brand SVGs
const CHANNELS = [
  { name: "SporTV", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/SporTV_logo_2024.svg/512px-SporTV_logo_2024.svg.png" },
  { name: "ESPN", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/ESPN_wordmark.svg/512px-ESPN_wordmark.svg.png" },
  { name: "HBO", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/HBO_logo.svg/512px-HBO_logo.svg.png" },
  { name: "Telecine", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Telecine_logo_2019.svg/512px-Telecine_logo_2019.svg.png" },
  { name: "Discovery", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Discovery_Channel_logo.svg/512px-Discovery_Channel_logo.svg.png" },
  { name: "Warner", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Warner_Channel_2018.svg/512px-Warner_Channel_2018.svg.png" },
  { name: "AXN", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/AXN_logo_%282015%29.svg/512px-AXN_logo_%282015%29.svg.png" },
  { name: "FX", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/FX_International_logo.svg/512px-FX_International_logo.svg.png" },
  { name: "BBC", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/BBC_Logo_2021.svg/512px-BBC_Logo_2021.svg.png" },
  { name: "CNN", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/CNN_International_logo.svg/512px-CNN_International_logo.svg.png" },
  { name: "Cartoon Network", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Cartoon_Network_2010_logo.svg/512px-Cartoon_Network_2010_logo.svg.png" },
];

export const ChannelLogos = () => {
  const { t } = useI18n();
  return (
    <section data-testid="channel-logos" className="py-20 px-5 lg:px-8 bg-[#050505] border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-[0.3em] text-[var(--cyan)] font-semibold">
            {t.channels.eyebrow}
          </span>
          <h3 className="mt-3 font-display font-bold text-2xl md:text-3xl lg:text-4xl tracking-tight">
            {t.channels.title}
          </h3>
          <p className="mt-3 text-white/55 text-sm md:text-base font-light max-w-xl mx-auto">
            {t.channels.subtitle}
          </p>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-3 md:gap-4 items-center">
          {CHANNELS.map((c) => (
            <div
              key={c.name}
              data-testid={`channel-${c.name.toLowerCase().replace(/\s+/g, "-")}`}
              className="aspect-[3/2] rounded-xl border border-white/[0.06] bg-white/[0.025] hover:bg-white/[0.05] hover:border-white/15 transition flex items-center justify-center p-3 group"
              title={c.name}
            >
              <img
                src={c.url}
                alt={c.name}
                loading="lazy"
                className="max-h-8 md:max-h-10 max-w-full opacity-60 group-hover:opacity-100 transition object-contain"
                style={{ filter: "brightness(0) invert(1)" }}
              />
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-white/40">
          {t.channels.note}
        </p>
      </div>
    </section>
  );
};
