---
name: Store Promotion Kit
logo: /logos/ts-kit.svg
category: ecommerce
status: available
tagline: "Plan the offer, set up the coupon and promotion natively, prep the catalog, and brief the team — a store promotion run end to end."
description: "A coherent ecommerce bundle for the owner of a Tiendanube or Nuvemshop store who runs promotions: decide the offer in a written brief, set up the coupon and the promotion with the store's own tools, adjust the stock and prices of the products in it, watch the orders it brings, and tell the team what's live and until when."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: tiendanube
    reason: "It is where the promotion actually lives and runs: it creates the coupon (code, discount, first-purchase condition), sets up automatic and free-shipping promotions, adjusts stock and prices for the products in the offer, publishes or unpublishes them, and reads the orders the promotion generates — all against the store's real data, with the store account login instead of an API key."
  - kind: skill
    slug: doc-coauthoring
    reason: "Turns 'let's do a 15% off this weekend' into the brief that makes the promotion deliberate: dates, which products, the discount, the margin floor it shouldn't cross, the coupon code and its conditions. The brief is the reference the store setup and the team announcement are checked against, instead of a discount decided in a chat message."
  - kind: skill
    slug: internal-comms
    reason: "A promotion creates questions the team has to answer identically — does it stack with another offer, until when, why did my coupon fail. It drafts the internal brief: what's live, dates, terms, what doesn't combine, what to tell a customer at checkout."
---
## Who it is for

The owner of a store on Tiendanube or Nuvemshop — the ecommerce platform across Latin America (Argentina, Mexico, Chile, Colombia; Brazil as Nuvemshop) — who runs promotions regularly: a weekend discount, a first-purchase coupon for new customers, free shipping for a campaign.

Use it when the recurring job is *"this month's promo"* and today it happens by half-remembering which coupon was created, adjusting prices by hand, and answering the same "does it stack?" question five times.

## What it helps you do

This kit covers the loop of one promotion, from decision to follow-through:

- **Decide it on paper first**: a short brief — dates, products, discount, margin floor, coupon code and conditions — instead of a number improvised in a chat.
- **Set it up in the store**: create the coupon (percentage off, first-purchase condition if it targets new customers) and the promotion — automatic or free shipping — with the store's own tools.
- **Prep the catalog behind it**: adjust stock and prices for the products in the offer and make sure they're published, so the promo doesn't sell something that's out of stock or mispriced.
- **Watch what it brings**: list the orders the promotion generated, spot what needs restocking while the campaign is still live.
- **Brief the team**: what's live, until when, what combines with what, and the answer to the coupon question before customers start asking.

The expected outcome: a promotion that's set up once, correctly, with the team briefed — instead of a weekend spent fixing prices and answering repeated questions.

## What's included

### Connectors

- **Tiendanube** — the store's admin, reachable in plain language. It reads products, stock, orders and customers, and it does the setup work a promotion needs: create and update coupons (including a first-purchase condition), create automatic and free-shipping promotions, update stock and prices in bulk, publish or unpublish products, and organize categories. It connects with the store account login in the browser — one connection maps to one store, no API key pasted.

### Skills

- **Doc Co-authoring** — the brief that precedes the setup. Takes the offer from idea to a written one-pager (dates, products, discount, margin floor, coupon conditions) across a draft and a revision, and it's the document the store changes get checked against.
- **Internal Comms** — the team-facing half. Drafts the internal brief for the live promotion — what's running, dates, terms, what doesn't stack, and the answer customers get when a coupon doesn't apply — so the whole team answers the same way.

## How to use it

1. Install the kit and connect your store with the store account login — a browser authorization, one connection per store.
2. Write the brief with Doc Co-authoring: dates, the products in the offer, the discount, the margin floor, the coupon code and whether it's first-purchase only.
3. Set it up through the connector: *"Create a WELCOME10 coupon with 10% off for a customer's first purchase"* and *"Set up a free-shipping promotion for these products through Sunday."* Each change happens against your real store — review and approve the specific action before it runs.
4. Prep the catalog: *"Update stock and prices for these products"* and make sure the promo products are published. The connector adjusts up to 50 variants in one call.
5. Once it's live: *"Show me the orders from the last 7 days"* — catch the products that need restocking while the campaign still matters.
6. Close the loop with Internal Comms: the team's brief — what's live, terms, what doesn't combine, and the answer to "why didn't my coupon work?"

## Why these pieces belong together

The kit follows the loop of a promotion, not a pile of ecommerce tools:

- Tiendanube carries **the setup and the results** — the coupon and promotion tools, the stock and prices behind the offer, and the orders that show whether it worked.
- Doc Co-authoring makes the offer **deliberate before it's live** — the brief is what the setup is checked against, so the discount doesn't cross the margin you can't afford.
- Internal Comms makes the promotion **survivable for the team** — one brief instead of five different answers about stacking and expiry.

Installed separately, the coupon gets created without a written decision behind it, prices get adjusted by hand, and the team learns the terms from customer questions. Installed together, one path covers it: **write the brief → set up coupon and promotion → prep the catalog → watch orders → brief the team.**

This kit is distinct from the Ecommerce Storefront Kit: that one covers the daily running of a Square store — sales and stock checks, copy for a new product line, staff alignment. This one covers the promotion campaign itself on Tiendanube/Nuvemshop, anchored on coupon and promotion actions those stores handle natively (Square's connector is a generic API bridge with no structured coupon or promotion setup), for a Latin American merchant audience.

## Limits

- **It requires Tiendanube or Nuvemshop.** Stores in Argentina, Mexico, Chile and Colombia connect through the Tiendanube endpoint the connector ships; Brazilian stores run on the Nuvemshop twin address, documented in the connector's technical section. There is no equivalent anchor for another ecommerce platform.
- **One connection is one store**, and what the agent can see or do is bounded by that store account's permissions.
- **Writes need your explicit approval, one by one.** Coupons, promotions, and stock/price changes run against the real store; the official docs describe tool annotations that help agents decide when to ask, not a server-enforced confirmation screen. Connecting the store is not blanket approval.
- **Deletions are irreversible.** The kit's workflow deactivates instead — coupons are disabled with `valid: false` and promotions with `published: false` — which is also what the official documentation recommends; it does not include bulk product deletion.
- **Rate limit: 200 calls per minute per store**, shared across connections to the same store.
- **It doesn't run ads or post to social networks.** The promotion lives in the store; announcing it on social or paid channels is outside this kit (and its creative brief for ads would be a different kit's job).
- **It doesn't decide the strategy.** The discount, the dates and the products are yours to choose; the kit records them in the brief and executes the setup, it doesn't forecast demand or pick winners.
