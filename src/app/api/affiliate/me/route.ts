import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { authenticate } from "@/lib/marketplace/auth";
import { isInvite } from "@/lib/affiliates/invite";
import { withTotals } from "@/lib/affiliates/totals";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store" };

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

async function loadAccount(userId: string) {
  const db = getSupabaseAdmin();
  if (!db) return { response: errorResponse("Affiliate service is not configured", 503) };

  const { data: account, error: accountError } = await db
    .from("affiliate_accounts")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (accountError) return { response: errorResponse("Could not load affiliate account", 500) };
  if (!account) return { response: errorResponse("Affiliate account not found", 404) };

  const { data: commissions, error: commissionsError } = await db
    .from("affiliate_commissions")
    .select("id, amount, status, created_at, approved_at, paid_at, payout_reference")
    .eq("affiliate_id", account.id)
    .order("created_at", { ascending: false });
  if (commissionsError) return { response: errorResponse("Could not load affiliate commissions", 500) };

  return { response: NextResponse.json({ account: withTotals(account, commissions ?? []), commissions: commissions ?? [] }, { headers }) };
}

export async function GET(req: Request) {
  const user = await authenticate(req);
  if (!user) return errorResponse("Unauthorized", 401);
  return (await loadAccount(user.id)).response;
}

export async function POST(req: Request) {
  const user = await authenticate(req);
  if (!user) return errorResponse("Unauthorized", 401);
  const db = getSupabaseAdmin();
  if (!db) return errorResponse("Affiliate service is not configured", 503);

  const body = (await req.json().catch(() => null)) as { invite?: unknown } | null;
  const invite = isInvite(body?.invite) ? body.invite : null;

  const existing = await db.from("affiliate_accounts").select("id").eq("user_id", user.id).maybeSingle();
  if (existing.error) return errorResponse("Could not check affiliate account", 500);
  if (!existing.data) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = `ts${randomBytes(3).toString("hex").toUpperCase()}`;
      const { error } = await db.from("affiliate_accounts").insert({
        user_id: user.id,
        affiliate_code: code,
        display_name: user.email?.split("@")[0] || "Affiliate",
        email: user.email,
        status: "active",
      });
      if (!error) break;
      if (error.code !== "23505") return errorResponse("Could not create affiliate account", 500);
      if (attempt === 4) return errorResponse("Could not create a unique affiliate code", 500);
    }
  }
  if (invite) {
    // Only ties the account to the prospects board, so a failure (used
    // invitation, unknown prospect) must not stop the sign-up.
    const { error } = await db.from("affiliate_accounts").update({ invited_prospect_id: invite }).eq("user_id", user.id).is("invited_prospect_id", null);
    if (error) console.error("[affiliates] invitation not linked", error.message);
  }
  return (await loadAccount(user.id)).response;
}
