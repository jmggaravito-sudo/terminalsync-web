import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type Stripe from "stripe";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  process.env.NEXT_PUBLIC_SITE_URL = "https://terminalsync.ai";
});

type Row = Record<string, unknown>;
const state = vi.hoisted(() => ({ tables: {} as Record<string, Record<string, unknown>[]>, fail: null as { code: string; message: string } | null, invoices: [] as unknown[] }));

/** Just enough of supabase-js for the calls attribution.ts makes. */
vi.mock("@/lib/supabaseAdmin", () => ({
  getSupabaseAdmin: () => ({
    from(table: string) {
      const rows = (state.tables[table] ??= []);
      const filters: ((r: Row) => boolean)[] = [];
      let action = () => rows.filter((r) => filters.every((f) => f(r)));
      const result = () => {
        if (state.fail && table === "affiliate_referrals") return { data: null, error: state.fail };
        const data = action();
        return { data, error: null };
      };
      const q = {
        select: () => q,
        limit: () => q,
        eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
        in: (k: string, v: unknown[]) => (filters.push((r) => v.includes(r[k])), q),
        maybeSingle: async () => {
          const r = result();
          return { data: r.data?.[0] ?? null, error: r.error };
        },
        update: (patch: Row) => {
          const find = action;
          action = () => find().map((r) => Object.assign(r, patch));
          return q;
        },
        upsert: async (row: Row, { onConflict }: { onConflict: string }) => {
          const old = rows.find((r) => r[onConflict] === row[onConflict]);
          if (old) Object.assign(old, row);
          else rows.push({ id: `r${rows.length}`, ...row });
          return { error: null };
        },
        insert: async (row: Row) => {
          if (rows.some((r) => r.stripe_invoice_id === row.stripe_invoice_id)) return { error: { code: "23505", message: "dup" } };
          rows.push(row);
          return { error: null };
        },
        then: (ok: (v: unknown) => unknown) => Promise.resolve(result()).then(ok),
      };
      return q;
    },
  }),
}));
vi.mock("@/lib/stripe", () => ({ siteUrl: () => "https://terminalsync.ai", stripe: { invoicePayments: { list: async () => ({ data: state.invoices }) } } }));

import { NextRequest } from "next/server";
import { GET } from "@/app/api/checkout/go/route";
import { POST as click } from "@/app/api/affiliate/click/route";
import { attributedCheckoutUrl, attributeUser, cancelCommissionForRefund, commissionFor, recordCommission } from "./attribution";
import { withTotals } from "./totals";

const STRIPE_URL = "https://checkout.stripe.com/c/pay/cs_live_1#fidabc%2F";
const invoice = (over: object = {}) =>
  ({ id: "in_1", amount_paid: 11900, total: 11900, total_excluding_tax: 10000, currency: "usd", customer: "cus_1", parent: { subscription_details: { subscription: "sub_1", metadata: { supabase_user_id: "buyer" } } }, ...over }) as unknown as Stripe.Invoice;
const referrals = () => state.tables.affiliate_referrals;
const commissions = () => state.tables.affiliate_commissions;

beforeEach(() => {
  state.fail = null;
  state.invoices = [];
  state.tables = {
    affiliate_accounts: [
      { id: "a1", user_id: "maria", affiliate_code: "tsMARIA1", status: "active" },
      { id: "a2", user_id: "pedro", affiliate_code: "tsPEDRO1", status: "active" },
      { id: "a3", user_id: "luis", affiliate_code: "tsLUIS11", status: "suspended" },
    ],
    affiliate_referrals: [],
    affiliate_commissions: [],
    subscriptions: [],
  };
});

describe("from the link to the account", () => {
  it("only a real, active code gets the 30-day cookie", async () => {
    const send = async (ref: unknown) => (await click(new Request("https://x/", { method: "POST", body: JSON.stringify({ ref }) }))).headers.get("set-cookie");
    expect(await send("tsMARIA1")).toMatch(/tsync_ref=tsMARIA1;.*Max-Age=2592000;.*HttpOnly/i);
    expect(await send("tsNADIE1")).toBeNull();
    expect(await send("tsLUIS11")).toBeNull();
    expect(await send("<script>")).toBeNull();
    expect(await send(null)).toMatch(/Max-Age=0/);
  });

  const go = (url: string, cookie?: string) => GET(new NextRequest(url, { headers: cookie ? { cookie } : {} }));

  it("links the buyer and goes to the exact Stripe address", async () => {
    const res = await go(attributedCheckoutUrl("buyer", STRIPE_URL)!, "tsync_ref=tsMARIA1");
    expect(res.headers.get("location")).toBe(STRIPE_URL);
    expect(referrals()).toMatchObject([{ affiliate_id: "a1", referred_user_id: "buyer", status: "signed_up" }]);
  });

  it("payment goes on without a cookie or when the database fails", async () => {
    const url = attributedCheckoutUrl("buyer", STRIPE_URL)!;
    expect((await go(url)).headers.get("location")).toBe(STRIPE_URL);
    state.fail = { code: "42703", message: "no column" };
    expect((await go(url, "tsync_ref=tsMARIA1")).headers.get("location")).toBe(STRIPE_URL);
    expect(referrals()).toEqual([]);
  });

  it("rejects a token that was edited", async () => {
    const res = await go(`${attributedCheckoutUrl("buyer", STRIPE_URL)}0`);
    expect(res.headers.get("location")).toBe("https://terminalsync.ai/es/checkout/cancel");
  });

  it("without an account it uses the Stripe address", () => {
    expect(attributedCheckoutUrl(undefined, STRIPE_URL)).toBe(STRIPE_URL);
  });

  it("last link wins until the first payment, and nobody refers themselves", async () => {
    expect(await attributeUser("maria", "tsMARIA1")).toBe(false);
    await attributeUser("buyer", "tsMARIA1");
    await attributeUser("buyer", "tsPEDRO1");
    expect(referrals()).toHaveLength(1);
    expect(referrals()[0].affiliate_id).toBe("a2");
    await recordCommission(invoice());
    expect(await attributeUser("buyer", "tsMARIA1")).toBe(false);
    expect(referrals()[0].affiliate_id).toBe("a2");
  });
});

