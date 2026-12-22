import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  class InvalidTeamCheckoutWebhookEventError extends Error {}
  class RetryableTeamCheckoutWebhookError extends Error {}
  return {
    constructEvent: vi.fn(),
    grantPurchasedCredits: vi.fn(),
    allocateVideoFunding: vi.fn(),
    retrieveSession: vi.fn(),
    retrieveCustomer: vi.fn(),
    teamCandidate: vi.fn(() => false),
    teamCheckoutCandidate: vi.fn(() => false),
    teamCheckoutSubscriptionCandidate: vi.fn(() => false),
    parseTeamSubscription: vi.fn(),
    syncTeamSubscription: vi.fn(),
    dispatchTeamCheckout: vi.fn(),
    InvalidTeamCheckoutWebhookEventError,
    RetryableTeamCheckoutWebhookError,
  };
});

vi.mock("@/lib/stripe", () => ({
  stripe: {
    webhooks: { constructEvent: mocks.constructEvent },
    customers: { retrieve: mocks.retrieveCustomer },
    checkout: { sessions: { retrieve: mocks.retrieveSession } },
  },
  envId: (...names: string[]) => names.map((name) => process.env[name]?.trim()).find(Boolean) ?? null,
}));

vi.mock("@/lib/email", () => ({
  sendWelcomeEmail: vi.fn(),
  sendTrialEndingEmail: vi.fn(),
  sendPaymentFailedEmail: vi.fn(),
  sendCancellationEmail: vi.fn(),
}));

vi.mock("@/lib/subscriptionsSync", () => ({
  syncSubscriptionToSupabase: vi.fn(),
  revokeSubscription: vi.fn(),
}));

vi.mock("@/lib/supabaseAdmin", () => ({
  getSupabaseAdmin: vi.fn(() => ({ rpc: mocks.allocateVideoFunding })),
}));
vi.mock("@/lib/userLang", () => ({ resolveUserLang: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/teamStripeLifecycle", () => ({
  InvalidTeamStripeEventError: class InvalidTeamStripeEventError extends Error {},
  isTeamCheckoutCandidate: mocks.teamCheckoutCandidate,
  isTeamCheckoutSubscriptionCandidate: mocks.teamCheckoutSubscriptionCandidate,
  isTeamSubscriptionCandidate: mocks.teamCandidate,
  parseTeamStripeSubscription: mocks.parseTeamSubscription,
  syncTeamStripeSubscription: mocks.syncTeamSubscription,
}));
vi.mock("@/lib/teamCheckoutWebhookDispatcher", () => ({
  dispatchTeamCheckoutWebhook: mocks.dispatchTeamCheckout,
  InvalidTeamCheckoutWebhookEventError: mocks.InvalidTeamCheckoutWebhookEventError,
  RetryableTeamCheckoutWebhookError: mocks.RetryableTeamCheckoutWebhookError,
}));

vi.mock("@/lib/aiCredits", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/aiCredits")>();
  return {
    ...actual,
    grantPurchasedCredits: mocks.grantPurchasedCredits,
  };
});

import { POST } from "./route";
import { sendCancellationEmail, sendPaymentFailedEmail, sendWelcomeEmail } from "@/lib/email";
import { revokeSubscription, syncSubscriptionToSupabase } from "@/lib/subscriptionsSync";

function creditEvent() {
  return {
    id: "evt_credit_123",
    type: "checkout.session.completed",
    livemode: true,
    data: {
      object: {
        id: "cs_credit_123",
        livemode: true,
        mode: "payment",
        url: "https://checkout.stripe.test/session",
        amount_total: 1000,
        currency: "usd",
        payment_status: "paid",
        payment_intent: "pi_credit_123",
        metadata: {
          source: "terminalsync_credits",
          supabase_user_id: "user-verified",
          credit_amount_cents: "1000",
          credit_amount_micros: "10000000",
          rail: "stripe",
        } as Record<string, string>,
      },
    },
  };
}

function genericSubscriptionEvent(livemode = true) {
  return {
    id: "evt_subscription_123",
    type: "customer.subscription.updated",
    livemode,
    data: {
      object: {
        id: "sub_generic_123",
        livemode,
        metadata: {},
      },
    },
  };
}

