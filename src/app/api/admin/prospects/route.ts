import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/adminGuard";
import type { AffiliateProgress } from "@/lib/affiliates/invite";
import { withTotals } from "@/lib/affiliates/totals";
import { crmConfig, crmLeadUrl } from "@/lib/prospects/crm";
import { followUpIds, followUpStatuses } from "@/lib/prospects/followUps";
import { bogotaDayRange, FOLLOWUP_VIEW, onlyTreg, PAGE_SIZE, PROSPECT_SOURCES, QUEUE_VIEW, toProspectTab } from "@/lib/prospects/query";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers });

/** GET /api/admin/prospects?tab=&status=&day=&keyword=&niche=&sort=&page=&lead=
 *  One page of prospects, plus how many match the filters in each status. */
export async function GET(req: Request) {
  const denied = await denyUnlessAdmin(req);
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return fail("Supabase not configured", 503);

  const params = new URL(req.url).searchParams;
  const tab = toProspectTab(params.get("tab"));
  const source = PROSPECT_SOURCES[tab];
  const status = params.get("status") ?? source.statuses[0];
  const views = [...source.statuses, QUEUE_VIEW, FOLLOWUP_VIEW];
  if (!views.includes(status)) return fail("invalid status", 400);
  const page = Number(params.get("page") ?? 0);
  if (!Number.isInteger(page) || page < 0) return fail("invalid page", 400);
  const day = params.get("day");
  const range = day ? bogotaDayRange(day) : null;
  if (day && !range) return fail("invalid day", 400);
  const keyword = params.get("keyword");
  const niche = params.get("niche");

  const queued = await sb.from("prospect_drafts").select("prospect_id").eq("prospect_type", tab).eq("state", "por_enviar");
  if (queued.error) return fail(queued.error.message, 500);
  const queue = queued.data.map((d) => d.prospect_id as string);

  let followUps: string[];
  try {
    // An approved follow-up is already in the queue.
    followUps = (await followUpIds(sb, tab, Date.now())).filter((id) => !queue.includes(id));
  } catch (e) {
    return fail(e instanceof Error ? e.message : "could not read the contacts", 500);
  }

  // What waits to be sent has its own view, so it leaves the "new" one.
  const query = (view: string, head: boolean) => {
    let q = onlyTreg(sb.from(source.table).select(head ? "id" : "*", { count: "exact", head }), tab);
    if (view === QUEUE_VIEW) q = q.in("id", queue);
    else if (view === FOLLOWUP_VIEW) q = q.in("id", followUps).in(source.statusColumn, followUpStatuses(tab));
    else {
      q = q.eq(source.statusColumn, view);
      if (view === source.statuses[0] && queue.length > 0) q = q.not("id", "in", `(${queue.join(",")})`);
    }
    if (range) q = q.gte("discovered_at", range.from).lt("discovered_at", range.to);
    if (keyword) q = q.eq("source_keyword", keyword);
    if (niche) q = q.eq("niche", niche);
    return q;
  };

  const byReach = tab === "creadores" && params.get("sort") === "audiencia";
  const list = query(status, false)
    .order(byReach ? "subscribers" : "discovered_at", { ascending: false, nullsFirst: false })
    .order("id", { ascending: true })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  const [items, ...counts] = await Promise.all([list, ...views.map((v) => query(v, true))]);
  const failed = [items, ...counts].find((res) => res.error);
  if (failed?.error) return fail(failed.error.message, 500);

  const leadId = params.get("lead");
  const lead = leadId ? await sb.from(source.table).select("*").eq("id", leadId).maybeSingle() : null;

  const rows = (items.data ?? []) as unknown as { id: string | number }[];
  const ids = [...rows.map((row) => String(row.id)), ...(leadId ? [leadId] : [])];
  const drafts = await sb.from("prospect_drafts").select("prospect_id,message,channel,sender,state,warning").eq("prospect_type", tab).in("prospect_id", ids);
  if (drafts.error) return fail(drafts.error.message, 500);
  const contacts = await sb
    .from("prospect_contacts")
    .select("id,prospect_id,direction,channel,sender,message,recorded_by,happened_at")
    .eq("prospect_type", tab)
    .in("prospect_id", ids)
    .order("happened_at", { ascending: false });
  if (contacts.error) return fail(contacts.error.message, 500);

  // Extra information: the board must load even when this table is missing.
  const config = crmConfig();
  const links = config ? await sb.from("prospect_crm_links").select("prospect_id,crm_lead,synced_until").eq("prospect_type", tab).in("prospect_id", ids) : null;
  if (links?.error) console.error("[prospects crm] links", links.error.message);

  // Same here: without the affiliate columns the board still loads.
  const joined = tab === "creadores" ? await sb.from("affiliate_accounts").select("invited_prospect_id,affiliate_commissions(amount,status)").in("invited_prospect_id", ids) : null;
  if (joined?.error) console.error("[prospects affiliates]", joined.error.message);
  const affiliates: AffiliateProgress[] = (joined?.data ?? []).map((account) => {
    const commissions = account.affiliate_commissions;
    return { prospect_id: String(account.invited_prospect_id), payments: commissions.filter((c) => c.status !== "failed").length, earned: withTotals({}, commissions).total_earned };
  });

  return NextResponse.json(
    {
      items: rows,
      affiliates,
      contacts: contacts.data ?? [],
      drafts: drafts.data ?? [],
      crm: config
        ? (links?.data ?? []).map((l) => ({ prospect_id: l.prospect_id, url: l.crm_lead ? crmLeadUrl(config.site, l.crm_lead) : null, synced_until: l.synced_until }))
        : null,
      total: items.count ?? 0,
      counts: Object.fromEntries(views.map((v, i) => [v, counts[i].count ?? 0])),
      lead: lead?.data ?? null,
    },
    { headers },
  );
}
