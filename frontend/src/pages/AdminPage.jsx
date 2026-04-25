import React, { useEffect, useState } from "react";
import { useI18n, formatCurrency } from "../i18n/I18nContext";
import { api, adminApi } from "../lib/api";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import {
  Tv,
  LogOut,
  Trash2,
  RefreshCw,
  Save,
  Inbox,
  Settings as SettingsIcon,
} from "lucide-react";

const TOKEN_KEY = "iptv_admin_token";

export default function AdminPage() {
  const { t, locale } = useI18n();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [creds, setCreds] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/admin/login", creds);
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setToken(res.data.token);
      toast.success("OK");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  if (!token) {
    return (
      <div className="min-h-screen grid place-items-center px-5 bg-[#050505]">
        <div className="absolute top-5 right-5"><LanguageSwitcher /></div>
        <form
          onSubmit={handleLogin}
          data-testid="admin-login-form"
          className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0A0A0A] p-8"
        >
          <div className="flex items-center gap-2.5 mb-6">
            <span className="grid place-items-center h-10 w-10 rounded-xl bg-[var(--gold)]/10 border border-[var(--gold)]/30">
              <Tv className="h-5 w-5 text-[var(--gold)]" />
            </span>
            <div>
              <div className="font-display font-black tracking-tight">Max IPTV Stream</div>
              <div className="text-xs text-white/50">{t.admin.login_title}</div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <Label htmlFor="ad-user" className="text-white/70">{t.admin.username}</Label>
              <Input
                id="ad-user"
                data-testid="admin-username"
                value={creds.username}
                onChange={(e) => setCreds({ ...creds, username: e.target.value })}
                className="bg-black/40 border-white/10 text-white mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="ad-pass" className="text-white/70">{t.admin.password}</Label>
              <Input
                id="ad-pass"
                type="password"
                data-testid="admin-password"
                value={creds.password}
                onChange={(e) => setCreds({ ...creds, password: e.target.value })}
                className="bg-black/40 border-white/10 text-white mt-1"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            data-testid="admin-login-submit"
            className="btn-primary rounded-full w-full mt-6 px-5 py-3 text-sm"
          >
            {loading ? "..." : t.admin.login_btn}
          </button>
          <p className="mt-4 text-xs text-white/40 text-center">admin / admin123</p>
        </form>
      </div>
    );
  }

  return <AdminDashboard token={token} onLogout={handleLogout} t={t} locale={locale} />;
}

