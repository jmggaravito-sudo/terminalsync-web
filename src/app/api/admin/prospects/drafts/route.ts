import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import type { BusinessLead } from "@/lib/businessLeads/types";
import { isSender, type Sender } from "@/lib/prospects/accounts";
import { authenticate, isAdmin } from "@/lib/marketplace/auth";
import { extractJsonObject, resolveSuggestRuntime } from "@/lib/marketplace/candidateSuggest";
import type { Lead } from "@/lib/outreach/types";
import { isChannel, type Channel, type ProspectContact } from "@/lib/prospects/contacts";
import { buildDraftPrompt, draftChannel, readDraft, withInvite } from "@/lib/prospects/drafts";
import { followUpDue, messageDue } from "@/lib/prospects/followUps";
import { PROSPECT_SOURCES } from "@/lib/prospects/query";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_IDS = 5;
const COLUMNS = "prospect_id,message,channel,sender,state,warning";
/** GLM may think before it answers, and that counts here too. */
const MAX_TOKENS = 6000;
/** Two tries must fit in maxDuration. */
const TRY_MS = 50_000;

const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** Asks for one message. The model sometimes answers without the JSON, so a bad
 *  answer gets a second try. */
async function writeDraft(client: Anthropic, model: string, prompt: string) {
  let problem = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    let shape = "no answer";
    try {
      const res = await client.messages.create({ model, max_tokens: MAX_TOKENS, messages: [{ role: "user", content: prompt }] });
      shape = `stop=${res.stop_reason} out=${res.usage?.output_tokens} blocks=${res.content.map((b) => b.type).join(",") || "none"}`;
      return readDraft(extractJsonObject(res.content.map((block) => (block.type === "text" ? block.text : "")).join("")));
    } catch (e) {
      problem += `${attempt === 1 ? "" : "; "}try ${attempt}: ${e instanceof Error ? e.message : String(e)} (${shape})`;
    }
  }
  throw new Error(problem);
}

async function open(req: Request) {
  const user = await authenticate(req);
  if (!user) return { denied: reply({ error: "Unauthorized" }, 401) };
  if (!isAdmin(user)) return { denied: reply({ error: "Forbidden" }, 403) };
  const sb = getSupabaseAdmin();
  if (!sb) return { denied: reply({ error: "Supabase not configured" }, 503) };
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const tab = body?.tab;
  if (!body || (tab !== "creadores" && tab !== "empresas")) return { denied: reply({ error: "invalid tab" }, 400) };
  return { user, sb, body, tab: tab as "creadores" | "empresas" };
}

/** POST — the AI writes the message for up to five prospects that need one.
 *  Existing drafts are kept unless `rewrite` is true, which can also ask for
 *  another channel or sender. */