function signedRequest() {
  return new Request("https://terminalsync.ai/api/webhooks/stripe", {
    method: "POST",
    headers: { "stripe-signature": "signed" },
    body: "raw-body",
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  delete process.env.VIDEO_EXCLUSIVE_FUNDING_ENABLED;
  delete process.env.TEAM_FEATURE_ENABLED;
  delete process.env.TEAM_PAID_CHECKOUT_ENABLED;
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  mocks.constructEvent.mockReturnValue(creditEvent());
  mocks.grantPurchasedCredits.mockResolvedValue(undefined);
  mocks.allocateVideoFunding.mockImplementation(async (name: string) =>
    name === "reconcile_video_exclusive_checkout"
      ? { data: true, error: null }
      : { data: { allocationId: "allocation-1" }, error: null },
  );
  mocks.retrieveSession.mockImplementation(async (id: string) => ({ ...creditEvent().data.object, id }));
  mocks.teamCandidate.mockReturnValue(false);
  mocks.teamCheckoutCandidate.mockReturnValue(false);
  mocks.teamCheckoutSubscriptionCandidate.mockReturnValue(false);
  mocks.parseTeamSubscription.mockReturnValue({ userId: "user-verified", subscriptionId: "sub_team_123" });
  mocks.syncTeamSubscription.mockResolvedValue(undefined);
  mocks.dispatchTeamCheckout.mockResolvedValue("completed");
});

afterEach(() => {
  delete process.env.STRIPE_WEBHOOK_SECRET;
  delete process.env.STRIPE_TEST_WEBHOOK_SECRET;
  delete process.env.TEAM_FEATURE_ENABLED;
  delete process.env.TEAM_PAID_CHECKOUT_ENABLED;
});

describe("Stripe credit payment webhook", () => {
  it("grants only a paid package with verified amount and metadata", async () => {
    const res = await POST(signedRequest());

    expect(res.status).toBe(200);
    expect(mocks.grantPurchasedCredits).toHaveBeenCalledWith(expect.objectContaining({
      userId: "user-verified",
      amountMicros: 10_000_000,
      providerPaymentId: "pi_credit_123",
      idempotencyKey: "stripe:cs_credit_123",
    }));
  });

  it("honors the checkout-persisted general purpose even if video funding is enabled later", async () => {
    const event = creditEvent();
    event.data.object.metadata.credit_funding_purpose = "general";
    mocks.constructEvent.mockReturnValue(event);
    process.env.VIDEO_EXCLUSIVE_FUNDING_ENABLED = "1";

    const res = await POST(signedRequest());

    expect(res.status).toBe(200);
    expect(mocks.grantPurchasedCredits).toHaveBeenCalledOnce();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
  });

  it("fails closed for an unknown checkout purpose instead of granting general credits", async () => {
    const event = creditEvent();
    event.data.object.metadata.credit_funding_purpose = "unrecognized";
    mocks.constructEvent.mockReturnValue(event);

    const res = await POST(signedRequest());

    expect(res.status).toBe(500);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
  });

  it("returns 500 so Stripe retries when the paid balance cannot be granted", async () => {
    mocks.grantPurchasedCredits.mockRejectedValueOnce(new Error("database unavailable"));

    const res = await POST(signedRequest());

    expect(res.status).toBe(500);
    expect(await res.json()).toMatchObject({ received: false });
  });

  it("rejects metadata that names the Mercado Pago rail", async () => {
    const event = creditEvent();
    event.data.object.metadata.rail = "mercadopago";
    mocks.constructEvent.mockReturnValue(event);

    const res = await POST(signedRequest());

    expect(res.status).toBe(500);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
  });

  it("fails closed for an exclusive purpose while the feature flag is off", async () => {
    const event = creditEvent();
    event.data.object.metadata.credit_funding_purpose = "video-exclusive";
    event.data.object.metadata.video_funding_issuer_id = "issuer-not-configured";
    mocks.constructEvent.mockReturnValue(event);
    delete process.env.VIDEO_EXCLUSIVE_FUNDING_ENABLED;

    const res = await POST(signedRequest());

    expect(res.status).toBe(500);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
  });

  it("ignores a signed test-mode exclusive event without granting either balance", async () => {
    const event = creditEvent();
    event.livemode = false;
    event.data.object.livemode = false;
    event.data.object.metadata.credit_funding_purpose = "video-exclusive";
    event.data.object.metadata.video_funding_issuer_id = "issuer-not-configured";
    mocks.constructEvent.mockReturnValue(event);
    process.env.VIDEO_EXCLUSIVE_FUNDING_ENABLED = "1";

    const res = await POST(signedRequest());

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ received: true, ignored: "test_credit_event" });
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
  });

  it("rejects mismatched Stripe event and checkout livemode", async () => {
    const event = creditEvent();
    event.data.object.livemode = false;
    mocks.constructEvent.mockReturnValue(event);

    const res = await POST(signedRequest());

    expect(res.status).toBe(400);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
  });

  it("routes a live-signed exclusive event even when the paid session has no active Checkout URL", async () => {
    const event = creditEvent();
    event.livemode = true;
    event.data.object.metadata.credit_funding_purpose = "video-exclusive";
    event.data.object.metadata.video_funding_issuer_id = "enrolled-issuer";
    event.data.object.metadata.video_funding_destination = "ledger-prod-7";
    event.data.object.metadata.video_exclusive_checkout_quote_id = "opaque-provider-quote";
    event.data.object.metadata.video_exclusive_checkout_request_hash = "a".repeat(64);
    mocks.constructEvent.mockReturnValue(event);
    mocks.retrieveSession.mockResolvedValue({ ...event.data.object, url: null });
    process.env.VIDEO_EXCLUSIVE_FUNDING_ENABLED = "true";
    process.env.VIDEO_FUNDING_SOURCE_ISSUER = "enrolled-issuer";
    process.env.VIDEO_FUNDING_SOURCE_DESTINATION = "ledger-prod-7";

    const res = await POST(signedRequest());

    expect(res.status).toBe(200);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).toHaveBeenCalledWith("allocate_video_exclusive_funding_pinned", {
      p_signature_verified_live: true,
      p_event_livemode: true,
      p_source_event_id: "evt_credit_123",
      p_provider_payment_id: "pi_credit_123",
      p_account_id: "user-verified",
      p_issuer_id: "enrolled-issuer",
      p_destination: "ledger-prod-7",
      p_quote_id: "opaque-provider-quote",
      p_request_hash: "a".repeat(64),
      p_checkout_session_id: "cs_credit_123",
      p_purpose: "video-exclusive",
      p_currency: "USD",
      p_amount_micros: 10_000_000,
    });
  });

  it("fails closed if a test signing secret verifies an event claiming live mode", async () => {
    const event = creditEvent();
    event.data.object.metadata.credit_funding_purpose = "video-exclusive";
    event.data.object.metadata.video_funding_issuer_id = "enrolled-issuer";
    mocks.constructEvent.mockImplementation((_raw, _signature, secret) => {
      if (secret === "whsec_live") throw new Error("wrong secret");
      return event;
    });
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_live";
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "whsec_test";
    process.env.VIDEO_EXCLUSIVE_FUNDING_ENABLED = "1";

    const res = await POST(signedRequest());

    expect(res.status).toBe(400);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
  });

  it("rejects a test-secret signature claiming live mode before general credit grant", async () => {
    const event = creditEvent();
    event.data.object.metadata.credit_funding_purpose = "general";
    mocks.constructEvent.mockImplementation((_raw, _signature, secret) => {
      if (secret === "whsec_live") throw new Error("wrong secret");
      return event;
    });
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_live";
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "whsec_test";

    const res = await POST(signedRequest());

    expect(res.status).toBe(400);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
  });
});

