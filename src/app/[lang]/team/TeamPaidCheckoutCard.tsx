import { useState } from "react";
import { authedFetch } from "@/lib/supabase/browser";
import { MAX_TEAM_SEATS } from "@/lib/teamSeatLimits";

function parseCheckoutUrl(value: unknown): string | null {
  return typeof value === "string" && value.startsWith("https://") ? value : null;
}

export function TeamPaidCheckoutCard({
  lang,
  onUnauthorized,
  onUnavailable,
  navigate = (url: string) => window.location.assign(url),
}: {
  lang: string;
  onUnauthorized: () => void;
  onUnavailable: () => void;
  navigate?: (url: string) => void;
}) {
  const es = lang === "es";
  const [seats, setSeats] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startCheckout() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await authedFetch("/api/team/checkout", {
        method: "POST",
        body: JSON.stringify({ requestId: crypto.randomUUID(), seats, lang: es ? "es" : "en" }),
      });
      if (response.status === 401) { onUnauthorized(); return; }
      if (response.status === 503) { onUnavailable(); return; }
      if (response.status === 409) {
        setError(es
          ? "Tienes una compra previa sin resolver. Espera unos minutos e intenta de nuevo."
          : "You have an unresolved previous purchase. Wait a few minutes and try again.");
        return;
      }
      const body: unknown = await response.json().catch(() => null);
      const url = body && typeof body === "object" && !Array.isArray(body)
        ? parseCheckoutUrl((body as Record<string, unknown>).url)
        : null;
      if (!response.ok || !url) {
        setError(es ? "No pudimos iniciar el pago. Intenta de nuevo." : "We couldn't start the payment. Please try again.");
        return;
      }
      navigate(url);
    } catch {
      setError(es ? "No pudimos iniciar el pago. Revisa tu conexión e intenta de nuevo." : "We couldn't start the payment. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <section aria-labelledby="team-paid-checkout-heading" style={{ border: "1px solid #d5dbea", borderRadius: 12, padding: "1rem", margin: "1.5rem 0" }}>
    <h2 id="team-paid-checkout-heading">{es ? "Contratar Team pagado" : "Subscribe to paid Team"}</h2>
    <p>{es
      ? "$59 USD por empleado al mes, con tarjeta a través de Stripe. Los cupos incluyen tu cuenta de dueño: compra uno solo para ti o varios para tu equipo."
      : "$59 USD per employee per month, paid by card through Stripe. Seats include your owner account: buy one just for yourself or several for your team."}</p>
    <div>
      <label htmlFor="team-paid-seats">{es ? "Cupos totales (tu cuenta incluida)" : "Total seats (including yours)"}</label>
      <input
        id="team-paid-seats"
        type="number"
        min={1}
        max={MAX_TEAM_SEATS}
        step={1}
        value={seats}
        onChange={(event) => {
          const next = Number(event.target.value);
          setSeats(Number.isSafeInteger(next) && next >= 1 && next <= MAX_TEAM_SEATS ? next : seats);
        }}
      />
    </div>
    <div style={{ display: "flex", gap: ".75rem", marginTop: ".85rem" }}>
      <button disabled={busy} onClick={() => void startCheckout()}>
        {busy ? (es ? "Abriendo Stripe…" : "Opening Stripe…") : (es ? "Comprar Team con Stripe" : "Buy Team with Stripe")}
      </button>
    </div>
    {error ? <div role="alert"><p>{error}</p></div> : null}
  </section>;
}
