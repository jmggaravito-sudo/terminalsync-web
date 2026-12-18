---
name: Online Store & Payments Kit
logo: /logos/ts-kit.svg
category: ecommerce
status: available
tagline: "Run your online store week — orders, stock, coupons — and check the money actually landed, without opening two dashboards."
description: "A coherent bundle for the owner of a Latin American online store selling on Tiendanube and collecting through Mercado Pago: read the week's orders and stock, launch a coupon or promotion, adjust prices and inventory, and cross-check what sold against what got paid."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: tiendanube
    reason: "Holds the store itself — orders and customers to review, stock and prices to correct, coupons and promotions to launch — so the daily questions ('what's still unpaid?', 'what's out of stock?') get answered from the store's real data and the weekend promo goes live without opening the admin panel."
  - kind: connector
    slug: mercado-pago
    reason: "Covers the money half the store admin can't see — search the payments behind the week's sales, read an order's payment status, review the notification history — so 'did I actually get paid for what I sold?' stops being a tab-switching guessing game."
  - kind: skill
    slug: doc-coauthoring
    reason: "Writes the catalog copy a new product needs before it can exist — the description drafted through outline → draft → revision from the item details you give it, instead of a rushed blurb typed straight into the admin."
---
## Who it is for

The owner of an online store in Latin America whose shop runs on Tiendanube — Nuvemshop in Brazil — and whose customers pay through Mercado Pago. Fashion, home, food, specialty retail: the recurring job this kit covers is the store week — what sold, what's still unpaid, what's running out, what promo to launch, and whether the money actually landed.

Use it when the honest current state is: checking orders and stock means opening the admin panel, payment questions mean opening Mercado Pago in another tab and eyeballing dates, and promos go up late because nobody had the hour to set them up.

## What it helps you do

The kit covers the store week as one loop — sell, collect, restock, promote:

- **Read the week**: orders filtered by status, payment, shipping or customer, and the customers behind them.
- **Fix the catalog**: correct stock and prices (up to 50 variants in one update), publish or unpublish products, organize categories.
- **Launch the promo**: a coupon — including the "first purchase only" kind — a free-shipping promotion, or an automatic promotion, set up from a sentence instead of the admin panel.
- **Check the money**: search the payments behind the week's sales, read an order's status, review the notification history — so "did I get paid?" has an answer, not a hunch.
- **Write the copy**: when a new product goes up, Doc Co-Authoring drafts the description from the item details before anything gets created.

The expected outcome: the store week runs on real data with the money checked — not on dashboard archaeology across two tabs.

## What's included

### Connectors

- **Tiendanube** — the store itself. Reads orders, customers, products, coupons, promotions, payment and shipping methods; updates stock and prices in bulk, publishes or unpublishes products, organizes categories, and creates coupons and promotions. Connects with your store's login in the browser — no API key pasted anywhere.
- **Mercado Pago** — the money of record. Searches payments and orders, reads a payment's status, and reviews the notification history Mercado Pago has been reporting. Connects with your Mercado Pago login in the browser — no API key.

### Skills

- **Doc Co-Authoring** — the catalog copy. Takes the item details you hand it and walks the product description through outline → draft → revision, keeping scope and details consistent, so what goes live reads like a written product page instead of a one-off blurb.

## How to use it

1. Install the kit and connect both connectors — two browser logins: your Tiendanube store account and your Mercado Pago account. What the agent can see and do is bounded by each account's permissions.
2. The Monday read: *"Show me the orders from the last 7 days and tell me which ones are still unpaid"* — then the stock pass: *"Which products do I have left with fewer than 5 units?"*
3. Fix what needs fixing: *"Update the stock of product 45678 to 100 units"* or a batch correction across up to 50 variants — review each write before approving; the connector does not enforce a confirmation screen on its own.
4. Launch the weekend promo: *"Create a WELCOME10 coupon with 10% off for a customer's first purchase"* or a free-shipping promotion for the category you want to push.
5. The money check: *"Search this week's payments and tell me which ones are still pending"* and *"What's the status of order 1234567890?"* — cross what Mercado Pago reports against what the store says.
6. New product: give Doc Co-Authoring the item details, review the draft, then create the product with the approved copy.

## Why these pieces belong together

Because the job lives across two systems that don't talk to each other:

- Tiendanube holds **the store of record** — what was ordered, what's in stock, what's promoted.
- Mercado Pago holds **the money of record** — what was actually paid, what's pending, what notifications came in.
- Doc Co-Authoring covers **the one writing step** the loop produces — the catalog copy a new product needs before it exists.

Reconciliation is the kit's real job: the store says three orders shipped unpaid; Mercado Pago says whether the money landed. Neither connector can answer that alone, which is why they belong in one kit instead of two separate installs. Installed separately you get a store dashboard and a payments dashboard; installed together you get the loop **read the store → fix stock and promos → check the money → write the copy for what's new**.

It is deliberately not `ecommerce-storefront`, which runs a Square storefront — physical retail with US-centered catalog and payments. And it is not the books: the P&L and the monthly owner summary are `small-business-finance`'s job; this kit stays on the store floor and the payment rail.

## Limits

- **It requires both platforms.** The store half only works if your shop runs on Tiendanube (Argentina, Mexico, Chile, Colombia — or the separate Nuvemshop endpoint in Brazil), and the money half only with a Mercado Pago account (Argentina, Brazil, Mexico, Chile, Colombia, Peru, Uruguay).
- **Mercado Pago reads and reports.** Its tools do not include charging, refunding, or moving money — refunds, disputes and cancellations happen in your Mercado Pago dashboard.
- **The Mercado Pago MCP is beta.** Its own repository says APIs and interfaces may change between versions; treat surface changes as expected.
- **Writes need your review.** Tiendanube's tool annotations help the agent decide when to ask, but there is no server-enforced confirmation screen — connecting your store is not blanket approval to change it.
- **Deletes are irreversible.** Prefer deactivating — a coupon with `valid=false`, a product unpublished — over deleting products, categories or coupons.
- **No bulk product creation.** Products are created one per call; the store's tool budget is 200 calls per 60-second window, shared by every connection to the same store.
- **It is not accounting.** The ledger, tax filings and the monthly financial summary belong to `small-business-finance` or `bookkeeping-tax-handoff` — this kit won't reconcile your books.
