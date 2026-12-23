import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BusinessLead } from "@/lib/businessLeads/types";
import type { ProspectContact } from "./contacts";
import { crmConfig, crmHealth, crmLeadFields, crmNoteHtml, pendingCrmProspects, syncProspectToCrm } from "./crm";

const company = { id: "7", name: "Ana <b>", email: null, phone_e164: null, website_url: null, google_maps_url: "https://facebook.com/p/1", source_keyword: "crm", notes: '[treg 2026-12-20] "Which app?" ES: Hola' } as BusinessLead;
const contact = (direction: string, happened_at: string, message = "hi") => ({ prospect_type: "empresas", prospect_id: "7", direction, channel: "facebook_dm", message, happened_at });

/** Just enough of the Supabase client for these queries. */
function fakeDb(tables: Record<string, Record<string, unknown>[]>) {
  const from = (table: string) => {
    let rows = tables[table] ?? [];
    const q = {
      select: () => q, limit: () => q,
      match: (m: Record<string, unknown>) => { rows = rows.filter((r) => Object.entries(m).every(([k, v]) => r[k] === v)); return q; },
      eq: (k: string, v: unknown) => { rows = rows.filter((r) => String(r[k]) === String(v)); return q; },
      order: () => { rows = [...rows].sort((a, b) => String(a.happened_at).localeCompare(String(b.happened_at))); return q; },
      maybeSingle: async () => ({ data: rows[0] ? { ...rows[0] } : null, error: null }),
      upsert: async (row: Record<string, unknown>) => {
        const all = (tables[table] ??= []);
        const found = all.find((r) => r.prospect_id === row.prospect_id && r.prospect_type === row.prospect_type);
        if (found) Object.assign(found, row);
        else all.push(row);
        return { error: null };
      },
      then: (done: (v: unknown) => unknown) => Promise.resolve({ data: rows, error: null }).then(done),
    };
    return q;
  };
  return { from } as unknown as SupabaseClient;
}

const fetchMock = vi.fn();
const calls = () => fetchMock.mock.calls.map(([url, init]) => `${init.method} ${decodeURIComponent(new URL(url).pathname)}`);

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("FRAPPE_TS_SITE_URL", "https://crm.example.com/");
  vi.stubEnv("FRAPPE_TS_API_KEY", "k");
  vi.stubEnv("FRAPPE_TS_API_SECRET", "s");
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (url: string, init: { method: string }) =>
    Response.json({ data: init.method === "GET" ? [] : { name: url.includes("Note") ? "NOTE-1" : "LEAD-1" } }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("prospects to the CRM", () => {
  it("does nothing until the CRM is configured", async () => {
    vi.stubEnv("FRAPPE_TS_API_SECRET", "");
    expect(crmConfig()).toBeNull();
    expect(await syncProspectToCrm(fakeDb({}), "empresas", "7")).toBe("not_configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("leaves out whoever has not replied", async () => {
    const db = fakeDb({ prospect_contacts: [contact("enviado", "2026-12-20T10:00:00Z")], business_leads: [company] });
    expect(await syncProspectToCrm(db, "empresas", "7")).toBe("not_needed");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("creates the lead once, then updates the same note", async () => {
    const tables: Record<string, Record<string, unknown>[]> = { prospect_contacts: [contact("respuesta", "2026-12-21T10:00:00Z")], business_leads: [company] };
    const db = fakeDb(tables);
    expect(await syncProspectToCrm(db, "empresas", "7")).toBe("synced");
    expect(calls().filter((c) => c.startsWith("POST"))).toEqual(["POST /api/resource/CRM Lead", "POST /api/resource/FCRM Note"]);
    expect(tables.prospect_crm_links[0]).toMatchObject({ crm_lead: "LEAD-1", crm_note: "NOTE-1" });

    fetchMock.mockClear();
    expect(await syncProspectToCrm(db, "empresas", "7")).toBe("synced");
    expect(fetchMock).not.toHaveBeenCalled();

    tables.prospect_contacts.push(contact("enviado", "2026-12-21T11:00:00Z"));
    expect(await syncProspectToCrm(db, "empresas", "7")).toBe("synced");
    expect(calls()).toEqual(["PUT /api/resource/FCRM Note/NOTE-1"]);
  });

  it("stays pending when the CRM is down and does not duplicate the lead on retry", async () => {
    const tables: Record<string, Record<string, unknown>[]> = { prospect_contacts: [contact("respuesta", "2026-12-21T10:00:00Z")], business_leads: [company] };
    const db = fakeDb(tables);
    fetchMock.mockRejectedValueOnce(new Error("fetch failed"));
    expect(await syncProspectToCrm(db, "empresas", "7")).toBe("pending");
    expect(await pendingCrmProspects(db, 10)).toEqual([{ tab: "empresas", id: "7" }]);

    // The lead was created before, but its answer got lost.
    fetchMock.mockImplementation(async (url: string, init: { method: string }) =>
      Response.json({ data: init.method === "GET" ? (url.includes("Lead") && !url.includes("Note") ? [{ name: "LEAD-9" }] : []) : { name: "NOTE-1" } }));
    fetchMock.mockClear();
    expect(await syncProspectToCrm(db, "empresas", "7")).toBe("synced");
    expect(calls()).not.toContain("POST /api/resource/CRM Lead");
    expect(tables.prospect_crm_links[0].crm_lead).toBe("LEAD-9");
    expect(await pendingCrmProspects(db, 10)).toEqual([]);
  });

  it("says connected only when the CRM answers", async () => {
    const db = fakeDb({
      prospect_contacts: [contact("respuesta", "2026-12-21T10:00:00Z")],
      prospect_crm_links: [{ prospect_type: "creadores", prospect_id: "1", crm_lead: "LEAD-1", synced_until: "2026-12-21T10:00:00Z" }],
    });
    const counts = { url: "https://crm.example.com/crm", synced: 1, waiting: 1 };
    expect(await crmHealth(db)).toEqual({ state: "connected", ...counts });
    expect(calls()).toEqual(["GET /api/resource/CRM Lead"]);
    fetchMock.mockResolvedValueOnce(new Response("", { status: 401 }));
    expect(await crmHealth(db)).toEqual({ state: "down", ...counts });
    vi.stubEnv("FRAPPE_TS_API_KEY", "");
    expect(await crmHealth(db)).toEqual({ state: "off", ...counts, url: null });
  });

  it("drops values Frappe would reject and escapes the messages", () => {
    const long = { ...company, google_maps_url: `https://facebook.com/${"x".repeat(200)}` };
    expect(crmLeadFields("empresas", long)).toEqual({ first_name: "Ana <b>", status: "Contactado" });
    const html = crmNoteHtml("empresas", company, [contact("respuesta", "2026-12-21T10:00:00Z", "<script>x</script>") as unknown as ProspectContact]);
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("Which app?");
    expect(html).not.toContain("Hola");
  });
});