export async function POST(req: Request) {
  // Session check: open() calls authenticate(req) and isAdmin().
  const ctx = await open(req);
  if (ctx.denied) return ctx.denied;
  const { sb, body, tab } = ctx;
  const ids = Array.isArray(body.ids) ? [...new Set(body.ids.map(String))] : [];
  if (ids.length === 0 || ids.length > MAX_IDS) return reply({ error: `send 1 to ${MAX_IDS} ids` }, 400);

  const ai = resolveSuggestRuntime({
    ZAI_API_KEY: process.env.ZAI_API_KEY,
    Z_AI_API_KEY: process.env.Z_AI_API_KEY,
    CANDIDATE_SUGGEST_BASE_URL: process.env.CANDIDATE_SUGGEST_BASE_URL,
    CANDIDATE_SUGGEST_MODEL: process.env.CANDIDATE_SUGGEST_MODEL,
    CANDIDATE_SUGGEST_WEB_SEARCH: process.env.CANDIDATE_SUGGEST_WEB_SEARCH,
  });
  if (!ai.ok) return reply({ error: ai.error }, 503);
  const client = new Anthropic({ apiKey: ai.apiKey, ...(ai.baseURL ? { baseURL: ai.baseURL } : {}), timeout: TRY_MS, maxRetries: 0 });

  const { table, statusColumn } = PROSPECT_SOURCES[tab];
  const [prospects, contacts, existing] = await Promise.all([
    sb.from(table).select("*").in("id", ids),
    sb.from("prospect_contacts").select("prospect_id,direction,channel,sender,message,happened_at").eq("prospect_type", tab).in("prospect_id", ids).order("happened_at", { ascending: false }),
    sb.from("prospect_drafts").select(COLUMNS).eq("prospect_type", tab).in("prospect_id", ids),
  ]);
  const error = prospects.error ?? contacts.error ?? existing.error;
  if (error) return reply({ error: error.message }, 500);

  const rewrite = body.rewrite === true;
  const asked = {
    channel: rewrite && isChannel(body.channel) ? (body.channel as Channel) : null,
    sender: rewrite && isSender(body.sender) ? (body.sender as Sender) : null,
  };
  const kept = (existing.data ?? []).filter((d) => !rewrite || d.state === "por_enviar");
  const pending = (prospects.data ?? []).filter((p) => !kept.some((d) => d.prospect_id === String(p.id)));

  const now = Date.now();
  const written = await Promise.allSettled(
    pending.map(async (row) => {
      const id = String(row.id);
      const history = (contacts.data ?? []).filter((c) => c.prospect_id === id) as ProspectContact[];
      const status = String(row[statusColumn]);
      if (!messageDue(status, history, now)) return null;
      const prospect = row as Lead | BusinessLead;
      const channel = asked.channel ?? draftChannel(tab, prospect, history);
      const sender = asked.sender ?? history.find((c) => c.sender)?.sender ?? "personal";
      const written = await writeDraft(client, ai.model, buildDraftPrompt(tab, prospect, channel, history, sender, followUpDue(status, history, now)));
      const draft = { prospect_type: tab, prospect_id: id, channel, sender, state: "sugerido", ...written, message: withInvite(written.message, tab, prospect), updated_at: new Date().toISOString() };
      const saved = await sb.from("prospect_drafts").upsert(draft, { onConflict: "prospect_type,prospect_id", ignoreDuplicates: !rewrite });
      if (saved.error) throw new Error(saved.error.message);
      return id;
    }),
  );
  const failed = written.filter((w): w is PromiseRejectedResult => w.status === "rejected");
  if (failed.length > 0) console.error("[prospect drafts]", failed.map((f) => String(f.reason)).join(" | "));

  const drafts = await sb.from("prospect_drafts").select(COLUMNS).eq("prospect_type", tab).in("prospect_id", ids);
  if (drafts.error) return reply({ error: drafts.error.message }, 500);
  return reply({ drafts: drafts.data, failed: failed.length });
}

/** PUT — saves JM's edit. `state: "por_enviar"` is the Send button: it approves
 *  this exact text and leaves it waiting to go out. */
export async function PUT(req: Request) {
  // Session check: open() calls authenticate(req) and isAdmin().
  const ctx = await open(req);
  if (ctx.denied) return ctx.denied;
  const { sb, body, tab, user } = ctx;
  const id = typeof body.id === "string" || typeof body.id === "number" ? String(body.id) : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const state = body.state;
  if (!id) return reply({ error: "missing id" }, 400);
  if (!isChannel(body.channel)) return reply({ error: "invalid channel" }, 400);
  if (!isSender(body.sender)) return reply({ error: "invalid sender" }, 400);
  if (state !== "sugerido" && state !== "por_enviar") return reply({ error: "invalid state" }, 400);
  if (message.length > 8000 || (state === "por_enviar" && !message)) return reply({ error: "message must have 1 to 8000 characters" }, 400);

  const { table } = PROSPECT_SOURCES[tab];
  const found = await sb.from(table).select("id").eq("id", id).maybeSingle();
  if (found.error) return reply({ error: found.error.message }, 500);
  if (!found.data) return reply({ error: "prospect not found" }, 404);

  const now = new Date().toISOString();
  const approved = state === "por_enviar";
  const saved = await sb
    .from("prospect_drafts")
    .upsert(
      { prospect_type: tab, prospect_id: id, message, channel: body.channel, sender: body.sender, state, warning: null, approved_by: approved ? (user.email ?? null) : null, approved_at: approved ? now : null, updated_at: now },
      { onConflict: "prospect_type,prospect_id" },
    )
    .select(COLUMNS)
    .single();
  if (saved.error) return reply({ error: saved.error.message }, 500);
  // Pressing Send on a creator is also the review they were waiting for.
  if (approved && tab === "creadores") {
    const reviewed = await sb.from(table).update({ status: "qualified", reviewed_at: now }).eq("id", id);
    if (reviewed.error) return reply({ error: reviewed.error.message }, 500);
  }
  return reply({ draft: saved.data });
}
