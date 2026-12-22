import type { OpStatus } from "./types";

export type ReplyBridgeResult =
  | { status: "not_needed" }
  | { status: "not_configured" }
  | { status: "sent"; upstreamStatus: number }
  | { status: "failed"; error: string };

const OUTREACH_REPLY_WEBHOOK_URL = process.env.OUTREACH_REPLY_WEBHOOK_URL || "";

/** Tells n8n that a creator replied, so it can update GHL and Telegram. */
export async function notifyReplyBridge(args: {
  lead: Record<string, unknown> | null;
  payload: { op_status: OpStatus; op_notes?: string | null; op_last_message?: string | null };
  nowIso: string;
}): Promise<ReplyBridgeResult> {
  if (args.payload.op_status !== "respondio") return { status: "not_needed" };
  if (!OUTREACH_REPLY_WEBHOOK_URL) return { status: "not_configured" };

  try {
    const upstream = await fetch(OUTREACH_REPLY_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "agency_influencer_replied",
        source: "terminalsync-web-admin-ops",
        occurred_at: args.nowIso,
        lead: args.lead,
        operator_notes: args.payload.op_notes ?? null,
        last_message: args.payload.op_last_message ?? null,
        desired_actions: [
          "upsert_ghl_contact",
          "create_or_move_ghl_opportunity",
          "notify_telegram",
          "prepare_ai_response_analysis",
        ],
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!upstream.ok) {
      const text = await upstream.text().catch(() => "");
      return {
        status: "failed",
        error: `HTTP ${upstream.status}${text ? `: ${text.slice(0, 180)}` : ""}`,
      };
    }

    return { status: "sent", upstreamStatus: upstream.status };
  } catch (e) {
    return { status: "failed", error: e instanceof Error ? e.message : "unknown error" };
  }
}