function AdminDashboard({ token, onLogout, t, locale }) {
  const client = adminApi(token);
  const [orders, setOrders] = useState([]);
  const [trials, setTrials] = useState([]);
  const [plans, setPlans] = useState([]);
  const [settings, setSettings] = useState(null);
  const [tab, setTab] = useState("orders");

  const load = async () => {
    try {
      const [o, tr, p, s] = await Promise.all([
        client.get("/orders"),
        client.get("/trials"),
        api.get("/plans?only_active=false"),
        api.get("/settings"),
      ]);
      setOrders(o.data);
      setTrials(tr.data);
      setPlans(p.data);
      setSettings(s.data);
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.error("Session expired");
        onLogout();
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteOrder = async (id) => {
    try {
      await client.delete(`/orders/${id}`);
      setOrders((prev) => prev.filter((o) => o.id !== id));
      toast.success("OK");
    } catch {
      toast.error("Failed");
    }
  };

  const deleteTrial = async (id) => {
    try {
      await client.delete(`/trials/${id}`);
      setTrials((prev) => prev.filter((t) => t.id !== id));
      toast.success("OK");
    } catch {
      toast.error("Failed");
    }
  };

  const saveSettings = async () => {
    try {
      const res = await client.put("/settings", {
        whatsapp_number: settings.whatsapp_number,
        business_name: settings.business_name,
        support_email: settings.support_email,
        instagram: settings.instagram,
        notify_email: settings.notify_email,
        primary_color: settings.primary_color,
      });
      setSettings(res.data);
      toast.success("OK");
    } catch {
      toast.error("Failed");
    }
  };

  const togglePlanActive = async (plan) => {
    try {
      const payload = {
        key: plan.key, name_pt: plan.name_pt, name_es: plan.name_es, name_en: plan.name_en,
        months: plan.months, price: plan.price, original_price: plan.original_price,
        badge_pt: plan.badge_pt, badge_es: plan.badge_es, badge_en: plan.badge_en,
        highlight: plan.highlight, features_pt: plan.features_pt, features_es: plan.features_es,
        features_en: plan.features_en, active: !plan.active,
      };
      const res = await client.put(`/plans/${plan.id}`, payload);
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? res.data : p)));
      toast.success("OK");
    } catch {
      toast.error("Failed");
    }
  };

  const updatePlanPrice = async (plan, newPrice) => {
    try {
      const payload = {
        key: plan.key, name_pt: plan.name_pt, name_es: plan.name_es, name_en: plan.name_en,
        months: plan.months, price: parseFloat(newPrice), original_price: plan.original_price,
        badge_pt: plan.badge_pt, badge_es: plan.badge_es, badge_en: plan.badge_en,
        highlight: plan.highlight, features_pt: plan.features_pt, features_es: plan.features_es,
        features_en: plan.features_en, active: plan.active,
      };
      const res = await client.put(`/plans/${plan.id}`, payload);
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? res.data : p)));
      toast.success("OK");
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <header className="border-b border-white/10 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid place-items-center h-9 w-9 rounded-xl bg-[var(--gold)]/10 border border-[var(--gold)]/30">
              <Tv className="h-5 w-5 text-[var(--gold)]" />
            </span>
            <div>
              <div className="font-display font-bold tracking-tight">{settings?.business_name || "Max IPTV Stream"}</div>
              <div className="text-xs text-white/50">Admin</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={load} variant="ghost" size="sm" data-testid="admin-refresh" className="text-white/70 hover:text-white">
              <RefreshCw className="h-4 w-4 mr-2" /> Refresh
            </Button>
            <LanguageSwitcher />
            <Button onClick={onLogout} variant="ghost" size="sm" data-testid="admin-logout" className="text-white/70 hover:text-white">
              <LogOut className="h-4 w-4 mr-2" /> {t.admin.logout}
            </Button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 flex gap-2">
          {[
            { id: "orders", label: t.admin.orders, icon: Inbox },
            { id: "trials", label: "Trials", icon: Inbox },
            { id: "plans", label: t.admin.plans, icon: Tv },
            { id: "settings", label: t.admin.settings, icon: SettingsIcon },
          ].map((tt) => {
            const Icon = tt.icon;
            const active = tab === tt.id;
            return (
              <button
                key={tt.id}
                onClick={() => setTab(tt.id)}
                data-testid={`admin-tab-${tt.id}`}
                className={`px-4 py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 ${
                  active
                    ? "border-[var(--gold)] text-white"
                    : "border-transparent text-white/50 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tt.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {tab === "orders" && (
          <div data-testid="admin-orders" className="rounded-xl border border-white/10 overflow-hidden">
            {orders.length === 0 ? (
              <div className="p-10 text-center text-white/50">{t.admin.no_orders}</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/60 uppercase text-xs tracking-wider">
                  <tr>
                    <th className="text-left px-4 py-3">{t.admin.table.name}</th>
                    <th className="text-left px-4 py-3">{t.admin.table.email}</th>
                    <th className="text-left px-4 py-3">{t.admin.table.phone}</th>
                    <th className="text-left px-4 py-3">{t.admin.table.plan}</th>
                    <th className="text-left px-4 py-3">{t.admin.table.price}</th>
                    <th className="text-left px-4 py-3">{t.admin.table.date}</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t border-white/5 hover:bg-white/5">
                      <td className="px-4 py-3">{o.name}</td>
                      <td className="px-4 py-3 text-white/70">{o.email}</td>
                      <td className="px-4 py-3 text-white/70">{o.phone}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full bg-[var(--gold)]/10 text-[var(--gold)] text-xs font-medium">
                          {o.plan_name}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">{formatCurrency(o.plan_price, locale)}</td>
                      <td className="px-4 py-3 text-white/50 text-xs">
                        {new Date(o.created_at).toLocaleString(locale)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteOrder(o.id)}
                          data-testid={`delete-order-${o.id}`}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "trials" && (
          <div data-testid="admin-trials" className="rounded-xl border border-white/10 overflow-hidden">
            {trials.length === 0 ? (
              <div className="p-10 text-center text-white/50">No trial leads yet.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/60 uppercase text-xs tracking-wider">
                  <tr>
                    <th className="text-left px-4 py-3">Nome</th>
                    <th className="text-left px-4 py-3">Telefone</th>
                    <th className="text-left px-4 py-3">Idioma</th>
                    <th className="text-left px-4 py-3">Data</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {trials.map((tr) => (
                    <tr key={tr.id} className="border-t border-white/5 hover:bg-white/5">
                      <td className="px-4 py-3">{tr.name}</td>
                      <td className="px-4 py-3 text-white/70">{tr.phone}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full bg-[var(--cyan)]/10 text-[var(--cyan)] text-xs font-medium">
                          {tr.locale}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-white/50 text-xs">
                        {new Date(tr.created_at).toLocaleString(locale)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteTrial(tr.id)}
                          data-testid={`delete-trial-${tr.id}`}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === "plans" && (
          <div data-testid="admin-plans" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((p) => (
              <div key={p.id} className="rounded-xl border border-white/10 bg-[#0A0A0A] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display font-bold text-lg">{p.name_pt}</div>
                    <div className="text-xs text-white/50">{p.months} meses · key: {p.key}</div>
                  </div>
                  <button
                    onClick={() => togglePlanActive(p)}
                    data-testid={`toggle-plan-${p.key}`}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      p.active ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-red-500/10 text-red-400 border border-red-500/30"
                    }`}
                  >
                    {p.active ? "Ativo" : "Inativo"}
                  </button>
                </div>
                <div className="mt-4">
                  <Label className="text-xs text-white/60">Preço (R$)</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      defaultValue={p.price}
                      data-testid={`plan-price-${p.key}`}
                      className="bg-black/40 border-white/10 text-white"
                      type="number"
                      step="0.01"
                      onBlur={(e) => {
                        if (parseFloat(e.target.value) !== p.price) {
                          updatePlanPrice(p, e.target.value);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "settings" && settings && (
          <div data-testid="admin-settings" className="max-w-xl rounded-xl border border-white/10 bg-[#0A0A0A] p-6 space-y-4">
            <div>
              <Label className="text-white/70">{t.admin.whatsapp_label}</Label>
              <Input
                data-testid="settings-whatsapp"
                value={settings.whatsapp_number}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                className="bg-black/40 border-white/10 text-white mt-1"
                placeholder="351932193881"
              />
            </div>
            <div>
              <Label className="text-white/70">Nome da marca</Label>
              <Input
                data-testid="settings-business"
                value={settings.business_name}
                onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
                className="bg-black/40 border-white/10 text-white mt-1"
              />
            </div>
            <div>
              <Label className="text-white/70">E-mail de contato (público)</Label>
              <Input
                data-testid="settings-email"
                value={settings.support_email}
                onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                className="bg-black/40 border-white/10 text-white mt-1"
              />
            </div>
            <div>
              <Label className="text-white/70">Instagram</Label>
              <Input
                data-testid="settings-instagram"
                value={settings.instagram || ""}
                onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                className="bg-black/40 border-white/10 text-white mt-1"
                placeholder="@maxiptv"
              />
            </div>
            <div className="pt-3 border-t border-white/[0.08]">
              <Label className="text-white/70">E-mail para receber pedidos (notificações)</Label>
              <Input
                data-testid="settings-notify-email"
                value={settings.notify_email || ""}
                onChange={(e) => setSettings({ ...settings, notify_email: e.target.value })}
                className="bg-black/40 border-white/10 text-white mt-1"
                placeholder="seu-email@dominio.com"
              />
              <p className="text-[11px] text-white/40 mt-1">Requer RESEND_API_KEY configurada no servidor.</p>
            </div>
            <div>
              <Label className="text-white/70">Cor primária (hex)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  data-testid="settings-color"
                  value={settings.primary_color || "#FFD700"}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="bg-black/40 border-white/10 text-white"
                  placeholder="#FFD700"
                />
                <div
                  className="h-10 w-12 rounded-md border border-white/15"
                  style={{ background: settings.primary_color || "#FFD700" }}
                />
              </div>
            </div>
            <button
              onClick={saveSettings}
              data-testid="settings-save"
              className="btn-primary rounded-full px-5 py-2.5 text-sm inline-flex items-center gap-2"
            >
              <Save className="h-4 w-4" /> {t.admin.save}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
