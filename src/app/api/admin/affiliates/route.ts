import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/adminGuard";
import { withTotals } from "@/lib/affiliates/totals";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store" };
const statuses = new Set(["pending", "approved", "paid", "failed"]);

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

async function requireAdmin(req: Request) {
  const denied = await denyUnlessAdmin(req);
  if (denied) return { response: denied };
  const db = getSupabaseAdmin();
  if (!db) return { response: errorResponse("Affiliate service is not configured", 503) };
  return { db };
}

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;
  const db = auth.db;
  const requestedStatus = new URL(req.url).searchParams.get("status") || "pending";
  if (requestedStatus !== "all" && !statuses.has(requestedStatus)) {
    return errorResponse("Invalid commission status", 400);
  }

  const accounts = await db
    .from("affiliate_accounts")
    .select("id, affiliate_code, display_name, email, status, created_at")
    .order("created_at", { ascending: false });
  if (accounts.error) return errorResponse("Could not load affiliate accounts", 500);

  const all = await db.from("affiliate_commissions").select("affiliate_id, amount, status");
  if (all.error) return errorResponse("Could not load affiliate commissions", 500);

  let query = db
    .from("affiliate_commissions")
    .select("id, affiliate_id, amount, status, created_at, approved_at, paid_at, payout_reference, affiliate_accounts(affiliate_code, display_name, email)")
    .order("created_at", { ascending: false });
  if (requestedStatus !== "all") query = query.eq("status", requestedStatus);
  const commissions = await query;
  if (commissions.error) return errorResponse("Could not load affiliate commissions", 500);

  const withEarnings = (accounts.data ?? []).map((account) => withTotals(account, all.data.filter((c) => c.affiliate_id === account.id)));
  return NextResponse.json({ accounts: withEarnings, commissions: commissions.data ?? [] }, { headers });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;
  const db = auth.db;
  let payload: { id?: unknown; status?: unknown };
  try {
    payload = (await req.json()) as { id?: unknown; status?: unknown };
  } catch {
    return errorResponse("Invalid JSON", 400);
  }
  const id = typeof payload.id === "string" ? payload.id : "";
  const status = typeof payload.status === "string" ? payload.status : "";
  if (!id || !statuses.has(status)) return errorResponse("Invalid commission update", 400);

  const update: Record<string, string | null> = {
    status,
    approved_at: status === "approved" ? new Date().toISOString() : null,
    paid_at: status === "paid" ? new Date().toISOString() : null,
  };
  const result = await db.from("affiliate_commissions").update(update).eq("id", id).select("*").single();
  if (result.error) return errorResponse("Could not update commission", 500);
  return NextResponse.json({ commission: result.data }, { headers });
}