describe("commissions", () => {
  it("is 30% of what was paid, without tax", () => {
    expect(commissionFor(invoice())).toBe(30);
    expect(commissionFor(invoice({ total_excluding_tax: 9700, amount_paid: 9700 }))).toBe(29.1);
    expect(commissionFor(invoice({ amount_paid: 0 }))).toBe(0);
    expect(commissionFor(invoice({ amount_paid: 5000 }))).toBe(15);
  });

  it("one per invoice, every month", async () => {
    await attributeUser("buyer", "tsMARIA1");
    await recordCommission(invoice());
    await recordCommission(invoice());
    await recordCommission(invoice({ id: "in_2" }));
    expect(commissions()).toMatchObject([{ affiliate_id: "a1", stripe_invoice_id: "in_1", amount: 30, status: "pending" }, { stripe_invoice_id: "in_2" }]);
    expect(referrals()[0]).toMatchObject({ status: "subscribed", stripe_customer_id: "cus_1" });
  });

  it("finds the account by Stripe customer when the invoice has no user", async () => {
    await attributeUser("buyer", "tsMARIA1");
    state.tables.subscriptions = [{ user_id: "buyer", stripe_customer_id: "cus_1" }];
    await recordCommission(invoice({ parent: { subscription_details: { subscription: "sub_1", metadata: {} } } }));
    expect(commissions()).toHaveLength(1);
  });

  it("nothing for customers without an affiliate or invoices without a subscription", async () => {
    await recordCommission(invoice());
    await attributeUser("buyer", "tsMARIA1");
    await recordCommission(invoice({ parent: null }));
    expect(commissions()).toEqual([]);
  });

  it("asks Stripe to retry on a database error, but not while the migration is missing", async () => {
    state.fail = { code: "57014", message: "timeout" };
    await expect(recordCommission(invoice())).rejects.toThrow(/timeout/);
    state.fail = { code: "42703", message: "no column" };
    await expect(recordCommission(invoice())).resolves.toBeUndefined();
  });

  it("a refund cancels it unless it was already paid out", async () => {
    await attributeUser("buyer", "tsMARIA1");
    await recordCommission(invoice());
    await recordCommission(invoice({ id: "in_2" }));
    commissions()[1].status = "paid";
    for (const id of ["in_1", "in_2"]) {
      state.invoices = [{ invoice: id }];
      await cancelCommissionForRefund({ id: "ch", payment_intent: "pi" } as Stripe.Charge);
    }
    expect(commissions().map((c) => c.status)).toEqual(["failed", "paid"]);
  });

  it("totals ignore cancelled commissions", () => {
    expect(withTotals({ id: "a1" }, [{ amount: "29.10", status: "paid" }, { amount: 0.01, status: "pending" }, { amount: 97, status: "failed" }])).toEqual({ id: "a1", total_earned: 29.11, total_paid: 29.1 });
  });
});

it("the migration runs twice over repeated test invoices", async () => {
  const db = new PGlite();
  await db.exec(`
    create schema auth; create table auth.users (id uuid primary key);
    create table affiliate_accounts (id uuid primary key, user_id uuid);
    create policy "users_can_update_own_affiliate_account" on affiliate_accounts for update using (true);
    create table affiliate_referrals (id int, stripe_customer_id text);
    create table affiliate_commissions (id int, invoice_id text);
    insert into affiliate_referrals values (1, null), (2, null);
    insert into affiliate_commissions values (1, 'same'), (2, 'same');`);
  const sql = readFileSync("supabase/migrations/20261228160000_affiliate_attribution.sql", "utf8");
  await db.exec(sql);
  await db.exec(sql);
  expect((await db.query("select 1 from pg_policies")).rows).toEqual([]);
  await db.exec("update affiliate_commissions set stripe_invoice_id = 'in_1' where id = 1");
  await expect(db.exec("update affiliate_commissions set stripe_invoice_id = 'in_1' where id = 2")).rejects.toThrow(/unique/);
});
