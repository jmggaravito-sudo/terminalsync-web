import type { SafeConversationTurn } from "@/lib/teamConversationApi";
import { teamMetadataRpc } from "@/lib/teamMetadata";
import { isSafeTeamSpaceDisplayName } from "@/lib/teamSpaceDisplayName";

export type ReviewedTextRecipientGrant = {
  protocol: "team-reviewed-text-v1";
  thread_id: string; turn_id: string; space_id: string; space_name: string;
  relationship_id: string; recipient_email: string; recipient_alias: string | null;
  approved_at: string; approval_expires_at: string;
};
const uuid = (v: unknown): v is string => typeof v === "string"
  && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const email = (v: unknown): v is string => typeof v === "string" && v.length <= 254
  && /^[^\s@<>\x00-\x1f\x7f]+@[^\s@<>\x00-\x1f\x7f]+\.[^\s@<>\x00-\x1f\x7f]+$/.test(v);
const alias = (v: unknown) => v === null || typeof v === "string"
  && /^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/.test(v) && !v.includes("..");
const date = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));

/** Metadata only, no payload reads or writes. Missing deployment closes send
 * affordances, but does not fail an already committed accept/decline response.
 * This projection must never substitute for the writer's live authorization. */
export async function withReviewedTextRecipients(userId: string, turns: SafeConversationTurn[]) {
  const eligible = turns.filter(t => t.can_deliver);
  const closed = () => turns.map(t => t.can_deliver ? { ...t, can_deliver: false, delivery_grant: null } : t);
  if (!eligible.length) return turns;
  if (eligible.some(t => t.status !== "accepted" || t.direction !== "inbound" || t.can_respond)) return closed();
  if (eligible.length > 50) return closed();
  let data: unknown;
  try {
    // A page must have one authorized thread. Never infer a destination from
    // a space ID or select the first member of a multi-member workspace.
    const threadId = eligible[0].thread_id;
    if (eligible.some(t => t.thread_id !== threadId)) return closed();
    data = await teamMetadataRpc<unknown>("team_reviewed_text_recipient_grants", {
      p_user_id: userId, p_thread_id: threadId, p_turn_ids: eligible.map(t => t.id),
    });
  } catch { return closed(); }
  if (!Array.isArray(data) || data.length > eligible.length) return closed();
  const grants = new Map<string, ReviewedTextRecipientGrant>();
  for (const row of data) {
    if (!row || typeof row !== "object" || Array.isArray(row)) return closed();
    const r = row as Record<string, unknown>;
    const turn = eligible.find(t => t.id === r.turn_id && t.thread_id === r.thread_id);
    if (!turn || grants.has(turn.id) || r.protocol !== "team-reviewed-text-v1"
      || !uuid(r.space_id) || !uuid(r.relationship_id) || !isSafeTeamSpaceDisplayName(r.space_name)
      || !email(r.recipient_email) || !alias(r.recipient_alias)
      || !date(r.approved_at) || !date(r.approval_expires_at) || !date(turn.responded_at)
      || Date.parse(r.approved_at) !== Date.parse(turn.responded_at)
      || Date.parse(r.approved_at) > Date.now()
      || Date.parse(r.approval_expires_at) !== Date.parse(r.approved_at) + 86_400_000
      || Date.parse(r.approval_expires_at) <= Date.now()) return closed();
    grants.set(turn.id, {
      protocol: "team-reviewed-text-v1", thread_id: turn.thread_id, turn_id: turn.id,
      space_id: r.space_id, space_name: r.space_name as string, relationship_id: r.relationship_id,
      recipient_email: r.recipient_email, recipient_alias: r.recipient_alias as string | null,
      approved_at: r.approved_at, approval_expires_at: r.approval_expires_at,
    });
  }
  return turns.map(t => t.can_deliver ? {
    ...t, can_deliver: grants.has(t.id), delivery_grant: grants.get(t.id) ?? null,
  } : t);
}
