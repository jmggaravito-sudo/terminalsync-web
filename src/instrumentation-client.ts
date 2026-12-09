// Sentry del navegador y PostHog (web), SOLO con consentimiento de analítica.
//
// Antes Sentry se inicializaba al cargar cada página, con Session Replay sin
// enmascarar. Ahora:
//  - no se importa ni se inicializa ningún SDK hasta que hay consentimiento de
//    "Analítica y errores" (src/lib/consent.ts), ni en la primera visita ni
//    mientras la decisión sea "rechazar";
//  - Sentry se inicializa sin Session Replay (decisión conservadora hasta que
//    el abogado valide la categoría; ver docs/handoffs/espana/11, tarea W2);
//  - PostHog (analítica del landing) se inicializa bajo la MISMA categoría y
//    evento de consentimiento; grabación de sesiones apagada, mismo criterio.
// Si falta NEXT_PUBLIC_SENTRY_DSN o NEXT_PUBLIC_POSTHOG_KEY, cada SDK hace
// no-op como antes.

import {
  CONSENT_EVENT,
  analyticsAllowed,
  browserStorage,
  effectiveConsent,
  type ConsentCategories,
} from "@/lib/consent";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
let sentryStarted = false;
let posthogStarted = false;

async function startSentry() {
  if (sentryStarted || !dsn) return;
  sentryStarted = true;
  const Sentry = await import("@sentry/nextjs");
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    // 10% of transactions traced in prod; 100% locally.
    tracesSampleRate: process.env.VERCEL_ENV === "production" ? 0.1 : 1.0,
    // Sin Session Replay: no se graba texto ni medios de la pantalla.
    replaysOnErrorSampleRate: 0,
    replaysSessionSampleRate: 0,
    sendDefaultPii: false,
  });
}

async function startPosthog() {
  if (posthogStarted || !posthogKey) return;
  posthogStarted = true;
  const { initPostHog } = await import("@/lib/posthog");
  initPostHog(posthogKey);
}

if (typeof window !== "undefined" && (dsn || posthogKey)) {
  const startAnalytics = () => {
    void startSentry();
    void startPosthog();
  };

  if (analyticsAllowed(effectiveConsent(browserStorage()))) {
    startAnalytics();
  } else {
    window.addEventListener(CONSENT_EVENT, (ev) => {
      if (analyticsAllowed((ev as CustomEvent<ConsentCategories>).detail)) startAnalytics();
    });
  }
}
