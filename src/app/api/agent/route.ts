/**
 * Server-side proxy from the website chat to the Sync-AI n8n webhook: the same
 * bot the desktop app uses, with the same product knowledge.
 *
 * The n8n URL stays on the server, and so do the knowledge and the limits.
 */
import { NextRequest, NextResponse } from "next/server";
import { MAX_MESSAGE_CHARS, tooManyMessages } from "@/lib/support/chatLimits";
import { PRODUCT_KNOWLEDGE } from "@/lib/support/productKnowledge.generated";

export const maxDuration = 60;

const N8N_CHAT_URL =
  process.env.N8N_AGENT_WEBHOOK_URL ||
  "https://n8n.nexflowai.net/webhook/sync-ai-inbound";

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return fail("invalid_json", 400);

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return fail("empty_message", 400);
  if (message.length > MAX_MESSAGE_CHARS) return fail("message_too_long", 400);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooManyMessages(ip)) return fail("too_many_messages", 429);

  const sessionId =
    typeof body.sessionId === "string" && /^web-[\w-]{6,80}$/.test(body.sessionId)
      ? body.sessionId
      : `web-${crypto.randomUUID()}`;
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : "/";
  const locale = typeof body.userLocale === "string" ? body.userLocale.slice(0, 20) : req.headers.get("accept-language")?.slice(0, 20) || "en-US";

  try {
    const upstream = await fetch(N8N_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "web",
        session_id: sessionId,
        user_id: null,
        message,
        user_locale: locale,
        context: { page, user_plan: null, product_knowledge: PRODUCT_KNOWLEDGE },
      }),
      signal: AbortSignal.timeout(50_000),
    });
    if (!upstream.ok) return fail(`upstream_${upstream.status}`, 502);

    // When a node breaks, n8n still answers 200 with an empty body.
    const text = await upstream.text();
    const data = text ? (JSON.parse(text) as Record<string, unknown>) : null;
    const response = typeof data?.response === "string" ? data.response.trim() : "";
    if (!response) {
      console.error("[agent proxy] the bot returned an empty answer");
      return fail("upstream_empty", 502);
    }
    return NextResponse.json({ ok: true, sessionId, response, escalated: !!data?.escalated, topic: data?.topic ?? null });
  } catch (e) {
    console.error("[agent proxy] upstream failed:", e);
    return fail("upstream_unreachable", 502);
  }
}
