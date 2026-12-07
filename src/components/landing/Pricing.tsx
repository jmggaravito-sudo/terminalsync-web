"use client";

import { useState } from "react";
import { Check, Sparkles, ArrowRight, Zap } from "lucide-react";
import type { Dict } from "@/content";
import { CheckoutButton } from "./CheckoutButton";
import { PlanQuiz } from "./PlanQuiz";
import { useGeoCurrency, type Currency } from "@/lib/useGeoCurrency";

type PlanKey = "starter" | "pro" | "max" | "team";

export function Pricing({ dict }: { dict: Dict }) {
  // Solo facturación mensual desde 2026-05-29 — JM removió la opción anual.
  // Moneda geo-detectada desde 2026-08-21 (useGeoCurrency): Colombia ve el
  // precio real en COP (Mercado Pago), el resto del mundo ve el precio real
  // en USD (Stripe) — dos listas de precio fijas, no una conversión FX
  // estimada. Eso sí lo removió JM el 2026-05-29 (un "≈ $X COP" calculado
  // que se desfasaba del FX real cada par de semanas); esto es distinto.
  const [quizOpen, setQuizOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<PlanKey | null>(null);
  const currency = useGeoCurrency();

  function handleQuizCommit(plan: PlanKey) {
    setQuizOpen(false);
    setHighlighted(plan);
    // Smooth scroll to the matching card, then remove highlight after 3s.
    if (typeof window !== "undefined") {
      const el = document.getElementById(`plan-${plan}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setTimeout(() => setHighlighted(null), 3000);
  }

  return (
    <section
      id="pricing"
      className="scroll-mt-20 mx-auto max-w-6xl px-5 md:px-6 py-20 md:py-24"
    >
      <div className="text-center max-w-2xl mx-auto">
        <h2
          className="font-semibold tracking-tight text-[var(--color-fg-strong)] leading-[1.08]"
          style={{ fontSize: "clamp(1.625rem, 4vw, 2.5rem)" }}
        >
          {dict.pricing.title}
        </h2>
        <p className="mt-3 text-[15px] text-[var(--color-fg-muted)]">
          {dict.pricing.subtitle}
        </p>

        {/* Trial reassurance pill */}
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--color-ok)]/30 bg-[var(--color-ok)]/8 px-3.5 py-1.5 text-[12px] text-[var(--color-ok)] font-medium">
          <Sparkles size={12} strokeWidth={2.4} />
          {dict.pricing.trial.eyebrow} · {dict.pricing.trial.explainer}
        </div>
      </div>

      {/* ── Quiz CTA — hero card. Placed OUTSIDE the centered text block so
          it's full-width on mobile and draws the eye. Animated glow + pulse
          make it obvious. ─────────────────────────────────────────────── */}
      <button
        onClick={() => setQuizOpen(true)}
        className="quiz-hero-cta group relative mx-auto mt-8 block w-full max-w-xl rounded-2xl border-2 border-[var(--color-accent)]/50 bg-gradient-to-br from-[var(--color-accent)]/15 via-[var(--color-panel)] to-[var(--color-accent)]/8 px-5 py-4 md:px-6 md:py-5 text-left transition-all hover:scale-[1.02] hover:border-[var(--color-accent)] shadow-[0_10px_40px_-12px_var(--color-accent-glow)] hover:shadow-[0_14px_50px_-10px_var(--color-accent-glow)]"
      >
        {/* Animated ambient glow behind the card */}
        <div className="pointer-events-none absolute -inset-1 rounded-2xl bg-[var(--color-accent)]/20 blur-2xl opacity-40 group-hover:opacity-60 transition-opacity -z-10" />

        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            {/* Pulse ring */}
            <span className="absolute inset-0 rounded-2xl bg-[var(--color-accent)]/40 animate-ping" />
            <div className="relative h-12 w-12 md:h-14 md:w-14 rounded-2xl bg-[var(--color-accent)] text-white flex items-center justify-center shadow-[0_6px_20px_-6px_var(--color-accent-glow)]">
              <Zap size={22} strokeWidth={2.4} fill="currentColor" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] md:text-[10.5px] font-mono uppercase tracking-[0.16em] text-[var(--color-accent)] mb-1">
              <Sparkles size={11} strokeWidth={2.4} />
              {dict.locale === "es" ? "30 segundos" : "30 seconds"}
            </div>
            <div className="text-[16px] md:text-[19px] font-semibold text-[var(--color-fg-strong)] leading-tight">
              {dict.pricing.quiz.cta}
            </div>
            <div className="text-[12px] md:text-[13px] text-[var(--color-fg-muted)] mt-0.5 leading-snug">
              {dict.pricing.quiz.subtitle}
            </div>
          </div>

          <ArrowRight
            size={20}
            className="shrink-0 text-[var(--color-accent)] group-hover:translate-x-1 transition-transform"
            strokeWidth={2.4}
          />
        </div>
      </button>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        <PlanCard
          id="plan-starter"
          name={dict.pricing.plans.starter.name}
          badge={dict.pricing.plans.starter.badge}
          price={dict.pricing.plans.starter.price}
          priceNote={dict.pricing.plans.starter.priceNote}
          tagline={dict.pricing.plans.starter.tagline}
          features={dict.pricing.plans.starter.features}
          cta={dict.pricing.plans.starter.cta}
          checkoutPlan="starter"
          lang={dict.locale}
          loadingLabel={dict.checkout.loading}
          errorTitle={dict.checkout.errorTitle}
          highlighted={highlighted === "starter"}
        />

        <PaidCard
          id="plan-pro"
          plan="pro"
          copy={dict.pricing.plans.pro}
          dict={dict}
          currency={currency}
          highlighted={highlighted === "pro"}
        />

        <PaidCard
          id="plan-max"
          plan="max"
          copy={dict.pricing.plans.max}
          dict={dict}
          currency={currency}
          highlighted={highlighted === "max"}
        />
        <TeamCard copy={dict.pricing.plans.team} locale={dict.locale} highlighted={highlighted === "team"} />
      </div>

      <PlanQuiz
        dict={dict}
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        onCommit={handleQuizCommit}
      />
    </section>
  );
}

function TeamCard({
  copy,
  locale,
  highlighted,
}: {
  copy: Dict["pricing"]["plans"]["team"];
  locale: Dict["locale"];
  highlighted?: boolean;
}) {
  // Team is THE featured plan (JM 2026-12-07): same interactive card as
  // Pro/Max, highlighted, CTA goes straight to the self-serve 7-day trial
  // page (/team) — no card, no automatic charge, no Stripe checkout needed.
  return (
    <article
      id="plan-team"
      className={`relative rounded-2xl p-6 flex flex-col bg-[var(--color-panel)] transition-all ${
        highlighted
          ? "border-2 border-[var(--color-accent)] shadow-[0_0_0_4px_var(--color-accent-glow)]"
          : "border-2 border-[var(--color-accent)] shadow-floating"
      }`}
    >
      {copy.badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)] text-white text-[10px] font-bold uppercase tracking-[0.12em] px-3 py-1">
          {copy.badge}
        </span>
      )}

      <h3 className="text-[15px] font-semibold text-[var(--color-fg-strong)]">
        {copy.name}
      </h3>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
        <span className="text-[34px] font-semibold tracking-tight text-[var(--color-fg-strong)]">
          {copy.price}
        </span>
        <span className="text-[12px] text-[var(--color-fg-muted)] whitespace-nowrap">{copy.priceNote}</span>
      </div>

      {copy.tagline ? (
        <p className="text-[12.5px] text-[var(--color-fg-muted)] mt-1 leading-snug">
          {copy.tagline}
        </p>
      ) : null}

      <ul className="mt-5 space-y-2 flex-1">
        {copy.features.map((feat) => (
          <li
            key={feat}
            className="flex items-start gap-2 text-[12.5px] text-[var(--color-fg)]"
          >
            <Check
              size={13}
              className="text-[var(--color-ok)] mt-0.5 shrink-0"
              strokeWidth={2.8}
            />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <div className="w-full mt-6">
        <a
          href={`/${locale}/team`}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-[13px] font-semibold transition-all bg-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] text-white shadow-[0_8px_24px_-10px_var(--color-accent-glow)] hover:-translate-y-px"
        >
          {copy.cta}
        </a>
      </div>
      <p className="mt-2 text-center text-[10.5px] font-semibold text-[var(--color-fg-dim)]">
        {locale === "es" ? "SIN TARJETA DE CRÉDITO · SIN COBRO AUTOMÁTICO" : "NO CREDIT CARD REQUIRED · NO AUTOMATIC CHARGE"}
      </p>
    </article>
  );
}

function PaidCard({
  id,
  plan,
  copy,
  dict,
  currency,
  featured,
  highlighted,
}: {
  id: string;
  plan: "pro" | "max";
  copy: Dict["pricing"]["plans"]["pro"];
  dict: Dict;
  currency: Currency;
  featured?: boolean;
  highlighted?: boolean;
}) {
  // Geo-detected currency (JM, 2026-08-21): Colombia sees the real Mercado
  // Pago COP price, everyone else sees the real Stripe USD price — two
  // fixed price lists, not a computed FX estimate. This is distinct from
  // the old geoCurrency.ts (killed 2026-05-29), which showed a computed
  // "≈ $X COP" next to the USD price and went stale between rate updates.
  const showCop = currency === "COP" && copy.priceCop;
  const price = showCop ? copy.priceCop! : copy.price;
  const note = showCop ? copy.priceNoteCop ?? copy.priceNote : copy.priceNote;
  const reciprocalNote = showCop
    ? dict.locale === "es"
      ? `También en Stripe: ${copy.price}${copy.priceNote} USD`
      : `Also via Stripe: ${copy.price}${copy.priceNote} USD`
    : null;
  return (
    <article
      id={id}
      className={`relative rounded-2xl p-6 flex flex-col bg-[var(--color-panel)] transition-all ${
        highlighted
          ? "border-2 border-[var(--color-accent)] shadow-[0_0_0_4px_var(--color-accent-glow)]"
          : featured
            ? "border-2 border-[var(--color-accent)] shadow-floating"
            : "border border-[var(--color-border)] lift"
      }`}
    >
      {copy.badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)] text-white text-[10px] font-bold uppercase tracking-[0.12em] px-3 py-1">
          {copy.badge}
        </span>
      )}

      <h3 className="text-[15px] font-semibold text-[var(--color-fg-strong)]">
        {copy.name}
      </h3>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0 min-h-[3rem]">
        <span
          className={`font-semibold tracking-tight text-[var(--color-fg-strong)] ${showCop ? "text-[26px]" : "text-[34px]"}`}
        >
          {price}
        </span>
        <span className="text-[12px] text-[var(--color-fg-muted)] whitespace-nowrap">{note}</span>
      </div>
      {reciprocalNote && (
        <p className="text-[10.5px] text-[var(--color-fg-dim)] -mt-1">{reciprocalNote}</p>
      )}

      {copy.tagline ? (
        <p className="text-[12.5px] text-[var(--color-fg-muted)] mt-1 leading-snug">
          {copy.tagline}
        </p>
      ) : (
        <div className="text-[11.5px] text-[var(--color-fg-dim)] -mt-1">&nbsp;</div>
      )}

      <ul className="mt-5 space-y-2 flex-1">
        {copy.features.map((feat) => (
          <li
            key={feat}
            className="flex items-start gap-2 text-[12.5px] text-[var(--color-fg)]"
          >
            <Check
              size={13}
              className="text-[var(--color-ok)] mt-0.5 shrink-0"
              strokeWidth={2.8}
            />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <CheckoutButton
        plan={plan}
        lang={dict.locale}
        label={copy.cta}
        featured={featured}
        errorTitle={dict.checkout.errorTitle}
        loadingLabel={dict.checkout.loading}
      />
      <p className="mt-2 text-center text-[10.5px] text-[var(--color-fg-dim)]">
        {dict.pricing.trial.eyebrow}
      </p>
    </article>
  );
}

function PlanCard({
  id,
  name,
  badge,
  price,
  priceNote,
  tagline,
  features,
  cta,
  checkoutPlan,
  lang,
  loadingLabel,
  errorTitle,
  highlighted,
}: {
  id: string;
  name: string;
  /** Optional accent badge above the card (e.g. "7 días gratis"). */
  badge?: string;
  price: string;
  priceNote: string;
  tagline?: string;
  features: string[];
  cta: string;
  checkoutPlan: "starter" | "agency";
  lang: "es" | "en";
  loadingLabel: string;
  errorTitle: string;
  highlighted?: boolean;
}) {
  return (
    <article
      id={id}
      className={`relative rounded-2xl p-6 flex flex-col bg-[var(--color-panel)] transition-all ${
        highlighted
          ? "border-2 border-[var(--color-accent)] shadow-[0_0_0_4px_var(--color-accent-glow)]"
          : "lift border border-[var(--color-border)]"
      }`}
    >
      {badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)] text-white text-[10px] font-bold uppercase tracking-[0.12em] px-3 py-1">
          {badge}
        </span>
      )}

      <h3 className="text-[15px] font-semibold text-[var(--color-fg-strong)]">
        {name}
      </h3>
      <div className="mt-3 flex items-baseline gap-1.5 min-h-[3rem]">
        <span className="text-[34px] font-semibold tracking-tight text-[var(--color-fg-strong)]">
          {price}
        </span>
        <span className="text-[12px] text-[var(--color-fg-muted)]">
          {priceNote}
        </span>
      </div>
      {tagline ? (
        <p className="text-[12.5px] text-[var(--color-fg-muted)] mt-1 leading-snug">
          {tagline}
        </p>
      ) : (
        <div className="text-[11.5px] text-[var(--color-fg-dim)] -mt-1">&nbsp;</div>
      )}

      <ul className="mt-5 space-y-2 flex-1">
        {features.map((feat) => (
          <li
            key={feat}
            className="flex items-start gap-2 text-[12.5px] text-[var(--color-fg)]"
          >
            <Check
              size={13}
              className="text-[var(--color-ok)] mt-0.5 shrink-0"
              strokeWidth={2.8}
            />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <CheckoutButton
        plan={checkoutPlan}
        lang={lang}
        label={cta}
        errorTitle={errorTitle}
        loadingLabel={loadingLabel}
      />
    </article>
  );
}
