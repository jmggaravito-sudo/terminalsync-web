/**
 * PostHog (proyecto EU) para el sitio público — tras consentimiento de
 * "Analítica y errores" (src/lib/consent.ts), igual que Sentry del navegador.
 *
 * Sin NEXT_PUBLIC_POSTHOG_KEY esto no se carga: el sitio funciona igual.
 *
 * Diferencia con la app de escritorio: acá el valor está en VER qué hacen
 * los visitantes, así que autocapture y pageviews van activados (con
 * consentimiento). La grabación de sesiones queda apagada — decisión
 * conservadora alineada con Sentry sin Session Replay hasta que el abogado
 * valide la categoría.
 */
import posthog from "posthog-js";

export function initPostHog(publicKey: string): void {
  if (posthog.__loaded) return;

  posthog.init(publicKey, {
    // Marca blanca: todo el tráfico sale por el proxy propio; el visitante
    // (o su empresa) nunca ve *.posthog.com en el tráfico.
    api_host:
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://telemetry.terminalsync.ai",
    // "history_change" captura los cambios de ruta de Next App Router sin
    // componente extra.
    capture_pageview: "history_change",
    autocapture: true,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    ip: false,
    persistence: "localStorage",
    persistence_name: "terminalsync_web_telemetry",
  });

  // Etiquetar la superficie para no mezclar tráfico web con la app de
  // escritorio dentro del mismo proyecto.
  posthog.register({ surface: "landing" });
}

/**
 * Espejo de eventos de negocio (CtaTracker: cta_click, scroll_75) hacia
 * PostHog, para que los embudos existan también acá y no solo en Vercel
 * Analytics. No-op seguro si el SDK no cargó (sin consentimiento o sin key):
 * CtaTracker ya vuelve a comprobar el consentimiento antes de llamar.
 */
export function trackWebEvent(name: string, props: Record<string, string>): void {
  if (!posthog.__loaded) return;
  posthog.capture(name, props);
}
