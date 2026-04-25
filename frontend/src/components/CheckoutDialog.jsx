import React, { useState, useEffect } from "react";
import { useI18n, formatCurrency } from "../i18n/I18nContext";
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
import { Textarea } from "./ui/textarea";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";

const nameKey = (locale) => (locale === "en" ? "name_en" : locale === "es" ? "name_es" : "name_pt");

export const CheckoutDialog = ({ open, onOpenChange, plan, settings }) => {
  const { t, locale } = useI18n();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", notes: "" });

  useEffect(() => {
    if (!open) setForm({ name: "", email: "", phone: "", notes: "" });
  }, [open]);

  if (!plan) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone) {
      toast.error(locale === "en" ? "Please fill all required fields" : locale === "es" ? "Completa los campos requeridos" : "Preencha todos os campos obrigatórios");
      return;
    }
    setLoading(true);
    try {
      await api.post("/orders", {
        name: form.name,
        email: form.email,
        phone: form.phone,
        plan_key: plan.key,
        locale,
        notes: form.notes || undefined,
      });
      toast.success(t.checkout.success);
      const planName = plan[nameKey(locale)];
      const message = `${t.whatsapp.message_intro} *${planName}* — ${formatCurrency(plan.price, locale)}\n\n\u{1F464} ${form.name}\n\u{1F4E7} ${form.email}\n\u{1F4F1} ${form.phone}${form.notes ? `\n\u{1F4DD} ${form.notes}` : ""}`;
      const url = buildWhatsappUrl(settings?.whatsapp_number || "5511999999999", message);
      window.open(url, "_blank");
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      toast.error(t.checkout.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="checkout-dialog"
        className="bg-[#0A0A0A] border-white/10 text-white max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl tracking-tight">
            {t.checkout.title}
          </DialogTitle>
          <DialogDescription className="text-white/60">
            {t.checkout.subtitle}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-white/10 bg-white/5 p-4 mb-2">
          <div className="flex items-center justify-between">
            <span className="font-medium">{plan[nameKey(locale)]}</span>
            <span className="font-display font-bold text-[var(--gold)]">
              {formatCurrency(plan.price, locale)}
            </span>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3" data-testid="checkout-form">
          <div>
            <Label htmlFor="ck-name" className="text-white/70">{t.checkout.name}</Label>
            <Input
              id="ck-name"
              data-testid="checkout-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-black/40 border-white/10 text-white mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="ck-email" className="text-white/70">{t.checkout.email}</Label>
            <Input
              id="ck-email"
              type="email"
              data-testid="checkout-email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="bg-black/40 border-white/10 text-white mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="ck-phone" className="text-white/70">{t.checkout.phone}</Label>
            <Input
              id="ck-phone"
              data-testid="checkout-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="bg-black/40 border-white/10 text-white mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="ck-notes" className="text-white/70">{t.checkout.notes}</Label>
            <Textarea
              id="ck-notes"
              data-testid="checkout-notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="bg-black/40 border-white/10 text-white mt-1 min-h-[70px]"
              rows={3}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            data-testid="checkout-submit"
            className="w-full mt-2 rounded-full px-5 py-3 font-semibold text-sm flex items-center justify-center gap-2"
            style={{ background: "var(--whatsapp)", color: "#000" }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {t.checkout.submit}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
