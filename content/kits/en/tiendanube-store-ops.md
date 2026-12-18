---
name: Tiendanube Store Ops Kit
logo: /logos/ts-kit.svg
category: ecommerce
status: available
tagline: "Run the week on your store: orders, stock, coupons, and the payments behind them — then write down what changed."
description: "A coherent ecommerce bundle for the Latin American store owner running on Tiendanube: review the week's orders and the unpaid ones, fix stock and prices, set up the coupon or promotion, verify against Mercado Pago what actually got paid, and record the week in a store review note."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: tiendanube
    reason: "The store itself: orders filtered by payment and fulfillment status, stock and price updates across up to 50 variants, products, categories, coupons and promotions — the levers of the week's operations, against your store's real data."
  - kind: connector
    slug: mercado-pago
    reason: "The money behind the orders: search payments and orders, see which are still pending, and read the notification history — so 'unpaid' in the store admin can be checked against what actually settled in the payment account."
  - kind: skill
    slug: doc-coauthoring
    reason: "Turns the week's numbers into a store review note — what sold, what ran out, which coupons worked, what to change — kept across weeks, so the next review starts from the last one instead of from zero."
---
## Who it is for

The owner or operator of an online store on Tiendanube — Argentina, Mexico, Chile, or Colombia (Nuvemshop in Brazil) — who also collects payments through Mercado Pago. The recurring job this kit covers is the weekly store review: what came in, what's stuck, what ran out, what to promote, and what actually got paid.

Use it when the week's questions are *"which orders haven't been paid?"*, *"what am I running out of?"*, *"did the coupon work?"* — and the answers today mean opening the admin panel, the payment account, and a spreadsheet separately.

## What it helps you do

The kit covers the weekly store loop, from the numbers to the decisions:

- **See the week**: orders filtered by status, payment, and fulfillment; which ones are still unpaid; which products are low on stock.
- **Fix what's off**: update stock and prices (up to 50 variants at once), publish or unpublish a product, adjust categories.
- **Set up the promo**: create the coupon (percentage, fixed amount, free shipping, or first-purchase only) or the automatic promotion, and check what's active.
- **Check the money**: look up the payments behind the orders in Mercado Pago — which are approved, which are still pending — and read the notification history for what the platform reported.
- **Record the week**: a store review note with what sold, what ran out, which coupons worked, and what to change next week.

The expected outcome: the store review becomes a repeatable loop — **orders → fixes → promo → payments → note** — instead of a set of dashboards checked from memory.

## What's included

### Connectors

- **Tiendanube** — the store admin. 28 tools in six groups over your store's real data: products, categories, orders and customers, coupons, promotions, and payment/shipping methods. It connects with your store account login in the browser; no API key to paste. Destructive tools (delete product/category/coupon/promotion) exist, so treat every write as something to review before approving.
- **Mercado Pago** — the payment account. Searches payments and orders, reads payment status and the notification history, using your own Mercado Pago login. It's the verification layer: it tells you what actually settled — it does not charge, refund, or move money.

### Skills

- **Doc Co-Authoring** — the record. Guides the weekly store review note through brief → outline → draft → revision, keeping decisions, numbers, and open questions consistent week over week, so the review accumulates instead of evaporating with the chat window.

## How to use it

1. Install the kit and connect both accounts with your own logins: Tiendanube (one connection = one store) and Mercado Pago.
2. See the week: *"Show me the orders from the last 7 days and tell me which ones are still unpaid."* Then *"Which products have fewer than 5 units in stock?"*
3. Fix what's off: *"Update the stock of product 45678 to 100 units"* or *"Set the price of the winter line to $X."* Review each change before approving it — writes go to the real store.
4. Set up the promo: *"Create a WELCOME10 coupon with 10% off for a customer's first purchase."* Check what's already active first — *"Which promotions are running right now?"*
5. Check the money: *"Search this week's payments and tell me which ones are still pending."* Reconcile the unpaid orders from step 2 against what Mercado Pago shows.
6. Close the week: ask Doc Co-Authoring for the store review note — what sold, what ran out, which coupons worked, what to change — and build next week's on top of it.

## Why these pieces belong together

The kit follows the weekly loop of running a store, not a pile of ecommerce tools:

- Tiendanube holds **the store state and the levers** — orders, stock, prices, coupons, promotions — where every operational decision lands.
- Mercado Pago holds **the money side** — the payments behind those orders, which settled and which didn't, straight from the payment account instead of the store's own payment-status field.
- Doc Co-Authoring holds **the record** — the review note that turns a week of dashboards into one document you can compare against last week's.

The two connectors are not duplicates: Tiendanube knows what the order says; Mercado Pago knows what the money did. A store can show "unpaid" while the payment is approved and settling, and payments that never went through the store (off-platform sales) only exist in Mercado Pago. Without the payment check, "unpaid" orders get chased that already paid; without the store side, there's nothing to act on; without the note, every week starts from zero. Installed together: **read the week → fix the store → check the money → write the review.**

It is deliberately distinct from `ecommerce-storefront`, which runs on Square for catalog copy and staff comms. This kit is the LatAm stack — Tiendanube as the platform, Mercado Pago as the rail — and its loop is the weekly ops review (orders, stock, coupons, payment verification), not product descriptions.

## Limits

- **It requires Tiendanube.** Stores on Shopify, WooCommerce, or other platforms have no anchor here — this kit has no equivalent for them.
- **Brazilian stores**: in Brazil the platform is Nuvemshop, with a separate server address in Portuguese. The catalog connector ships the Tiendanube endpoint (Argentina, Mexico, Chile, Colombia); a Nuvemshop store owner should check the connector card's technical section before relying on the connection.
- **Mercado Pago's tools look up — they don't move money.** The server's documented tools search payments and orders and read notifications; charging, refunding, or cancelling happens in Mercado Pago's own dashboard. Its toolkit is also marked **Beta** by Mercado Pago, with interfaces that may change.
- **Deletions are irreversible.** Tiendanube exposes delete tools for products, categories, coupons, and promotions; its own docs recommend deactivating (`valid=false`, `published=false`) instead of deleting. Review every destructive action before approving it.
- **Rate and size limits**: 200 tool calls per store per rolling 60 seconds (connections sharing a store share the counter), `create_product` one product per call, stock/price updates up to 50 variants at a time.
- **It is not accounting.** Reconciliation here is operational ("did this order get paid?"), not bookkeeping — for the books, the monthly summary, or the accountant packet, use the finance kits.
- **No outcome promises.** Whether a coupon lifts sales is the market's answer; the note records what happened, it doesn't guarantee next week.
