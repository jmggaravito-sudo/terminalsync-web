import { NextResponse } from "next/server";
import { authenticate, isAdmin } from "@/lib/marketplace/auth";
import { isSender } from "@/lib/prospects/accounts";
import { isChannel } from "@/lib/prospects/contacts";
import { syncProspectToCrm } from "@/lib/prospects/crm";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** POST /api/admin/prospects/contacts — records one message sent to a prospect,
 *  or one reply from them, and moves the prospect to the matching status.
 *  It does not send anything. */
export async function POST(req: Request) {
  const user = await authenticate(req);
  if (!user) return reply({ error: "Unauthorized" }, 401);
  if (!isAdmin(user)) return reply({ error: "Forbidden" }, 403);
  const sb = getSupabaseAdmin();
  if (!sb) return reply({ error: "Supabase not configured" }, 503);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const tab = body?.tab;
  const direction = body?.direction;
  const channel = body?.channel;
  const id = typeof body?.id === "string" || typeof body?.id === "number" ? String(body.id) : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (tab !== "creadores" && tab !== "empresas") return reply({ error: "invalid tab" }, 400);
  if (direction !== "enviado" && direction !== "respuesta") return reply({ error: "invalid direction" }, 400);
  if (!isChannel(channel)) return reply({ error: "invalid channel" }, 400);
  if (body?.sender != null && !isSender(body.sender)) return reply({ error: "invalid sender" }, 400);
  if (!id) return reply({ error: "missing id" }, 400);
  if (!message || message.length > 8000) return reply({ error: "message must have 1 to 8000 characters" }, 400);

  const creators = tab === "creadores";
  const table = creators ? "agency_influencers" : "business_leads";
  const found = await sb.from(table).select("*").eq("id", id).maybeSingle();
  if (found.error) return reply({ error: found.error.message }, 500);
  if (!found.data) return reply({ error: "prospect not found" }, 404);
  const prospect = found.data as Record<string, unknown>;

  // Writing the same text twice to the same person is always a mistake.
  const repeated = await sb
    .from("prospect_contacts")
    .select("id")
    .match({ prospect_type: tab, prospect_id: id, direction, message })
    .limit(1);
  if (repeated.error) return reply({ error: repeated.error.message }, 500);
  if (repeated.data.length > 0) return reply({ error: "already_recorded" }, 409);

  // A reply comes from them, so it has no sender of ours.
  const sender = direction === "enviado" ? (body?.sender ?? null) : null;
  const now = new Date().toISOString();
  const saved = await sb
    .from("prospect_contacts")
    .insert({ prospect_type: tab, prospect_id: id, direction, channel, sender, message, recorded_by: user.email ?? null, happened_at: now });
  if (saved.error) return reply({ error: saved.error.message }, 500);

  // Follow-ups keep a later status (replied, booked, customer) as it is.
  const status = String(prospect[creators ? "op_status" : "status"]);
  const isNew = status === "pendiente" || status === "nuevo";
  const waiting = isNew || status === "enviado" || status === "contactado";
  const patch: Record<string, unknown> = {};
  if (direction === "enviado") {
    if (isNew) patch[creators ? "op_status" : "status"] = creators ? "enviado" : "contactado";
    if (creators) patch.op_last_message = message;
    const contactedAt = creators ? "op_contacted_at" : "contacted_at";
    if (!prospect[contactedAt]) patch[contactedAt] = now;
  } else if (waiting) {
    patch[creators ? "op_status" : "status"] = "respondio";
    if (creators) patch.op_responded_at = now;
  }
  if (Object.keys(patch).length > 0) {
    if (!creators) patch.updated_at = now;
    const updated = await sb.from(table).update(patch).eq("id", id);
    if (updated.error) return reply({ error: updated.error.message }, 500);
  }

  // The draft was sent, or their reply makes it stale.
  const cleared = await sb.from("prospect_drafts").delete().match({ prospect_type: tab, prospect_id: id });
  if (cleared.error) return reply({ error: cleared.error.message }, 500);

  // The message is already saved: a CRM failure only leaves it pending there.
  await syncProspectToCrm(sb, tab, id);

  return reply({ ok: true, status: patch[creators ? "op_status" : "status"] ?? status });
}
