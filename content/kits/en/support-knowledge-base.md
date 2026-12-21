---
name: Support Knowledge Base Kit
logo: /logos/ts-kit.svg
category: support
status: available
tagline: "See what customers keep asking, turn the repeats into help-center articles, and keep the team in the loop — without drafting replies in chat."
description: "A coherent support bundle for the owner or support lead whose Intercom inbox answers the same questions every week: find the recurring questions in real conversations, write and update the help-center articles that answer them, and brief the team so the new answer actually gets used."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: intercom
    reason: "Holds both ends of the loop in one connection — the conversations where a question repeats and the help center where the answer should live — and carries the only three writes support knowledge needs: create an article, update an article, leave an internal note. It cannot reply to customers, which is exactly why the kit's promise is knowledge, not response drafting."
  - kind: skill
    slug: doc-coauthoring
    reason: "Runs the writing process the article actually needs — brief, outline, section drafts, revision — because a help article is a structured long document a customer reads on their own, not a chat reply; it also keeps the article consistent across revision rounds and across the updates that follow."
  - kind: skill
    slug: internal-comms
    reason: "Makes the new answer reach the people who answer questions all day — the team update that says what changed, which article to send, and what to do differently — so the published article stops being a document nobody links."
---
## Who it is for

The owner or support lead of a small business that runs customer questions through Intercom — an agency, a store, a SaaS or a service company — where the same handful of questions keeps landing in the inbox: how refunds work, whether shipping covers a region, what a plan includes, how to get set up.

The recurring job this kit covers is the support knowledge loop: notice what keeps being asked, write the answer down once where customers can find it, and make sure the team knows it's there.

Use it when the honest answer today is retyping the same explanation for the fifth time this week, and the help center is either missing that article or has one that drifted out of date.

## What it helps you do

- **Find the repeat**: search recent conversations and surface the questions that come back — by topic, by product, by customer.
- **Write it once**: turn a recurring question into a help-center article with real structure — and update the ones that drifted out of date when your policy changes.
- **Close the loop internally**: leave an internal note on the conversations that prompted the article, and brief the team when the answer to a common question changes.

The expected outcome: the fifth time the question arrives, the answer is a link to a published article instead of five minutes of retyping — and the answer stops living only in chat history and in your head.

## What's included

### Connectors

- **Intercom** — the inbox and the knowledge base in one connection, with your own Intercom login in the browser; no token to paste. It reads conversations, contacts, companies and existing articles, and it writes the three things support knowledge work produces: a new article, an update to an article, and an internal note only your teammates see. It **cannot reply to a customer** — that part stays with a human in Intercom.

### Skills

- **Doc Co-Authoring** — the writing process for the article itself: brief (who asks this and what they actually need), outline, section drafts, revision, final. A help article is a long-form document customers read without you in the room — exactly the multi-round shape this skill runs, which is why it fits here and a one-shot prompt does not.
- **Internal Comms** — the team-facing half: the update that tells support and the rest of the team what changed in your answers — what the new article covers, what to send next time, what to stop saying — with audience, tone, and what-changes-for-you handled explicitly.

## How to use it

1. Install the kit and connect Intercom with your own account — a browser login, no API key. What the agent can see and do is bounded by the permissions of the Intercom admin who authorizes the connection.
2. Find the repeat: *"Search conversations from the last 30 days and group the questions that come up more than three times."*
3. Read how the team answers it today: *"Summarize how we answered the refund-window question this month — wording, links, exceptions."* That summary is the source material.
4. Write the article: ask Doc Co-Authoring for a draft built on that source material, review the sections, then publish it to the help center (*"Create an Intercom article titled … with this content"*). Articles are visible to your customers once created, so read the final version before you confirm the write.
5. Close the loop: *"Add an internal note to the conversations still open about this: we published '…', link it in your reply."* When the policy behind a common question changes, ask Internal Comms for the team update and share it where your team reads.

## Why these pieces belong together

The kit follows the real loop of support knowledge, not a pile of support tools:

- Intercom holds **both ends of the loop** — the conversations where the question repeats and the help center where the answer should live — so the same connection that surfaces the repeat also publishes the fix, and the internal note closes the open conversations.
- Doc Co-Authoring turns scattered replies into **one structured document** — an article that stands on its own instead of a summary of chat messages, kept consistent through revision rounds and later updates.
- Internal Comms makes the new answer **reach the team** — an article ships with the update that tells the people answering what changed, so the link actually gets used the next time the question lands.

Installed separately, the questions stay trapped in inbox history, articles drift out of date because updating them is a chore, and the team keeps answering from memory. Installed together, one path covers the loop: **find the repeat → write the answer → publish it → brief the team.**

It shares its two skills with the operations and finance kits, but the ground is different: those kits run on task boards, ledgers, and calendars. This one runs on the customer-question loop, and it is the only kit anchored on the support inbox and its help center.

## Limits

- **It requires Intercom.** If your support runs on another helpdesk (Zendesk, Freshdesk, a shared email), there is nothing to connect — the catalog has no installable connector for those yet.
- **It does not reply to customers.** The Intercom connector has no tool that sends a reply, so replying stays with a human in the Intercom inbox. This kit is for knowledge, articles, and internal notes — not customer-facing response drafting.
- **It is not ticket operations.** No routing, SLAs, assignment rules, or inbox automation — Intercom's own workflows remain the source of truth there.
- **Articles are visible to your customers once created**, so review the final version before confirming the write; an article that goes out wrong is public immediately.
- **Region limits**: Intercom documents its hosted MCP for US-hosted and EU-hosted workspaces; EU uses a different address (`mcp.eu.intercom.com`) that this connector does not use, and Australia-hosted workspaces are not supported.
- **First-time writes can fail**: if `add_internal_note` returns 401, the connection predates Intercom's write scope — reconnect the connector.
- Intercom's documentation does not list plan or role requirements for the MCP; if the login fails, check with your Intercom admin.