// Keep #411's completed and delayed-payment test-mode regressions when #423
// supersedes it; no provider or database calls are made by these tests.
describe("general-credit environment boundary (#411)", () => {
  it.each(["checkout.session.completed", "checkout.session.async_payment_succeeded"])(
    "never grants general funds for a test event: %s", async type => {
      const event = creditEvent();
      event.type = type;
      event.livemode = false;
      event.data.object.livemode = false;
      mocks.constructEvent.mockReturnValue(event);
      const r = await POST(signedRequest());
      expect(r.status).toBe(200);
      expect(await r.json()).toEqual({ received: true, ignored: "test_credit_event" });
      expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
      expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
    });
  it("refuses live general credits when live and test signing secrets are equal", async () => {
    process.env.STRIPE_WEBHOOK_SECRET = "same-private-fixture";
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "same-private-fixture";
    expect((await POST(signedRequest())).status).toBe(400);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
  });
  it("refuses live general credits when only the test signing secret exists", async () => {
    delete process.env.STRIPE_WEBHOOK_SECRET;
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "only-test-fixture";
    expect((await POST(signedRequest())).status).toBe(400);
    expect(mocks.grantPurchasedCredits).not.toHaveBeenCalled();
  });
});

describe("generic Stripe webhook environment boundary", () => {
  it.each([
    "customer.subscription.created",
    "customer.subscription.updated",
    "customer.subscription.deleted",
  ])("ignores a signed test-mode generic subscription event without changing access: %s", async type => {
    const event = genericSubscriptionEvent(false);
    event.type = type;
    mocks.constructEvent.mockReturnValue(event);

    const response = await POST(signedRequest());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ received: true, ignored: "test_event" });
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });

  it("rejects a claimed-live generic event signed only with the test secret", async () => {
    const event = genericSubscriptionEvent(true);
    mocks.constructEvent.mockImplementation((_raw, _signature, secret) => {
      if (secret === "whsec_live") throw new Error("wrong secret");
      return event;
    });
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_live";
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "whsec_test";

    const response = await POST(signedRequest());

    expect(response.status).toBe(400);
    const { syncSubscriptionToSupabase } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
  });

  it("continues syncing a live generic subscription verified with the live secret", async () => {
    const event = genericSubscriptionEvent(true);
    mocks.constructEvent.mockReturnValue(event);

    const response = await POST(signedRequest());

    expect(response.status).toBe(200);
    const { syncSubscriptionToSupabase } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).toHaveBeenCalledWith(event.data.object);
  });

  it("rejects a generic event whose livemode is not a boolean", async () => {
    const event = genericSubscriptionEvent(true);
    event.livemode = "live" as unknown as boolean;
    mocks.constructEvent.mockReturnValue(event);

    const response = await POST(signedRequest());

    expect(response.status).toBe(400);
    const { syncSubscriptionToSupabase } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
  });
});

