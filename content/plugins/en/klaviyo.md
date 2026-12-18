---
name: Klaviyo
logo: /plugins/klaviyo.svg
category: marketing
status: available
tagline: "Write the cart-recovery sequence and put it where your store's email actually runs."
description: "Bundles the Klaviyo connector (official Klaviyo MCP: your campaigns, flows, profiles and reporting over OAuth) with Abandoned Cart Recovery (writes the first nudge → objection-handler → last-nudge sequence, with your incentive last), so the recovery copy is drafted against your real lists and templates and lands in the platform that sends it — instead of a doc nobody sends."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: klaviyo
skillSlugs: ["carrito-abandonado"]
---
## When to use

- People add to cart in your store and don't finish, and the recovery email lives in a doc nobody sends.
- You want the sequence — first nudge, objection-handler, last nudge — written with your incentive rules, and built in the tool that actually sends your store's email and SMS.
- You already run your store's marketing in Klaviyo (campaigns, flows, segments) and want the recovery copy written against your real lists and templates instead of from memory.

## What it does

Bundles two pieces that reinforce each other, in one install:

- **Klaviyo (the connector)** is the official hosted Klaviyo MCP: with your own Klaviyo login (no API key to paste), the agent reads your campaign performance, flows, profiles and segments, and drafts new email campaigns against your real lists and templates — Klaviyo's own doc examples: *"Create an email campaign promoting our Memorial Day sale"*, *"Find this customer's profile and add them to the VIP segment."*
- **Abandoned Cart Recovery (the skill)** writes the recovery sequence: a first nudge while intent is fresh, a second that handles the likely objection (shipping cost, trust, fit), and a final one before the cart goes stale — naming the exact item, keeping one clear action, and only adding an incentive if you allow one, on the last step, not the first. It closes with a 0–100 verdict on the copy and timing, not a forecast of recovered revenue.

**A real example:** *"Write me a 3-step abandoned-cart recovery for email; free shipping only over $50, nothing else."* The skill drafts the three messages within that limit; the agent builds them into a campaign in Klaviyo against the segment you name, so the sequence lives where your store sends from.

## How to use

1. Install the Plugin and connect Klaviyo — no API key; you log in with your own account (Klaviyo's docs restrict the server to Owner, Admin, or Manager roles).
2. Share the abandoned carts — what was in them and the customer's contact — plus your incentive limit and your shipping/return facts.
3. Ask for the sequence. The skill drafts it; review the copy and the suggested timing gaps.
4. Have the agent put it into Klaviyo — a campaign built against your real list and template — review it there, and send it yourself.

## Why the bundle works

The skill alone writes a good sequence that stays in the chat. The connector alone can build campaigns but starts from a blank page. Together: the copy arrives ready (exact item, the objection handled, incentive last) and lands in the platform where your store's email and SMS actually go out — with your segments, templates and reporting around it.

## Limits

- The carts come from you: Klaviyo receives checkout events from your store's own integration, but this connector's documented tool list has no cart/checkout object — so the skill asks what was in each cart instead of pulling it.
- No automated flow is claimed: the connector's documented tools read flows (`get_flows`) and create campaigns/templates (`create_campaign`, `create_email_template`) — wiring the sequence as a fully automated, time-triggered flow is dashboard work in Klaviyo. This pack drafts the copy and builds the campaign.
- Creating a campaign is a real write: review before anything goes out to your list.
- The skill writes for email, WhatsApp, or SMS; Klaviyo sends email and SMS, so the WhatsApp copy stays with you.
- This is a server hosted by Klaviyo (`mcp.klaviyo.com`), not something on your computer: what the agent can see and do is bounded by the account you connect.
