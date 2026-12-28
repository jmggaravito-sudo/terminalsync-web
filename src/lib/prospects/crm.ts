import type { SupabaseClient } from "@supabase/supabase-js";
import type { BusinessLead } from "@/lib/businessLeads/types";
import type { Lead } from "@/lib/outreach/types";
import { CHANNELS, type ProspectContact } from "./contacts";
import { PROSPECT_SOURCES, type ProspectTab } from "./query";
import { parseTregNote } from "./tregNote";

/** One direction only: a prospect who replies goes to the TerminalSync CRM
 *  (Frappe) with the conversation. Nothing comes back, and the CRM being down
 *  never stops the board: the link stays pending and the hourly job retries. */

const NOTE_TITLE = "Historial de Prospectos";
/** Frappe `Data` fields hold 140 characters. */
const DATA_MAX = 140;

export interface CrmLink {
  prospect_type: ProspectTab;
  prospect_id: string;
  crm_lead: string | null;
  crm_note: string | null;
  synced_until: string | null;
  last_error: string | null;
}

interface Crm {
  site: string;
  auth: string;
}

export function crmConfig(): Crm | null {
  const site = process.env.FRAPPE_TS_SITE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.FRAPPE_TS_API_KEY?.trim();
  const secret = process.env.FRAPPE_TS_API_SECRET?.trim();
  return site?.startsWith("https://") && key && secret ? { site, auth: `token ${key}:${secret}` } : null;
}

export const crmLeadUrl = (site: string, lead: string) => `${site}/crm/leads/${encodeURIComponent(lead)}`;

