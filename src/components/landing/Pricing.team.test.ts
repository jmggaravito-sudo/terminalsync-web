import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getDict } from "@/content";
import { Pricing } from "./Pricing";

describe("Team card on the public pricing surface", () => {
  it.each(["en", "es"] as const)("features the Team 7-day free trial as the highlighted plan and links to the self-serve trial page in %s", (locale) => {
    const html = renderToStaticMarkup(createElement(Pricing, { dict: getDict(locale) }));
    const card = html.match(/<article id="plan-team"[\s\S]*?<\/article>/)?.[0];

    expect(card).toBeTruthy();
    expect(card).toContain("$59");
    expect(card).toContain(locale === "en" ? "USD/employee/mo" : "USD/empleado/mes");
    // Featured: accent border + floating shadow, like the old Pro featured card.
    expect(card).toContain("shadow-floating");
    // Trial-ready badge and CTA, same interactive surface as the paid cards.
    expect(card).toContain(locale === "en" ? "7 days free" : "7 días gratis");
    expect(card).toContain(locale === "en" ? "Try Team free · 7 days" : "Probar Team gratis · 7 días");
    // CTA links to the self-serve trial page (no card, no Stripe checkout).
    expect(card).toContain(`href="/${locale}/team"`);
    expect(card).toContain(locale === "en" ? "NO CREDIT CARD REQUIRED" : "SIN TARJETA DE CRÉDITO");
    expect(card).toContain(locale === "en" ? "no automatic charge" : "no habrá cobro automático");
    expect(card).toContain(locale === "en" ? "7-day (168-hour)" : "7 días (168 horas)");
    expect(card).toContain(locale === "en" ? "requires approval before sending" : "requiere aprobación antes de enviarlos");
    expect(card).toContain(locale === "en" ? "For teams of 1–64 people" : "Para equipos de 1 a 64 personas");
    // Truthful pricing surface: no Mercado Pago, no "coming soon" anymore.
    expect(card).not.toContain("Mercado");
    expect(card).not.toContain(locale === "en" ? "Coming soon" : "Próximamente");
  });

  it.each(["en", "es"] as const)("no longer features Pro over Team in %s", (locale) => {
    const html = renderToStaticMarkup(createElement(Pricing, { dict: getDict(locale) }));
    const proCard = html.match(/<article id="plan-pro"[\s\S]*?<\/article>/)?.[0];
    expect(proCard).toBeTruthy();
    expect(proCard).not.toContain("shadow-floating");
  });
});
