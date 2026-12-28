import { describe, expect, it } from "vitest";
import type { BusinessLead } from "@/lib/businessLeads/types";
import { buildDraftPrompt, draftRequest, needsMessage, readDraft } from "./drafts";

const lead = { name: "Ana", country: "US", source_keyword: "crm", notes: '[treg 2026-12-16] "Which app?" ES: Hola EN: Hi' } as BusinessLead;

describe("suggested messages", () => {
  it("are due for new prospects and for those who wrote back", () => {
    expect(needsMessage("nuevo", [])).toBe(true);
    expect(needsMessage("contactado", [{ direction: "enviado" }])).toBe(false);
    expect(needsMessage("respondio", [{ direction: "respuesta" }])).toBe(true);
    expect(needsMessage("espera_windows", [])).toBe(false);
    expect(needsMessage("descartado", [{ direction: "respuesta" }])).toBe(false);
  });

  it("start from what the person said, without the old drafts", () => {
    const prompt = buildDraftPrompt("empresas", lead, "facebook_comentario", []);
    expect(prompt).toContain("Which app?");
    expect(prompt).not.toContain("ES: Hola");
    expect(prompt).toContain("This is the first message.");
  });

  it("answer the last reply when there is a conversation", () => {
    const prompt = buildDraftPrompt("empresas", lead, "facebook_dm", [
      { direction: "respuesta", message: "How much?" },
      { direction: "enviado", message: "Hi Ana" },
    ]);
    expect(prompt.indexOf("Hi Ana")).toBeLessThan(prompt.indexOf("How much?"));
    expect(prompt).toContain("They wrote last.");
  });

  it("are short and public in a comment, and always say who writes", () => {
    const comment = buildDraftPrompt("empresas", lead, "facebook_comentario", []);
    expect(comment).toContain("20 to 40 words");
    expect(comment).toContain("Always say he is the founder");
    expect(buildDraftPrompt("empresas", lead, "facebook_dm", [])).toContain("35 to 65 words");
    const company = buildDraftPrompt("empresas", lead, "facebook_dm", [], "empresa");
    expect(company).toContain("comes from TerminalSync");
    expect(company).not.toContain("Always say he is the founder");
  });

  it("ask GLM to think little, in the way each version accepts", () => {
    expect(draftRequest("glm-5.3-flash", 3000, "x")).toMatchObject({ thinking: { type: "enabled" }, reasoning_effort: "low", max_tokens: 3000 });
    expect(draftRequest("glm-4.6", 3000, "x")).toMatchObject({ thinking: { type: "disabled" } });
    expect(draftRequest("glm-4.6", 3000, "x")).not.toHaveProperty("reasoning_effort");
  });

  it("need a message or a reason not to write", () => {
    expect(readDraft({ message: " Hi ", warning: null })).toEqual({ message: "Hi", warning: null });
    expect(readDraft({ message: "", warning: "Necesita Windows." })).toEqual({ message: "", warning: "Necesita Windows." });
    expect(() => readDraft({})).toThrow();
  });
});
