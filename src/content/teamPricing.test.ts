import { describe, expect, it } from "vitest";
import { getDict } from "@/content";

describe("Team pricing disclosure", () => {
  it.each(["en", "es"] as const)("keeps Team distinct and honest in %s", (locale) => {
    const team = getDict(locale).pricing.plans.team;
    const copy = [team.name, team.tagline, ...team.features, team.cta].join(" ").toLowerCase();

    expect(team.price).toBe("$59");
    expect(team.priceNote).toContain("USD");
    expect(copy).toContain(locale === "en" ? "7-day (168-hour)" : "7 días (168 horas)");
    // The welcome trial is live today (trial_on_signup): accounts auto-start it.
    expect(copy).toContain(locale === "en" ? "automatically starts" : "inicia automáticamente");
    expect(copy).toContain(locale === "en" ? "no card" : "sin tarjeta");
    // Paid Team checkout does not exist yet; billing will be Stripe-only.
    expect(copy).toContain("stripe");
    expect(copy).toContain(locale === "en" ? "1–64" : "1 a 64");
    expect(copy).not.toContain("mercado");
    expect(copy).toContain(locale === "en" ? "no automatic charge" : "no habrá cobro automático");
    expect(copy).toContain(locale === "en" ? "requires approval" : "requiere aprobación");
    expect(copy).toContain(locale === "en" ? "pro and max stay unchanged" : "pro y max no cambian");
  });
});
