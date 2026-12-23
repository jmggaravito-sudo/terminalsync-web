import { NextResponse } from "next/server";
import { authenticate, isAdmin } from "@/lib/marketplace/auth";
import { isFilterKey, readFilterEdit, SEARCH_FILTERS } from "@/lib/prospects/filters";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNS = "key,active,keywords,accepts,rejects,rules,updated_by,updated_at";
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** GET — the rules the daily prospect search follows. */
export async function GET(req: Request) {
  const user = await authenticate(req);
  if (!user) return reply({ error: "Unauthorized" }, 401);
  if (!isAdmin(user)) return reply({ error: "Forbidden" }, 403);
  const sb = getSupabaseAdmin();
  if (!sb) return reply({ error: "Supabase not configured" }, 503);

  const { data, error } = await sb.from("prospect_search_filters").select(COLUMNS).in("key", Object.keys(SEARCH_FILTERS)).order("position");
  if (error) return reply({ error: error.message }, 500);
  return reply({ filters: data });
}

/** PUT — saves one edited filter. */
export async function PUT(req: Request) {
  const user = await authenticate(req);
  if (!user) return reply({ error: "Unauthorized" }, 401);
  if (!isAdmin(user)) return reply({ error: "Forbidden" }, 403);
  const sb = getSupabaseAdmin();
  if (!sb) return reply({ error: "Supabase not configured" }, 503);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isFilterKey(body.key)) return reply({ error: "invalid key" }, 400);
  const read = readFilterEdit(body);
  if ("error" in read) return reply({ error: read.error }, 400);

  const { data, error } = await sb
    .from("prospect_search_filters")
    .update({ ...read.edit, updated_by: user.email ?? null, updated_at: new Date().toISOString() })
    .eq("key", body.key)
    .select(COLUMNS)
    .maybeSingle();
  if (error) return reply({ error: error.message }, 500);
  if (!data) return reply({ error: "filter not found" }, 404);
  return reply({ filter: data });
}
