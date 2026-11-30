---
name: Help Center Kit
logo: /logos/ts-kit.svg
category: support
status: available
tagline: "Mine what customers actually ask, close the article gaps, and keep the team pointing at the same answers."
description: "A coherent support bundle for the owner or support lead who runs customer support on Intercom: read the real conversations behind recurring questions, find where the help center falls short, co-author the articles that close those gaps, publish them, and tell the team what is now documented."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: intercom
    reason: "Holds both halves of the job — the conversations that show what customers actually ask, and the help center where the answers should live. It searches conversations and articles, and it writes exactly where writing helps: creating and updating help-center articles and leaving internal notes. It cannot reply to a customer, which is what keeps this kit's promise honest."
  - kind: skill
    slug: doc-coauthoring
    reason: "A help article is a document, not a chat reply. It takes a gap found in real conversations through brief → outline → draft → revision, so each article is structured, reviewed, and consistent with the rest of the help center instead of a one-off blurb."
  - kind: skill
    slug: internal-comms
    reason: "A new article only saves time if the team uses it. It drafts the internal announcement — what is now documented, what to point customers at, what changed in the old answer — so the loop closes with the team, not just in the help center."
---
## Who it is for

The owner or support lead of a small business that answers customers through Intercom — an agency, a SaaS product, an online store with a steady inbox — where the same questions keep coming back and the help center is either thin or drifting out of date.

Use it when the recurring job is *"customers keep asking this — why don't we have a good article for it?"* and today the answer lives in one person's head and a wall of repeated replies.

## What it helps you do

This kit covers the loop that keeps a help center aligned with the inbox:

- **See what customers actually ask**: search real conversations for a topic and summarize the recurring question behind them — instead of guessing which questions deserve an article.
- **Find the gaps**: list the help-center articles you already have and compare them against what the inbox is asking. The missing article and the stale one both surface.
- **Write the article**: co-author it with Doc Co-authoring — brief, outline, draft, revision — grounded in the phrasing customers actually use, so it answers the question they asked, not the one you wish they'd asked.
- **Put it where customers read**: create or update the article in your Intercom help center directly, review it, and make it live.
- **Tell the team**: when an article ships or an answer changes, the team hears it — what's documented now, what to point customers at — instead of rediscovering it reply by reply.

The expected outcome: the help center tracks the inbox instead of lagging behind it, and every recurring question ends up with a written answer the whole team can point at.

## What's included

### Connectors

- **Intercom** — the support inbox and the help center in one connection. It searches conversations, contacts, companies and help-center articles; it creates and updates help-center articles; and it can leave internal notes your teammates see. It connects with your Intercom login in the browser — no token to paste. It is deliberately a read-and-articles connector: it **cannot reply to a customer** — that stays with you in Intercom.

### Skills

- **Doc Co-authoring** — the article process. Takes an article from brief to publishable draft across revisions, keeping steps, tone, and terminology consistent with the rest of your help center, so the tenth article reads like the same company wrote it.
- **Internal Comms** — the team-facing half. Drafts the announcement for what changed in the help center — which questions are now documented, what to point customers at, what the old answer got wrong — so the inbox absorbs the article instead of ignoring it.

## How to use it

1. Install the kit and connect Intercom with your own account — a browser login, no token.
2. Start from the inbox, not from ideas: *"Search our conversations from the last month that mention refunds and summarize what customers are actually asking."*
3. Check what you already have: *"List our help-center articles about billing and returns."* The gap between the two lists is this week's work.
4. Co-author the missing article with Doc Co-authoring, using the actual customer phrasing from step 2.
5. Publish through the connector — Intercom articles are customer-visible, so review the draft before it goes live — and close the loop with Internal Comms: a short note to the team with the link and what to say meanwhile.

## Why these pieces belong together

The kit follows the real loop of keeping a help center alive, not a pile of support tools:

- Intercom holds **the evidence and the destination** — the conversations that prove a question is recurring, and the help center where the answer should live. It writes exactly where writing helps: articles and internal notes.
- Doc Co-authoring turns the evidence into **the artifact** — a structured article, revised against the real customer phrasing.
- Internal Comms makes the artifact **reach the team** — because an article nobody on the team knows about doesn't reduce the inbox.

Installed separately, you read conversations in one window, write articles in another, and rely on the team noticing. Installed together, one path covers the loop: **read the inbox → find the gap → write the article → brief the team.**

This is deliberately not a "support replies" kit: Intercom's MCP has no customer-facing reply tool, so nothing here drafts answers to customers. What it automates is the upstream work that makes replies shorter — the documentation.

## Limits

- **It requires Intercom.** If your support inbox doesn't run on Intercom, there is nothing to connect; this kit has no equivalent anchor for another helpdesk.
- **It cannot reply to customers.** The connector has no reply tool, by design. Replies stay with you in Intercom; this kit documents, it doesn't answer tickets.
- **Articles are customer-visible once published.** Review the draft before it goes live. The connector's only other write is an internal note that teammates see.
- **Intercom's MCP is hosted by Intercom.** It works for US-hosted workspaces (EU uses a different address the connector does not ship, and AU-hosted workspaces aren't supported). What the agent can see or do is bounded by your own Intercom permissions, and Intercom's page doesn't list plan or role requirements — if the login fails, check with your Intercom admin.
- **It is not analytics or SLA reporting.** Response-time and volume dashboards are not part of this kit; use Intercom's own reporting for that.
