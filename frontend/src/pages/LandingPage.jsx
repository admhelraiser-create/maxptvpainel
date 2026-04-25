import React, { useEffect, useState } from "react";
import { Navbar } from "../components/Navbar";
import { PromoBar } from "../components/PromoBar";
import { Hero } from "../components/Hero";
import { Features } from "../components/Features";
import { ContentShowcase } from "../components/ContentShowcase";
import { Pricing } from "../components/Pricing";
import { PaymentMethods } from "../components/PaymentMethods";
import { Testimonials } from "../components/Testimonials";
import { FAQ } from "../components/FAQ";
import { Footer } from "../components/Footer";
import { WhatsAppFloat } from "../components/WhatsAppFloat";
import { ChannelLogos } from "../components/ChannelLogos";
import { CheckoutDialog } from "../components/CheckoutDialog";
import { TrialDialog } from "../components/TrialDialog";
import { api } from "../lib/api";

export default function LandingPage() {
  const [plans, setPlans] = useState([]);
  const [settings, setSettings] = useState(null);
  const [openCheckout, setOpenCheckout] = useState(false);
  const [openTrial, setOpenTrial] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, s] = await Promise.all([api.get("/plans"), api.get("/settings")]);
        setPlans(p.data);
        setSettings(s.data);
      } catch (e) {
        console.error("Failed to load data", e);
      }
    })();
  }, []);

  const openWith = (plan) => {
    setSelectedPlan(plan);
    setOpenCheckout(true);
  };

  const scrollToPlans = () => {
    const el = document.getElementById("plans");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const subscribeQuick = () => {
    if (plans.length > 0) {
      const highlighted = plans.find((p) => p.highlight) || plans[0];
      openWith(highlighted);
    } else {
      scrollToPlans();
    }
  };

  const openTrialDialog = () => setOpenTrial(true);

  return (
    <>
      <PromoBar onTrialClick={openTrialDialog} />
      <Navbar onSubscribeClick={subscribeQuick} settings={settings} />
      <main>
        <Hero
          onCtaClick={subscribeQuick}
          onSecondaryClick={scrollToPlans}
          onTrialClick={openTrialDialog}
        />
        <Features />
        <ContentShowcase />
        <ChannelLogos />
        <Pricing plans={plans} onSelect={openWith} />
        <PaymentMethods />
        <Testimonials />
        <FAQ />
      </main>
      <Footer settings={settings} />
      <WhatsAppFloat number={settings?.whatsapp_number} />
      <CheckoutDialog
        open={openCheckout}
        onOpenChange={setOpenCheckout}
        plan={selectedPlan}
        settings={settings}
      />
      <TrialDialog
        open={openTrial}
        onOpenChange={setOpenTrial}
        settings={settings}
      />
    </>
  );
}
