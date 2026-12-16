import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("public/landing-b/index.html", "utf8");
const i18n = readFileSync("public/landing-b/i18n.js", "utf8");
const card = html.match(/<article[^>]+id="plan-team"[\s\S]*?<\/article>/)?.[0] ?? "";

describe("Team on the actual static production landing", () => {
  it("features the highlighted Team card with the free-trial CTA and a single Stripe disclosure", () => {
    expect(card).toContain("$59");
    expect(card).toContain("USD / persona / mes");
    expect(card).toContain("Pruébalo 7 días gratis, sin tarjeta. Pro y Max no cambian.");
    expect(card).toContain("Para equipos de 1 a 64 personas");
    expect(card).toContain("cada uno conserva lo suyo privado");
    // JM 2026-12-16: Stripe se menciona una sola vez, en lenguaje simple; sin "168 horas".
    expect(card.match(/Stripe/g)).toHaveLength(1);
    expect(card).toContain("El pago se hace con tarjeta a través de Stripe");
    expect(card).not.toContain("168");
    expect(card).not.toContain("Mercado");
    // JM 2026-12-15: Team es la tarjeta destacada y lleva CTA de prueba como los demás.
    expect(card).toContain('class="price team hl"');
    expect(card).toContain('<span class="ribbon">7 días gratis</span>');
    expect(card).toContain('<a class="btn btn-primary" href="/api/download" data-cta="pricing-b-team">Probar 7 días gratis</a>');
    expect(card).toContain("SIN TARJETA DE CRÉDITO · SIN COBRO AUTOMÁTICO");
    expect(i18n).toContain('"SIN TARJETA DE CRÉDITO · SIN COBRO AUTOMÁTICO": "NO CREDIT CARD REQUIRED · NO AUTOMATIC CHARGE"');
    expect(html).toContain("grid-column:1/-1");
  });
  it("translates every new Spanish text node using the existing English dictionary", () => {
    for (const node of card.matchAll(/>([^<>]+)</g)) {
      const text = node[1].trim();
      if (!text || text === "Team" || text === "$59") continue;
      expect(i18n).toContain(JSON.stringify(text) + ": ");
    }
    expect(i18n).toContain("Payment is by card through Stripe");
    expect(i18n).toContain("For teams of 1–64 people");
  });
  it("keeps the existing Pro and Max prices and download actions", () => {
    expect(html).toContain('$34<i> / mes</i>');
    expect(html).toContain('$54<i> / mes</i>');
    expect(html).toContain('data-cta="pricing-b-starter"');
    expect(html).toContain('data-cta="pricing-b-pro"');
  });
});
