/** The personal link a creator gets from the prospects board. Opening the
 *  account through it is what ties the affiliate to the prospect. */
export function inviteUrl(prospectId: string | number, language: string | null | undefined): string {
  return `https://terminalsync.ai/${/^en/i.test(language ?? "") ? "en" : "es"}/affiliate?inv=${prospectId}`;
}

export function isInvite(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

/** What the board knows about a creator's affiliate account. */
export interface AffiliateProgress {
  prospect_id: string;
  /** Customer payments that earned a commission. */
  payments: number;
  earned: number;
}

export type AffiliateStage = "sin_invitar" | "invitado" | "registrado" | "ventas";

export function affiliateStage(prospectId: string, contacts: { direction: string; message: string }[], progress: AffiliateProgress | null): AffiliateStage {
  if (progress) return progress.payments > 0 ? "ventas" : "registrado";
  return contacts.some((c) => c.direction === "enviado" && c.message.includes(`inv=${prospectId}`)) ? "invitado" : "sin_invitar";
}
