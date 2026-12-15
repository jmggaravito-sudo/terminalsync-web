import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("public/landing-b/index.html", "utf8");
const i18n = readFileSync("public/landing-b/i18n.js", "utf8");
const card = html.match(/<article[^>]+id="plan-team"[\s\S]*?<\/article>/)?.[0] ?? "";

describe("Team on the actual static production landing", () => {
  it("features the highlighted Team card with the free-trial CTA and the Stripe disclosure", () => {
    expect(card).toContain("$59");
    expect(card).toContain("USD / empleado / mes");
    expect(card).toContain("$59 USD por empleado al mes. Pro y Max no cambian. El pago de Team es por Stripe. Toda cuenta nueva inicia automáticamente la prueba Team de 7 días (168 horas), sin tarjeta.");
    expect(card).toContain("Para equipos de 1 a 64 personas");
    expect(card).toContain("Cada integrante conserva sus espacios privados separados");
    expect(card).toContain("Compartir conversaciones revisadas ya está disponible; el pago de Team es por Stripe");
    expect(card).toContain("Checkout de Stripe disponible hoy: $59 USD por empleado al mes");
    expect(card).toContain("Disponible para conectar equipos y gestionar invitaciones.");
    expect(card).not.toContain("toda cuenta nueva iniciará automáticamente una prueba Team");
    expect(card).not.toContain("no habrá cobro automático");
    expect(card).not.toContain("Próximamente: espacios compartidos para colaborar en equipo");
    expect(card).toContain("Stripe");
    expect(card).toContain("Pro y Max no cambian");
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
    expect(i18n).toContain("Team billing is through Stripe. Every new account automatically starts a 7-day (168-hour) Team trial, with no card.");
    expect(i18n).toContain("Reviewed conversations are available to share; Team billing is through Stripe.");
    expect(i18n).toContain("Available for connecting teams and managing invitations.");
    expect(i18n).toContain("For teams of 1–64 people");
  });
  it("keeps the existing Pro and Max prices and download actions", () => {
    expect(html).toContain('$34<i> / mes</i>');
    expect(html).toContain('$54<i> / mes</i>');
    expect(html).toContain('data-cta="pricing-b-starter"');
    expect(html).toContain('data-cta="pricing-b-pro"');
  });
});
