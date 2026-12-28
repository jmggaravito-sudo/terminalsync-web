import type { SupabaseClient } from "@supabase/supabase-js";
import { daysWithoutReply, isPublicChannel, type ProspectContact } from "./contacts";
import { needsMessage } from "./drafts";
import { PROSPECT_SOURCES, type ProspectTab } from "./query";

export const FOLLOWUP_DAYS = 4;
export const MAX_FOLLOWUPS = 2;
/** Booked calls and customers are handled in the CRM, not here. */
export const FOLLOWUP_STATUSES = ["enviado", "contactado", "respondio"];

/** Only the ones each table knows: `business_leads.status` is a database enum,
 *  and an unknown value makes the whole query fail. */
export const followUpStatuses = (tab: ProspectTab) => FOLLOWUP_STATUSES.filter((s) => PROSPECT_SOURCES[tab].statuses.includes(s));

type Contact = Pick<ProspectContact, "direction" | "channel" | "happened_at">;

/** Which follow-up is due today (1 or 2), or null. Counts what we wrote since
 *  their last reply. Public comments get none: insisting there looks bad.
 *  `contacts` comes newest first. */
export function followUpDue(status: string, contacts: Contact[], now: number): number | null {
  if (!FOLLOWUP_STATUSES.includes(status)) return null;
  const days = daysWithoutReply(contacts, now);
  if (days === null || days < FOLLOWUP_DAYS || isPublicChannel(contacts[0].channel)) return null;
  const lastReply = contacts.findIndex((c) => c.direction === "respuesta");
  const unanswered = lastReply === -1 ? contacts.length : lastReply;
  return unanswered <= MAX_FOLLOWUPS ? unanswered : null;
}

/** A first message, an answer or a follow-up: anything the AI should write. */
export function messageDue(status: string, contacts: Contact[], now: number): boolean {
  return needsMessage(status, contacts) || followUpDue(status, contacts, now) !== null;
}

/** The API returns at most this many rows per request. */
const PAGE = 1000;

/** Ids with a follow-up due, whatever their status: the caller filters it.
 *  Creators who already opened their affiliate account are left out. */
export async function followUpIds(sb: SupabaseClient, tab: ProspectTab, now: number): Promise<string[]> {
  const people = new Map<string, Contact[]>();
  for (let from = 0; ; from += PAGE) {
    const res = await sb
      .from("prospect_contacts")
      .select("prospect_id,direction,channel,happened_at")
      .eq("prospect_type", tab)
      .order("happened_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (res.error) throw new Error(res.error.message);
    for (const row of res.data) people.set(row.prospect_id, [...(people.get(row.prospect_id) ?? []), row as Contact]);
    if (res.data.length < PAGE) break;
  }
  const due = [...people].filter(([, contacts]) => followUpDue(FOLLOWUP_STATUSES[0], contacts, now) !== null).map(([id]) => id);
  if (tab !== "creadores" || due.length === 0) return due;
  const joined = await sb.from("affiliate_accounts").select("invited_prospect_id").in("invited_prospect_id", due);
  if (joined.error) console.error("[prospects follow-ups] affiliates", joined.error.message);
  const affiliates = new Set((joined.data ?? []).map((a) => String(a.invited_prospect_id)));
  return due.filter((id) => !affiliates.has(id));
}
