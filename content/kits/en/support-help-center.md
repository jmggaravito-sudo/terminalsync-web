---
name: Help Center Kit
logo: /logos/ts-kit.svg
category: support
status: available
tagline: "Mine the conversations your customers actually send, write the help articles that answer them, and brief the team on what keeps repeating."
description: "A coherent support bundle for whoever handles a small company's Intercom inbox: read the real conversations, spot what repeats, turn it into help-center articles customers can self-serve, leave internal notes where they belong, and brief the team on the week's recurring themes."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: intercom
    reason: "Holds both the evidence and the publishing surface — search conversations, contacts and companies to find what customers actually ask, check what the help center already says, then create or update articles and leave internal notes (visible to teammates only) right where the conversation happened."
  - kind: skill
    slug: doc-coauthoring
    reason: "Walks the help article through brief → outline → draft → revision from real conversation evidence — a structured long document built on what customers said, not a generic answer typed from memory in one pass."
  - kind: skill
    slug: internal-comms
    reason: "Turns the week's recurring themes into a brief for the team — what customers ask most, what got documented, what needs a policy fix or a product change — instead of leaving the pattern trapped in the inbox of whoever answers."
---
## Who it is for

Whoever answers the support inbox of a small business that runs on Intercom — often the founder wearing the support hat, or the first support hire. The recurring job this kit covers: the same handful of questions come in week after week, and each one gets answered one conversation at a time.

Use it when the honest current state is: the help center is stale or empty, you've written the same explanation five times this month, and nobody outside support knows what customers are actually struggling with.

## What it helps you do

The kit covers the loop from the inbox to the help center to the team:

- **See what repeats**: search conversations by customer, company or topic, and read what people actually ask in their own words.
- **Check what's documented**: search and read the help-center articles you already have, so you fix the stale ones instead of duplicating them.
- **Write the answer once**: draft the missing article with Doc Co-Authoring, review it, then create it — or update the outdated one — in your help center.
- **Leave the trail**: add an internal note to the conversation pointing at the new article, so the next answer reuses it.
- **Brief the team**: the week's themes — what came up most, what got documented, what needs a policy or product fix — as an internal brief people act on, not a forwarded ticket.

The expected outcome: a help center that grows out of real questions, and a team that sees the pattern instead of guessing from anecdote.

## What's included

### Connectors

- **Intercom** — both halves of the loop. Reads conversations, contacts, companies and articles through the official MCP; writes where the work lands — create and update help-center articles, and internal notes only your teammates see (attributed to the admin who authorized the connection). Browser login, no token pasted into TerminalSync.

### Skills

- **Doc Co-Authoring** — the article process. A help-center article is a structured long document — problem, steps, policy, edge cases — and this walks it through brief → outline → draft → revision from the conversation evidence you feed it, keeping the details consistent across rounds.
- **Internal Comms** — the team-facing half. Drafts the weekly themes brief — most-asked, newly documented, still unresolved — with audience and tone calibrated, so the pattern reaches the team instead of staying in the inbox.

## How to use it

1. Install the kit and connect Intercom with your login — a browser authorization; what the agent can see and change is bounded by your Intercom account.
2. Find the pattern: *"Search conversations from the last two weeks about shipping times and summarize what people actually ask."*
3. Check what you already have: *"Which help articles do we have about refunds, and what do they currently say?"*
4. Write it once: give Doc Co-Authoring the conversation evidence and ask for the article — problem, steps, policy, edge cases. Review the draft before it goes anywhere.
5. Publish where it lives: *"Create a help-center article with this draft"* (or *"update the article about returns with this"*), then *"Add an internal note to these conversations pointing at the new article."*
6. Close the week with Internal Comms: the themes brief — what customers asked most, what you documented, what still needs a decision — shared where your team actually reads.

## Why these pieces belong together

The loop is evidence → artifact → team:

- Intercom holds **the evidence** — what customers ask, in their words — and **the publishing surface**: the help center the answers live in, plus the internal notes that link each conversation to its article.
- Doc Co-Authoring turns the evidence into **the artifact** — a structured article with a real revision pass, instead of a one-pass answer.
- Internal Comms turns the pattern into **the team's awareness** — the brief that decides what gets documented versus what needs a product or policy fix.

Without the connector, articles get written from guesses about what customers ask. Without the writing process, you get a draft nobody revises. Without the brief, the pattern stays in one person's head and the team keeps answering the same thing one ticket at a time.

What it deliberately is not: a reply-drafting kit. Intercom's MCP cannot reply to customers — the reply stays with you in Intercom — so this kit builds self-serve content and internal notes, not customer-facing replies. It is also not `docs-and-team-comms`, which drafts internal docs in Notion and announcements for your own team; this kit's output is customer-facing knowledge built from live support conversations.

## Limits

- **It requires Intercom.** If your inbox runs somewhere else, there is nothing to connect; this kit has no equivalent anchor for another helpdesk.
- **It cannot reply to customers.** The MCP has no reply tool — by design, replying stays with you in Intercom. This kit is for self-serve content and internal notes.
- **Internal notes are internal only.** Teammates see them, the customer never does, and they are attributed to the admin who authorized the connection.
- **Publishing writes your help center.** Article create and update are real writes — review the draft before publishing; the connector does not enforce a confirmation screen.
- **It is not ticket triage.** Queue management, SLAs and assignment workflows stay in Intercom's own tooling — this kit doesn't run the inbox.
- **Scope follows your OAuth approval.** The agent sees and does what the authorizing account can see and do.
