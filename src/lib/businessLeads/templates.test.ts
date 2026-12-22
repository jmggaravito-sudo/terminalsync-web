import { describe, expect, it } from "vitest";
import { genericMessage, messageLang } from "./templates";

describe("company messages", () => {
  it("picks English for the United States and Spanish when the country is unknown", () => {
    expect(messageLang({ country: "US" })).toBe("en");
    expect(messageLang({ country: null })).toBe("es");
  });

  it("writes the generic message in the chosen language", () => {
    expect(genericMessage("Acme", "en")).toMatch(/^Hi Acme,/);
    expect(genericMessage("Ana", "es")).toMatch(/^Hola Ana,/);
  });
});
