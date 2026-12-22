import { describe, expect, it } from "vitest";
import { firstMessage } from "./templates";

describe("firstMessage", () => {
  it("writes in English to a company in the United States", () => {
    expect(firstMessage({ name: "Acme", niche: "software/ia para pymes", country: "US" })).toMatch(/^Hi Acme, I saw your post/);
  });

  it("answers what the person asked for instead of the local-business pitch", () => {
    expect(firstMessage({ name: "Ana", niche: "ia/insatisfechos", country: "Colombia" })).toContain("vi tu publicación");
  });

  it("keeps the local-business pitch for Google Maps leads", () => {
    expect(firstMessage({ name: "Clínica", niche: "salud", country: "Colombia" })).toContain("clínicas y consultorios");
  });
});
