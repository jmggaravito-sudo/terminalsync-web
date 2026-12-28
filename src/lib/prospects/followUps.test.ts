import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { BusinessLead } from "@/lib/businessLeads/types";
import type { Lead } from "@/lib/outreach/types";
import type { Channel, Direction } from "./contacts";
import { buildDraftPrompt } from "./drafts";
import { followUpDue, followUpIds, followUpStatuses, messageDue } from "./followUps";

const now = Date.parse("2026-12-28T20:00:00Z");
const said = (direction: Direction, daysAgo: number, channel: Channel = "facebook_dm") => ({ direction, channel, message: "Hola", happened_at: new Date(now - daysAgo * 86400_000).toISOString() });

describe("follow-ups", () => {
  it("are due after 4 days in private, twice at most", () => {
    expect(followUpDue("contactado", [said("enviado", 3.9)], now)).toBeNull();
    expect(followUpDue("contactado", [said("enviado", 4)], now)).toBe(1);
    expect(followUpDue("enviado", [said("enviado", 4), said("enviado", 9)], now)).toBe(2);
    expect(followUpDue("enviado", [said("enviado", 30), said("enviado", 35), said("enviado", 40)], now)).toBeNull();
  });

  it("start counting again when they reply", () => {
    expect(followUpDue("respondio", [said("respuesta", 10)], now)).toBeNull();
    expect(followUpDue("respondio", [said("enviado", 5), said("respuesta", 6), said("enviado", 10), said("enviado", 20)], now)).toBe(1);
  });

  it("skip public comments, bookings, customers and discarded people", () => {
    expect(followUpDue("enviado", [said("enviado", 9, "youtube_comentario")], now)).toBeNull();
    for (const status of ["agendado", "cliente", "descartado", "espera_windows"]) expect(followUpDue(status, [said("enviado", 9)], now)).toBeNull();
  });

  it("ask each table only for statuses it has", () => {
    expect(followUpStatuses("creadores")).toEqual(["enviado", "respondio"]);
    expect(followUpStatuses("empresas")).toEqual(["contactado", "respondio"]);
  });

  it("do not change when first messages and answers are due", () => {
    expect(messageDue("nuevo", [], now)).toBe(true);
    expect(messageDue("respondio", [said("respuesta", 0)], now)).toBe(true);
    expect(messageDue("contactado", [said("enviado", 1)], now)).toBe(false);
  });

  it("read every page of contacts and leave out new affiliates", async () => {
    const rows = [
      ...Array.from({ length: 1000 }, (_, i) => ({ prospect_id: `x${i}`, ...said("enviado", 1) })),
      { prospect_id: "ana", ...said("enviado", 6) },
      { prospect_id: "luis", ...said("enviado", 6) },
    ];
    const db = {
      from: (table: string) => {
        const q = { select: () => q, eq: () => q, order: () => q, range: async (a: number, b: number) => ({ data: rows.slice(a, b + 1), error: null }), in: async () => ({ data: [{ invited_prospect_id: "luis" }], error: null }) };
        expect(["prospect_contacts", "affiliate_accounts"]).toContain(table);
        return q;
      },
    } as unknown as SupabaseClient;
    expect(await followUpIds(db, "creadores", now)).toEqual(["ana"]);
    expect(await followUpIds(db, "empresas", now)).toEqual(["ana", "luis"]);
  });
});

describe("the follow-up message", () => {
  const company = { id: 7, name: "Ana" } as unknown as BusinessLead;
  const creator = { id: "c1", name: "Héctor", language: "es" } as Lead;

  it("is a short nudge that continues the conversation", () => {
    const prompt = buildDraftPrompt("empresas", company, "facebook_dm", [said("enviado", 5)], "personal", 1);
    expect(prompt).toContain("they have not answered for several days");
    expect(prompt).toContain("15 to 40 words");
    expect(prompt).not.toMatch(/They wrote last|Always say he is the founder|35 to 65|last message he will send|affiliate/);
    expect(buildDraftPrompt("empresas", company, "facebook_dm", [said("enviado", 5)], "personal", 2)).toContain("last message he will send");
  });

  it("carries the invitation only if the creator had answered", () => {
    expect(buildDraftPrompt("creadores", creator, "instagram", [said("enviado", 5)], "personal", 1)).not.toContain("[LINK]");
    expect(buildDraftPrompt("creadores", creator, "instagram", [said("enviado", 5), said("respuesta", 6)], "personal", 1)).toContain("[LINK]");
  });
});
