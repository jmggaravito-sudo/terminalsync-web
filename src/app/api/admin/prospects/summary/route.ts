import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/adminGuard";
import { bogotaDay, bogotaDayRange, groupByDay, onlyTreg, PROSPECT_SOURCES, type ProspectTab } from "@/lib/prospects/query";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAYS = 14;

/** GET /api/admin/prospects/summary — what the daily discovery brought in over
 *  the last two weeks, by day and by search, for creators and companies. */
export async function GET(req: Request) {
  const denied = await denyUnlessAdmin(req);
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const today = bogotaDay(Date.now());
  const since = bogotaDayRange(bogotaDay(Date.now() - (DAYS - 1) * 86400_000))!.from;

  const load = async (tab: ProspectTab) => {
    const { table, statusColumn, statuses } = PROSPECT_SOURCES[tab];
    const [recent, waiting] = await Promise.all([
      onlyTreg(sb.from(table).select("discovered_at,source_keyword,niche"), tab).gte("discovered_at", since).order("discovered_at", { ascending: false }).limit(1000),
      onlyTreg(sb.from(table).select("id", { count: "exact", head: true }), tab).eq(statusColumn, statuses[0]),
    ]);
    const error = recent.error ?? waiting.error;
    if (error) throw new Error(error.message);
    const rows = recent.data ?? [];
    return {
      waiting: waiting.count ?? 0,
      days: groupByDay(rows),
      niches: [...new Set(rows.map((row) => row.niche).filter((n): n is string => Boolean(n)))].sort(),
    };
  };

  try {
    const [creadores, empresas] = await Promise.all([load("creadores"), load("empresas")]);
    return NextResponse.json({ today, creadores, empresas }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Error" }, { status: 500 });
  }
}
