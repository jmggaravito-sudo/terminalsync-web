import type Stripe from "stripe";
import { siteUrl, stripe } from "@/lib/stripe";
import { signToken, verifyToken } from "@/lib/signedTokens";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * Who referred a customer, and what they earn.
 *
 *  1. /?ref=CODE        -> /api/affiliate/click stores the code in a 30-day cookie.
 *  2. The account is created inside the app, where that cookie does not exist.
 *     Paying always opens the browser, so checkout goes through
 *     /api/checkout/go, which reads the cookie and links the account.
 *  3. invoice.paid      -> one pending commission per invoice.
 */

export const REF_COOKIE = "tsync_ref";
export const REF_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;
/** Published terms: 30% of the net amount, for as long as the customer pays. */
export const COMMISSION_RATE = 0.3;
/** Stripe Checkout sessions live 24 hours. */
const CHECKOUT_TTL_SECONDS = 24 * 60 * 60;

export function isRefCode(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{4,40}$/.test(value);
}

/** The migration may land after the deploy; until then there is nothing to link. */
function schemaMissing(error: { code?: string }): boolean {
  return ["42703", "42P01", "PGRST204", "PGRST205"].includes(error.code ?? "");
}

export async function findActiveAffiliate(code: string): Promise<{ id: string; user_id: string } | null> {
  const db = getSupabaseAdmin();
  if (!db) return null;
  const { data, error } = await db
    .from("affiliate_accounts")
    .select("id, user_id")
    .eq("affiliate_code", code)
    .in("status", ["active", "approved"])
    .maybeSingle();
  if (error) throw new Error(`affiliate lookup failed: ${error.message}`);
  return data;
}

/** Sends the buyer through our own domain before Stripe. Falls back to the
 *  Stripe URL itself: attribution must never block a payment. */
export function attributedCheckoutUrl(userId: string | undefined, checkoutUrl: string | null): string | null {
  if (!userId || !checkoutUrl) return checkoutUrl;
  try {
    const token = signToken(JSON.stringify({ userId, to: checkoutUrl }), "checkout", CHECKOUT_TTL_SECONDS);
    return `${siteUrl().replace(/\/+$/, "")}/api/checkout/go?t=${token}`;
  } catch {
    return checkoutUrl;
  }
}

export function readCheckoutToken(token: string | null): { userId: string; to: string } | null {
  const sub = verifyToken(token, "checkout");
  return sub ? (JSON.parse(sub) as { userId: string; to: string }) : null;
}

/** Links an account to the affiliate of the last link opened before paying.
 *  Once the account has paid, the link no longer changes. */
export async function attributeUser(userId: string, code: string): Promise<boolean> {
  const db = getSupabaseAdmin();
  if (!db) return false;
  const affiliate = await findActiveAffiliate(code);
  if (!affiliate || affiliate.user_id === userId) return false;

  const existing = await db.from("affiliate_referrals").select("status").eq("referred_user_id", userId).maybeSingle();
  if (existing.error) throw new Error(`referral lookup failed: ${existing.error.message}`);
  if (existing.data && existing.data.status !== "signed_up") return false;

  const { error } = await db.from("affiliate_referrals").upsert(
    { affiliate_id: affiliate.id, referral_code: code, referred_user_id: userId, signed_up_at: new Date().toISOString(), status: "signed_up" },
    { onConflict: "referred_user_id" },
  );
  if (error) throw new Error(`referral save failed: ${error.message}`);
  return true;
}

/** 30% of what was paid, without tax, in dollars. */
export function commissionFor(invoice: Pick<Stripe.Invoice, "amount_paid" | "total" | "total_excluding_tax">): number {
  const netCents = Math.min(invoice.total_excluding_tax ?? invoice.total, invoice.amount_paid);
  return netCents > 0 ? Math.round(netCents * COMMISSION_RATE) / 100 : 0;
}

/** Throws when the commission could not be saved, so Stripe retries. */
export async function recordCommission(invoice: Stripe.Invoice): Promise<void> {
  const details = invoice.parent?.subscription_details;
  const db = getSupabaseAdmin();
  if (!db || !invoice.id || !details) return;
  const amount = commissionFor(invoice);
  if (amount === 0) return;

  const customerId = typeof invoice.customer === "string" ? invoice.customer : (invoice.customer?.id ?? null);
  let userId: string | null = details.metadata?.supabase_user_id ?? null;
  if (!userId && customerId) {
    const sub = await db.from("subscriptions").select("user_id").eq("stripe_customer_id", customerId).limit(1).maybeSingle();
    if (sub.error) throw new Error(`subscription lookup failed: ${sub.error.message}`);
    userId = sub.data?.user_id ?? null;
  }
  if (!userId) return;

  const referral = await db
    .from("affiliate_referrals")
    .select("id, affiliate_id, affiliate_accounts(status)")
    .eq("referred_user_id", userId)
    .maybeSingle();
  if (referral.error) {
    if (schemaMissing(referral.error)) {
      console.error("[affiliates] migration 20261228160000 is not applied; commissions are off");
      return;
    }
    throw new Error(`referral lookup failed: ${referral.error.message}`);
  }
  if (!referral.data) return;
  const account = referral.data.affiliate_accounts as unknown as { status: string } | null;
  if (account?.status === "suspended") return;
  if (invoice.currency !== "usd") {
    console.error("[affiliates] invoice is not in USD, review by hand", { invoice: invoice.id, currency: invoice.currency });
    return;
  }

  const subscriptionId = typeof details.subscription === "string" ? details.subscription : details.subscription.id;
  const { error } = await db.from("affiliate_commissions").insert({
    affiliate_id: referral.data.affiliate_id,
    stripe_invoice_id: invoice.id,
    stripe_subscription_id: subscriptionId,
    stripe_customer_id: customerId,
    amount,
    status: "pending",
  });
  // 23505: Stripe sent the same invoice again.
  if (error && error.code !== "23505") throw new Error(`commission save failed: ${error.message}`);

  const updated = await db.from("affiliate_referrals").update({ status: "subscribed", stripe_customer_id: customerId }).eq("id", referral.data.id);
  if (updated.error) throw new Error(`referral update failed: ${updated.error.message}`);
}

/** A full refund cancels the commission, unless it was already paid out. */
export async function cancelCommissionForRefund(charge: Stripe.Charge): Promise<void> {
  const db = getSupabaseAdmin();
  const paymentIntent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!db || !stripe || !paymentIntent) return;
  try {
    const payments = await stripe.invoicePayments.list({ payment: { type: "payment_intent", payment_intent: paymentIntent }, limit: 1 });
    const invoice = payments.data[0]?.invoice;
    if (!invoice) return;
    const { error } = await db
      .from("affiliate_commissions")
      .update({ status: "failed" })
      .eq("stripe_invoice_id", typeof invoice === "string" ? invoice : invoice.id)
      .in("status", ["pending", "approved"]);
    if (error && !schemaMissing(error)) throw new Error(error.message);
  } catch (err) {
    console.error("[affiliates] refund not applied to the commission, review by hand", { charge: charge.id, err: err instanceof Error ? err.message : err });
  }
}