async function call<T>(crm: Crm, method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${crm.site}/api/resource/${path}`, {
    method,
    headers: { Authorization: crm.auth, "Content-Type": "application/json", Accept: "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  // Frappe error bodies can repeat the person's data: keep only the status.
  if (!res.ok) throw new Error(`CRM ${method} ${path.split(/[/?]/)[0]}: HTTP ${res.status}`);
  return ((await res.json()) as { data: T }).data;
}

async function findOne(crm: Crm, doctype: string, filters: [string, string, string][]): Promise<string | null> {
  const params = new URLSearchParams({ filters: JSON.stringify(filters), fields: '["name"]', limit_page_length: "1" });
  const rows = await call<{ name: string }[]>(crm, "GET", `${encodeURIComponent(doctype)}?${params}`);
  return rows[0]?.name ?? null;
}

const fits = (value: string | null | undefined) => (value && value.trim().length <= DATA_MAX ? value.trim() : undefined);

/** Where we found the person: the post for companies, the profile for creators. */
function originUrl(tab: ProspectTab, prospect: Lead | BusinessLead): string | null {
  if (tab === "empresas") return (prospect as BusinessLead).google_maps_url;
  const lead = prospect as Lead;
  return lead.source_url ?? lead.profile_url;
}

export function crmLeadFields(tab: ProspectTab, prospect: Lead | BusinessLead): Record<string, string> {
  const company = tab === "empresas" ? (prospect as BusinessLead) : null;
  const name = prospect.name?.trim() || (company ? "" : (prospect as Lead).handle?.trim()) || "Sin nombre";
  const fields = {
    first_name: name.slice(0, DATA_MAX),
    email: fits(prospect.email),
    mobile_no: fits(company?.phone_e164),
    website: fits(company?.website_url) ?? fits(originUrl(tab, prospect)),
    status: "Contactado",
  };
  return Object.fromEntries(Object.entries(fields).filter((entry): entry is [string, string] => Boolean(entry[1])));
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\n/g, "<br>");

/** The whole conversation as one note. `contacts` comes oldest first. */
export function crmNoteHtml(tab: ProspectTab, prospect: Lead | BusinessLead, contacts: ProspectContact[]): string {
  const origin = originUrl(tab, prospect);
  const said = tab === "empresas" ? parseTregNote((prospect as BusinessLead).notes).signal : (prospect as Lead).description;
  const parts = [
    said && `<p><strong>${tab === "empresas" ? "Qué dijo" : "Sobre el canal"}:</strong> ${escapeHtml(said)}</p>`,
    origin && /^https?:\/\//i.test(origin) && `<p><a href="${escapeHtml(origin)}">Dónde lo encontramos</a></p>`,
    prospect.source_keyword && `<p><strong>Búsqueda:</strong> ${escapeHtml(prospect.source_keyword)}</p>`,
    ...contacts.map((c) => {
      const when = new Date(c.happened_at).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" });
      return `<p><strong>${c.direction === "respuesta" ? "Respondió" : "Le escribimos"}</strong> · ${CHANNELS[c.channel]?.es ?? escapeHtml(c.channel)} · ${when}<br>${escapeHtml(c.message)}</p>`;
    }),
  ];
  return parts.filter(Boolean).join("");
}

export type CrmSync = "not_configured" | "not_needed" | "synced" | "pending";

/** Creates or updates one prospect in the CRM. Safe to repeat. Never throws. */
export async function syncProspectToCrm(sb: SupabaseClient, tab: ProspectTab, id: string): Promise<CrmSync> {
  const crm = crmConfig();
  if (!crm) return "not_configured";
  const key = { prospect_type: tab, prospect_id: id };
  let saved: Partial<CrmLink> = {};
  const saveLink = async (patch: Partial<CrmLink>) => {
    saved = { ...saved, ...patch };
    const res = await sb.from("prospect_crm_links").upsert({ ...key, ...saved, updated_at: new Date().toISOString() }, { onConflict: "prospect_type,prospect_id" });
    if (res.error) throw new Error(res.error.message);
  };

  try {
    const history = await sb.from("prospect_contacts").select("*").match(key).order("happened_at", { ascending: true });
    if (history.error) throw new Error(history.error.message);
    const contacts = history.data as ProspectContact[];
    if (!contacts.some((c) => c.direction === "respuesta")) return "not_needed";

    const link = await sb.from("prospect_crm_links").select("crm_lead,crm_note,synced_until,last_error").match(key).maybeSingle();
    if (link.error) throw new Error(link.error.message);
    saved = link.data ?? {};
    const until = contacts[contacts.length - 1].happened_at;
    if (saved.synced_until && new Date(saved.synced_until) >= new Date(until)) return "synced";

    const row = await sb.from(PROSPECT_SOURCES[tab].table).select("*").eq("id", id).maybeSingle();
    if (row.error || !row.data) throw new Error(row.error?.message ?? "prospect not found");
    const prospect = row.data as Lead | BusinessLead;

    // Written first, so a failure below is on record and gets retried.
    await saveLink({ last_error: null });

    if (!saved.crm_lead) {
      const fields = crmLeadFields(tab, prospect);
      // An earlier try may have created the lead and lost the answer.
      let lead = fields.email ? await findOne(crm, "CRM Lead", [["email", "=", fields.email]]) : null;
      if (!lead && fields.website) lead = await findOne(crm, "CRM Lead", [["first_name", "=", fields.first_name], ["website", "=", fields.website]]);
      lead ??= (await call<{ name: string }>(crm, "POST", "CRM%20Lead", fields)).name;
      await saveLink({ crm_lead: lead });
    }

    const content = crmNoteHtml(tab, prospect, contacts);
    const lead = saved.crm_lead as string;
    const note = saved.crm_note ?? (await findOne(crm, "FCRM Note", [["reference_docname", "=", lead], ["title", "=", NOTE_TITLE]]));
    if (note) await call(crm, "PUT", `FCRM%20Note/${encodeURIComponent(note)}`, { content });
    const crm_note = note ?? (await call<{ name: string }>(crm, "POST", "FCRM%20Note", { title: NOTE_TITLE, content, reference_doctype: "CRM Lead", reference_docname: lead })).name;
    await saveLink({ crm_note, synced_until: until, last_error: null });
    return "synced";
  } catch (e) {
    const reason = e instanceof Error ? e.message.slice(0, 300) : "unknown error";
    console.error("[prospects crm]", tab, id, reason);
    await saveLink({ last_error: reason }).catch(() => {});
    return "pending";
  }
}

export interface CrmHealth {
  state: "connected" | "off" | "down";
  url: string | null;
  /** People in the CRM, and people who replied but are not there yet. */
  synced: number;
  waiting: number;
}

/** Asks the CRM for one lead, so "connected" means the key works right now. */
export async function crmHealth(sb: SupabaseClient): Promise<CrmHealth> {
  const crm = crmConfig();
  const [links, pending] = await Promise.all([sb.from("prospect_crm_links").select("crm_lead,synced_until").limit(5000), pendingCrmProspects(sb, 5000)]);
  if (links.error) throw new Error(links.error.message);
  const counts = { url: crm ? `${crm.site}/crm` : null, synced: links.data.filter((l) => l.crm_lead && l.synced_until).length, waiting: pending.length };
  if (!crm) return { state: "off", ...counts };
  try {
    await call(crm, "GET", "CRM%20Lead?limit_page_length=1");
    return { state: "connected", ...counts };
  } catch (e) {
    console.error("[prospects crm] health", e instanceof Error ? e.message : e);
    return { state: "down", ...counts };
  }
}

/** Everyone who replied and is not up to date in the CRM, oldest first. */
export async function pendingCrmProspects(sb: SupabaseClient, limit: number): Promise<{ tab: ProspectTab; id: string }[]> {
  const [replies, links] = await Promise.all([
    sb.from("prospect_contacts").select("prospect_type,prospect_id,direction,happened_at").order("happened_at", { ascending: true }).limit(5000),
    sb.from("prospect_crm_links").select("prospect_type,prospect_id,synced_until").limit(5000),
  ]);
  if (replies.error) throw new Error(replies.error.message);
  if (links.error) throw new Error(links.error.message);
  const until = new Map(links.data.map((l) => [`${l.prospect_type}:${l.prospect_id}`, l.synced_until ? new Date(l.synced_until).getTime() : 0]));
  const people = new Map<string, { tab: ProspectTab; id: string; replied: boolean; last: number }>();
  for (const c of replies.data) {
    const key = `${c.prospect_type}:${c.prospect_id}`;
    const person = people.get(key) ?? { tab: c.prospect_type as ProspectTab, id: c.prospect_id as string, replied: false, last: 0 };
    person.replied ||= c.direction === "respuesta";
    person.last = new Date(c.happened_at).getTime();
    people.set(key, person);
  }
  return [...people].filter(([key, p]) => p.replied && p.last > (until.get(key) ?? 0)).slice(0, limit).map(([, { tab, id }]) => ({ tab, id }));
}
