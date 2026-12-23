import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/adminGuard";
import { crmHealth, syncProspectToCrm } from "@/lib/prospects/crm";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** GET — whether the CRM answers, and how many people are in it. */
export async function GET(req: Request) {
  const denied = await denyUnlessAdmin(req);
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  try {
    return NextResponse.json(await crmHealth(sb), { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    console.error("[prospects crm] status", e);
    return NextResponse.json({ error: "could not read the CRM status" }, { status: 500 });
  }
}

/** POST { tab, id } — tries again to pass one prospect to the CRM. */
export async function POST(req: Request) {
  const denied = await denyUnlessAdmin(req);
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { tab?: unknown; id?: unknown } | null;
  if (body?.tab !== "creadores" && body?.tab !== "empresas") return NextResponse.json({ error: "invalid tab" }, { status: 400 });
  if (typeof body.id !== "string" && typeof body.id !== "number") return NextResponse.json({ error: "missing id" }, { status: 400 });
  return NextResponse.json({ crm: await syncProspectToCrm(sb, body.tab, String(body.id)) });
}
