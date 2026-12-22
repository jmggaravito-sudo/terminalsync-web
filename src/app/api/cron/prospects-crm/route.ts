import { NextResponse } from "next/server";
import { crmConfig, pendingCrmProspects, syncProspectToCrm } from "@/lib/prospects/crm";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Hourly: passes to the CRM the replies it missed while it was down. */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!crmConfig()) return NextResponse.json({ ok: true, skipped: "crm not configured" });
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  try {
    let synced = 0;
    const pending = await pendingCrmProspects(sb, 25);
    for (const { tab, id } of pending) {
      // One failure usually means the CRM is down: leave the rest for later.
      if ((await syncProspectToCrm(sb, tab, id)) === "pending" && synced === 0) break;
      synced++;
    }
    return NextResponse.json({ ok: true, found: pending.length, synced });
  } catch (e) {
    console.error("[prospects crm] cron", e);
    return NextResponse.json({ error: "crm sync failed" }, { status: 500 });
  }
}
