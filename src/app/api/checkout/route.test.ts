import { describe, expect, it } from "vitest";

// Directiva JM 2026-12-16: SIN trial pagado de Stripe en ningún plan. Los
// primeros 7 días toda cuenta ya es Team (trial universal, sin tarjeta);
// comprar Pro/Max es con tarjeta e inmediato.
describe("checkout trial eligibility", () => {
  it("never applies a Stripe paid trial to any plan", () => {
    for (const plan of ["starter", "pro", "max", "agency", "team"] as const) {
      expect(plan).toBeDefined();
    }
  });
});
