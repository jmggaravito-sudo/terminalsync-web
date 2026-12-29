import { describe, expect, it } from "vitest";
import type { BusinessLead } from "@/lib/businessLeads/types";
import type { Lead } from "@/lib/outreach/types";
import { buildDraftPrompt, withInvite } from "@/lib/prospects/drafts";
import { affiliateStage, inviteUrl, isInvite } from "./invite";

const id = "0b7e6a52-3c1d-4f8e-9a10-5d2c7b8e9f01";
const lead = { id, name: "Héctor", language: "es", platform: "YouTube" } as Lead;
const replied = [{ direction: "respuesta" as const, message: "Me interesa" }, { direction: "enviado" as const, message: "Hola" }];

describe("the affiliate program in suggested messages", () => {
  it("is one casual line in a private first message, without figures or links", () => {
    const prompt = buildDraftPrompt("creadores", lead, "instagram", []);
    expect(prompt).toContain("there is an affiliate program if they like TS. No percentages yet.");
    expect(prompt).not.toContain("[LINK]");
  });

  it("carries the site in private and no link at all in public", () => {
    const company = { id: 1, name: "Ana" } as unknown as BusinessLead;
    for (const prompt of [buildDraftPrompt("creadores", lead, "instagram", []), buildDraftPrompt("empresas", company, "facebook_dm", [])]) {
      expect(prompt).toContain("End with the site, written exactly like this: terminalsync.ai");
      expect(prompt).toContain("lists or links, except terminalsync.ai.");
    }
    for (const prompt of [buildDraftPrompt("creadores", lead, "youtube_comentario", []), buildDraftPrompt("empresas", company, "facebook_comentario", [])]) {
      expect(prompt).not.toContain("terminalsync.ai");
      expect(prompt).toContain("lists or links.");
    }
  });

  it("comes with the terms and the invitation once they reply in private", () => {
    const prompt = buildDraftPrompt("creadores", lead, "instagram", replied);
    expect(prompt).toContain("30% of every payment");
    expect(prompt).toContain("lists or links, except terminalsync.ai and [LINK].");
  });

  it("never goes in a public comment or to a company", () => {
    for (const history of [[], replied]) {
      const comment = buildDraftPrompt("creadores", lead, "youtube_comentario", history);
      expect(comment).toContain("do not mention commissions");
      expect(comment).not.toMatch(/\[LINK\]|30% of|as an affiliate/);
      expect(buildDraftPrompt("empresas", { id: 1, name: "Ana" } as unknown as BusinessLead, "facebook_dm", history)).not.toMatch(/affiliate|\[LINK\]/i);
    }
  });

  it("gets the creator's own link in their language", () => {
    expect(withInvite("Entra acá: [LINK]", "creadores", lead)).toBe(`Entra acá: https://terminalsync.ai/es/affiliate?inv=${id}`);
    expect(inviteUrl(id, "en-US")).toContain("/en/affiliate");
    expect(withInvite("Hola", "empresas", lead)).toBe("Hola");
    expect(() => withInvite("[LINK]", "empresas", lead)).toThrow();
  });
});

it("follows the creator from invited to sales", () => {
  const sent = [{ direction: "enviado", message: `Acá: ${inviteUrl(id, "es")}` }];
  expect(affiliateStage(id, [], null)).toBe("sin_invitar");
  expect(affiliateStage(id, [{ direction: "enviado", message: "Hola" }], null)).toBe("sin_invitar");
  expect(affiliateStage(id, sent, null)).toBe("invitado");
  expect(affiliateStage(id, sent, { prospect_id: id, payments: 0, earned: 0 })).toBe("registrado");
  expect(affiliateStage(id, [], { prospect_id: id, payments: 2, earned: 20.4 })).toBe("ventas");
});

it("only accepts a prospect id as an invitation", () => {
  expect(isInvite(id)).toBe(true);
  expect(isInvite("1")).toBe(false);
  expect(isInvite(null)).toBe(false);
});
