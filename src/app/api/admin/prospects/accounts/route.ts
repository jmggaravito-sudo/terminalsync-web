import { NextResponse } from "next/server";
import { authenticate, isAdmin } from "@/lib/marketplace/auth";
import { readAccounts } from "@/lib/prospects/accounts";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TABLE = "prospect_sender_accounts";
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** GET — the profiles JM writes from. */
export async function GET(req: Request) {
  const user = await authenticate(req);
  if (!user) return reply({ error: "Unauthorized" }, 401);
  if (!isAdmin(user)) return reply({ error: "Forbidden" }, 403);
  const sb = getSupabaseAdmin();
  if (!sb) return reply({ error: "Supabase not configured" }, 503);

  const { data, error } = await sb.from(TABLE).select("sender,network,url");
  if (error) return reply({ error: error.message }, 500);
  return reply({ accounts: data });
}

/** PUT — saves the links that were sent and removes the ones left empty. */
export async function PUT(req: Request) {
  const user = await authenticate(req);
  if (!user) return reply({ error: "Unauthorized" }, 401);
  if (!isAdmin(user)) return reply({ error: "Forbidden" }, 403);
  const sb = getSupabaseAdmin();
  if (!sb) return reply({ error: "Supabase not configured" }, 503);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const read = readAccounts(body?.accounts);
  if ("error" in read) return reply({ error: read.error }, 400);

  if (read.save.length > 0) {
    const stamp = { updated_by: user.email ?? null, updated_at: new Date().toISOString() };
    const { error } = await sb.from(TABLE).upsert(read.save.map((a) => ({ ...a, ...stamp })), { onConflict: "sender,network" });
    if (error) return reply({ error: error.message }, 500);
  }
  for (const row of read.remove) {
    const { error } = await sb.from(TABLE).delete().match(row);
    if (error) return reply({ error: error.message }, 500);
  }
  const { data, error } = await sb.from(TABLE).select("sender,network,url");
  if (error) return reply({ error: error.message }, 500);
  return reply({ accounts: data });
}
