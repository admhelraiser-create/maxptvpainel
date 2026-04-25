import React, { useState } from "react";
import { useI18n } from "../i18n/I18nContext";
import { api, buildWhatsappUrl } from "../lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner";
import { Gift, Loader2, ArrowRight } from "lucide-react";

export const TrialDialog = ({ open, onOpenChange, settings }) => {
  const { t, locale } = useI18n();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    setLoading(true);
    try {
      await api.post("/trial", { name: form.name, phone: form.phone, locale });
      const message = `${t.trial.wa_intro}\n\n\u{1F464} ${form.name}\n\u{1F4F1} ${form.phone}`;
      const url = buildWhatsappUrl(settings?.whatsapp_number || "5511999999999", message);
      window.open(url, "_blank");
      toast.success(t.trial.success);
      onOpenChange(false);
      setForm({ name: "", phone: "" });
    } catch {
      toast.error(t.trial.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="trial-dialog"
        className="bg-[#0A0A0A] border-white/10 text-white max-w-md"
      >
        <DialogHeader>
          <div className="flex items-center gap-2 text-[var(--cyan)] text-xs uppercase tracking-[0.25em] font-semibold mb-2">
            <Gift className="h-3.5 w-3.5" />
            {t.trial.eyebrow}
          </div>
          <DialogTitle className="font-display text-2xl tracking-tight">
            {t.trial.title}
          </DialogTitle>
          <DialogDescription className="text-white/60">
            {t.trial.subtitle}
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-2 text-sm text-white/70 py-2">
          {t.trial.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-[var(--gold)] mt-0.5">✓</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <form onSubmit={submit} className="space-y-3" data-testid="trial-form">
          <div>
            <Label htmlFor="tr-name" className="text-white/70">
              {t.checkout.name}
            </Label>
            <Input
              id="tr-name"
              data-testid="trial-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-black/40 border-white/10 text-white mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="tr-phone" className="text-white/70">
              {t.checkout.phone}
            </Label>
            <Input
              id="tr-phone"
              data-testid="trial-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="bg-black/40 border-white/10 text-white mt-1"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            data-testid="trial-submit"
            className="w-full mt-3 rounded-full px-5 py-3 font-semibold text-sm flex items-center justify-center gap-2"
            style={{ background: "var(--whatsapp)", color: "#000" }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {t.trial.submit}
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-[11px] text-white/40 text-center pt-1">
            {t.trial.disclaimer}
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
};