describe("Team Stripe webhook isolation", () => {
  function teamSubscriptionEvent(livemode = true) {
    return {
      id: "evt_team_123",
      type: "customer.subscription.updated",
      livemode,
      data: { object: { id: "sub_team_123", livemode, metadata: { plan: "team" } as Record<string, string> } },
    };
  }

  it("sends a legacy Team subscription without checkout markers only through the additive Team adapter", async () => {
    const event = teamSubscriptionEvent();
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(200);
    expect(mocks.parseTeamSubscription).toHaveBeenCalledWith(event);
    expect(mocks.syncTeamSubscription).toHaveBeenCalledWith({
      userId: "user-verified",
      subscriptionId: "sub_team_123",
    });
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });

  it.each([
    ["partial intent", "team_checkout_intent_id", "intent-partial"],
    ["malformed seats", "team_checkout_seats", "not-a-seat-count"],
    ["empty idempotency", "team_checkout_idempotency_key", ""],
    ["undefined owner", "team_checkout_owner_user_id", undefined],
  ])("returns 503 before legacy Team sync for a %s checkout marker", async (_label, key, value) => {
    const event = teamSubscriptionEvent();
    event.data.object.metadata[key] = value as string;
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCheckoutSubscriptionCandidate.mockReturnValue(true);
    mocks.teamCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      received: false,
      error: "Team checkout fulfillment is not enabled",
    });
    expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.dispatchTeamCheckout).not.toHaveBeenCalled();
    expect(mocks.retrieveSession).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });

  it("acknowledges a durable reconciliation_required result without granting or revoking access", async () => {
    const event = teamSubscriptionEvent();
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCandidate.mockReturnValue(true);
    mocks.syncTeamSubscription.mockResolvedValueOnce("reconciliation_required");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await POST(signedRequest());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ received: true });
    expect(errorSpy).toHaveBeenCalledWith(
      "[stripe] Team subscription requires reconciliation; access remains fail-closed",
      { eventId: event.id, subscriptionId: "sub_team_123" },
    );
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("ignores signed test-mode Team events without writing production entitlements", async () => {
    const event = teamSubscriptionEvent(false);
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ignored: "test_team_event" });
    expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
  });

  it("rejects a live Team entitlement event that verifies only with the test webhook secret", async () => {
    const event = teamSubscriptionEvent(true);
    mocks.constructEvent.mockImplementation((_raw, _signature, secret) => {
      if (secret === "whsec_live") throw new Error("wrong secret");
      return event;
    });
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_live";
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "whsec_test";
    mocks.teamCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      received: false,
      error: "Team entitlement requires a live webhook signature",
    });
    expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });

  it("rejects invalid Team metadata before invoking the service-role adapter", async () => {
    const event = teamSubscriptionEvent();
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCandidate.mockReturnValue(true);
    const { InvalidTeamStripeEventError } = await import("@/lib/teamStripeLifecycle");
    mocks.parseTeamSubscription.mockImplementation(() => {
      throw new InvalidTeamStripeEventError("Team Stripe metadata contract mismatch");
    });

    const response = await POST(signedRequest());

    expect(response.status).toBe(400);
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });

  it.each([
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded",
    "checkout.session.expired",
    "checkout.session.async_payment_failed",
  ])("returns 503 before any dispatcher, provider, or database call for gated Team Checkout Session %s", async (type) => {
    const event = {
      id: "evt_team_checkout",
      type,
      livemode: true,
      data: { object: { id: "cs_team", metadata: { plan: "team" } } },
    };
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCheckoutCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(503);
    expect(mocks.dispatchTeamCheckout).not.toHaveBeenCalled();
    expect(mocks.retrieveSession).not.toHaveBeenCalled();
    expect(mocks.allocateVideoFunding).not.toHaveBeenCalled();
    const { sendWelcomeEmail } = await import("@/lib/email");
    expect(sendWelcomeEmail).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
  });

  it.each([
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded",
    "checkout.session.expired",
    "checkout.session.async_payment_failed",
  ])("dispatches the signed Team Checkout Session lifecycle %s without generic fulfillment", async (type) => {
    process.env.TEAM_FEATURE_ENABLED = "1";
    process.env.TEAM_PAID_CHECKOUT_ENABLED = "1";
    const event = {
      id: `evt_${type.replaceAll(".", "_")}`,
      type,
      livemode: true,
      data: { object: { id: "cs_team", livemode: true, metadata: { plan: "team" } } },
    };
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCheckoutCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(200);
    expect(mocks.dispatchTeamCheckout).toHaveBeenCalledWith(event);
    expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
    const { sendWelcomeEmail } = await import("@/lib/email");
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(sendWelcomeEmail).not.toHaveBeenCalled();
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });

  it.each(["customer.subscription.updated", "customer.subscription.deleted"])(
    "routes later Team Checkout lifecycle %s only through the dedicated finalizer",
    async (type) => {
      process.env.TEAM_FEATURE_ENABLED = "1";
      process.env.TEAM_PAID_CHECKOUT_ENABLED = "1";
      const event = teamSubscriptionEvent();
      event.type = type;
      event.data.object.metadata.team_checkout_intent_id = "intent-route-bound";
      mocks.constructEvent.mockReturnValue(event);
      mocks.teamCheckoutSubscriptionCandidate.mockReturnValue(true);
      mocks.teamCandidate.mockReturnValue(true);

      const response = await POST(signedRequest());

      expect(response.status).toBe(200);
      expect(mocks.dispatchTeamCheckout).toHaveBeenCalledWith(event);
      expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
      expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
      const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
      expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
      expect(revokeSubscription).not.toHaveBeenCalled();
    },
  );

  it("rejects malformed route metadata without falling through to Team, Pro, or Max handlers", async () => {
    process.env.TEAM_FEATURE_ENABLED = "1";
    process.env.TEAM_PAID_CHECKOUT_ENABLED = "1";
    const event = teamSubscriptionEvent();
    event.data.object.metadata.team_checkout_owner_user_id = "";
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCheckoutSubscriptionCandidate.mockReturnValue(true);
    mocks.teamCandidate.mockReturnValue(true);
    mocks.dispatchTeamCheckout.mockRejectedValueOnce(
      new mocks.InvalidTeamCheckoutWebhookEventError("bad route metadata"),
    );

    const response = await POST(signedRequest());

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      received: false,
      error: "Team checkout fulfillment payload is invalid",
    });
    expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
    const { syncSubscriptionToSupabase, revokeSubscription } = await import("@/lib/subscriptionsSync");
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });

  it("does not dispatch signed test-mode route events even when the explicit paid gate is on", async () => {
    process.env.TEAM_FEATURE_ENABLED = "1";
    process.env.TEAM_PAID_CHECKOUT_ENABLED = "1";
    const event = teamSubscriptionEvent(false);
    event.data.object.metadata.team_checkout_intent_id = "intent-route-bound";
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCheckoutSubscriptionCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ received: true, ignored: "test_team_checkout_event" });
    expect(mocks.dispatchTeamCheckout).not.toHaveBeenCalled();
    expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
  });

  it("requires a proven live signature before dispatching a live route-bound Team event", async () => {
    process.env.TEAM_FEATURE_ENABLED = "1";
    process.env.TEAM_PAID_CHECKOUT_ENABLED = "1";
    const event = teamSubscriptionEvent(true);
    event.data.object.metadata.team_checkout_intent_id = "intent-route-bound";
    mocks.constructEvent.mockImplementation((_raw, _signature, secret) => {
      if (secret === "whsec_live") throw new Error("wrong secret");
      return event;
    });
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_live";
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "whsec_test";
    mocks.teamCheckoutSubscriptionCandidate.mockReturnValue(true);

    const response = await POST(signedRequest());

    expect(response.status).toBe(400);
    expect(mocks.dispatchTeamCheckout).not.toHaveBeenCalled();
    expect(mocks.parseTeamSubscription).not.toHaveBeenCalled();
    expect(mocks.syncTeamSubscription).not.toHaveBeenCalled();
  });

  it("asks Stripe to retry if the Team RPC is unavailable", async () => {
    const event = teamSubscriptionEvent();
    mocks.constructEvent.mockReturnValue(event);
    mocks.teamCandidate.mockReturnValue(true);
    mocks.syncTeamSubscription.mockRejectedValueOnce(new Error("RPC missing"));

    const response = await POST(signedRequest());

    expect(response.status).toBe(500);
  });
});

describe("retired Voice Studio", () => {
  it.each([
    ["checkout.session.completed", { metadata: { business: "voice-studio" }, customer_details: { email: "a@example.com" } }],
    ["customer.subscription.created", { metadata: { business: "voice-studio" } }],
    ["customer.subscription.updated", { metadata: { business: "voice-studio" } }],
    ["customer.subscription.deleted", { metadata: { business: "voice-studio" } }],
    ["invoice.payment_failed", { parent: { subscription_details: { metadata: { business: "voice-studio" } } }, customer: "cus_1" }],
  ])("ignores a late %s event", async (type, object) => {
    const event = genericSubscriptionEvent();
    mocks.constructEvent.mockReturnValue({ ...event, type, data: { object: { ...event.data.object, ...object } } });
    expect((await POST(signedRequest())).status).toBe(200);
    expect(sendWelcomeEmail).not.toHaveBeenCalled();
    expect(sendPaymentFailedEmail).not.toHaveBeenCalled();
    expect(sendCancellationEmail).not.toHaveBeenCalled();
    expect(syncSubscriptionToSupabase).not.toHaveBeenCalled();
    expect(revokeSubscription).not.toHaveBeenCalled();
  });
});
