---
name: Email Campaign Kit
logo: /logos/ts-kit.svg
category: marketing
status: available
tagline: "Plan the send, make the creative, reach your real list, and read what it did — the recurring customer email loop in one kit."
description: "A coherent marketing bundle for the small-business owner who runs email and SMS campaigns on Brevo: write the campaign brief, produce the visuals in Canva, build the audience and send from Brevo, then read the campaign report and fold it into the next send."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: brevo
    reason: "Holds the audience and the result: contact lists and segments, the email or SMS campaign that goes out to them, and the campaign report that closes the loop — the execution and measurement layer of every send, running on your real Brevo account."
  - kind: connector
    slug: canva
    reason: "Makes the creative the email needs before it can go out: generate or edit the banner and its variants from your own brand assets and export them in the format the campaign takes, so the send doesn't ship as plain text."
  - kind: skill
    slug: doc-coauthoring
    reason: "Turns each send into a planned artifact — audience, offer, message, format, send date, and the metric that defines success — kept across campaigns, so the next brief starts from what the last report showed instead of a blank page."
---
## Who it is for

The small-business owner or one-person marketing team that already runs email marketing on Brevo — retail, ecommerce, local services, education, hospitality. The recurring job this kit covers is the campaign: the newsletter, the promo blast, the seasonal announcement that goes out to your list every week or month.

Use it when the send is a scramble: the offer lives in your head, the banner gets made an hour before, the audience is "everyone", and nobody looks at what the last campaign actually did.

## What it helps you do

The kit covers the loop of one campaign, from the decision to the report:

- **Plan it**: who the campaign is for, the offer, the message, the format (email or SMS), the send date, and the metric that will define success — written down as a brief instead of improvised.
- **Make the creative**: the banner and visual variants generated or edited in Canva from your own brand assets, exported in the format the campaign takes.
- **Reach the list and send**: check the segment in Brevo, build the campaign, review what will be sent, and schedule it.
- **Read it and fold it in**: the campaign report — what opened, what clicked, what worked — feeds the next brief, so each send starts from evidence instead of opinion.

The expected outcome: campaigns stop being ad-hoc scrambles and become a repeatable loop — **plan → creative → send → read → adjust** — with a record of what you decided and why.

## What's included

### Connectors

- **Brevo** — the audience and the send. Reads your contact counts, lists, and segments; creates and sends email or SMS campaigns; and reports on what a campaign did. Ask *"How many contacts do I have, and how are they split across my lists?"* or *"How did my last email campaign perform?"* — those are Brevo's own documented example requests. It connects with a Brevo MCP token; anything that changes your account goes through a confirmation step first.
- **Canva** — the creative layer. Generates and edits designs and exports them (PNG, PDF, JPG, and more) from your own Canva account and brand assets — *"Export this design as a PNG for the newsletter"* is the connector's own example. It connects with your Canva login in the browser; no API key to paste.

### Skills

- **Doc Co-Authoring** — the plan. Guides the campaign brief through brief → outline → draft → revision: audience, offer, message, format, send date, success metric, and what the last report said — kept as a living document across sends instead of rewritten from scratch each time.

## How to use it

1. Install the kit and connect both accounts: Brevo with an MCP token (**Account > SMTP & API > API Keys** → *Generate a new API key* with the **Create MCP server API key** toggle), and Canva with your browser login.
2. Start with the plan, not the send: ask Doc Co-Authoring for the campaign brief — audience, offer, message, format, send date, success metric — and hand it last campaign's numbers if you have them.
3. Make the creative in Canva: *"Generate a banner for this promo and export it as a PNG for the newsletter."*
4. Build and send in Brevo: *"Create an email campaign for my newsletter list with this offer"* — review the campaign it drafts, then schedule the send. Confirmations gate the actions that change your account.
5. After the send, read the report: *"How did my last email campaign perform?"* — and put the answer into the next brief. Over a quarter you get a record of what you sent, why, and what it did.

## Why these pieces belong together

The kit follows the loop of one campaign, not a pile of marketing tools:

- Doc Co-Authoring holds **the decision** — the brief that says who this is for and what success looks like, kept across campaigns.
- Canva holds **the creative** — the visuals the email needs, made from your own brand assets instead of a stock banner dropped in at the last minute.
- Brevo holds **the audience and the result** — the lists and segments the campaign goes to, the send itself, and the report that closes the loop.

Without the brief, the send is an improvisation you can't learn from; without the creative, the plan ships as plain text; without Brevo, nothing reaches a real list and nothing gets measured. Installed separately you get three disconnected steps; installed together, one path covers the loop: **plan the send → make the creative → send to the list → read the report → plan the next one.**

It is deliberately distinct from the other marketing kits: Marketing Campaign (SEO) shapes ad concepts and audits search; Social Ad Creative Studio generates paid-social imagery; SEO Content runs the organic blog pipeline. This kit is the **owned channel** — your list, your send, your report — which none of the others touch.

## Limits

- **It requires Brevo.** If your email marketing runs on another platform, there is nothing to connect — this kit has no equivalent anchor for it.
- **The Brevo MCP token is powerful.** Brevo's own guide warns, verbatim, that it *"grants full read/write access to your account"* with no scopes, and the connector reaches Brevo's hosted server with it. The app gates writes behind confirmation, but review what the agent is about to do before a send or a bulk contact change — and keep the token out of anywhere it doesn't belong.
- **Some Canva features are plan-gated**: design resizing on Pro+, brand kits and autofill templates on Enterprise. On the free plan, some brand-asset operations may not be available.
- **It doesn't grow the list.** Lead capture, deliverability work (sender reputation, domain setup), and which segment to target are your calls — Brevo can execute the segment you define; deciding it is not the kit's job.
- **No outcome promises.** Opens, clicks, and revenue depend on your list and your offer; the report tells you what happened, not what will happen next time.
- **It is not ads or SEO.** For ad concepts, search audits, or the organic content pipeline, use the other marketing kits.
