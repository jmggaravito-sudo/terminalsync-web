---
name: Mercado Pago
logo: /plugins/mercado-pago.svg
category: marketing
status: available
tagline: "Know who your best customers are — from the payments they actually made."
description: "Bundles the Mercado Pago connector (official Mercado Pago MCP: search your payments and orders with your own login) with RFM Segmentation (scores every customer on recency, frequency and spend, sizes each group and names one action per segment), so your best-customer list is built from the payments that actually went through your account instead of from memory."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: mercado-pago
skillSlugs: ["rfm-segmentacion"]
---
## When to use

- You get paid through Mercado Pago and you don't actually know who your best customers are — who buys most often, who spent the most, who used to buy and went quiet.
- You want your customer base split into groups with one concrete action each (reward, re-engage, welcome) instead of sending the same offer to everyone.
- You don't keep a customer spreadsheet: your purchase history lives inside your Mercado Pago account.

## What it does

Bundles two pieces that reinforce each other, in one install:

- **Mercado Pago (the connector)** is the official hosted Mercado Pago MCP: with your own login (no API key to paste), the agent searches your payments (`search_payments`) and reads any single one (`get_payment`) — across accounts in Argentina, Brazil, Mexico, Chile, Colombia, Peru and Uruguay.
- **RFM Segmentation (the skill)** takes that history and scores each customer 1–5 on Recency, Frequency and Monetary — using your data's own ranges, not fixed thresholds — then groups them into plain-language segments (Champions, Loyal, At Risk, Hibernating…), sizes each segment by customers and share of revenue, and recommends one action per group. It closes with a verdict: a 0–100 score of how usable the segmentation is given your data, a traffic light (🟢 act on it / 🟡 fill the gaps first / 🔴 not enough data), and the one segment to act on first.

**A real example:** *"Which of my customers haven't bought in the last 60 days, and what do I do with each group?"* The agent pulls the payments from your Mercado Pago account, the skill assembles the per-customer view the skill needs (last purchase, how many times, total spent), segments it, and hands you the action per group.

## How to use

1. Install the Plugin and connect Mercado Pago — no API key; you log in with your own account.
2. Ask for the segmentation: *"Segment my customers by RFM and tell me what to do with each group."* The agent builds the list from your payments instead of you exporting it by hand.
3. Check the ranges it used and the verdict's traffic light — the skill only works with your data, and flags what's missing instead of filling it in.
4. Start with the one segment it flags as highest-leverage; the other groups keep their actions for when you get to them.

## Why the bundle works

The skill alone is a strong analyzer waiting for a list you'd have to export by hand — its own body says it needs last purchase date, purchase count and total spent per customer. The connector alone sees the payments, but reports them as transactions, not as customers. Together: the purchase history the skill needs is assembled from the payments that actually went through your account, and the recommendation that comes back is sized on real money.

## Limits

- **Payments are not a complete sales record.** The segmentation covers what moved through your Mercado Pago account; cash sales, other payment rails or other channels don't show there. The verdict's 0–100 score reflects exactly that — it scores the data quality it could see, not a promise of results.
- **Customer identity depends on what the payment record carries.** Where a payment doesn't identify a customer, that record goes to the skill's unresolved bucket instead of being guessed into somebody's history.
- This pack reads. The server's documented tools don't include charging, refunding or moving money, and the integration tooling it does carry (webhooks, applications, credentials, test users, quality checks) is not part of this job.
- Mercado Pago marks the toolkit that publishes this server **Beta** — under active development. It's hosted by Mercado Pago (`mcp.mercadopago.com/mcp`), not on your computer: what the agent sees is bounded by the account you connect, and product availability depends on country and account eligibility.
