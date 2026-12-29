---
name: Product Analytics Kit
logo: /logos/ts-kit.svg
category: operations
status: available
tagline: "Ask what users did this week in plain language, decide what to ship or fix, and leave a memo the team can act on."
description: "A coherent bundle for the founder or owner of a web product who runs the weekly numbers loop on PostHog: see what users actually do without opening a dashboard, decide what changes, write the review down, and brief the team."
marketplaceSource: "terminalsync"
items:
  - kind: connector
    slug: posthog
    reason: "Holds the product's real numbers — signups and trends, funnel conversion, retention cohorts, active feature flags, experiments, and the errors users actually hit — answerable in plain language through the official PostHog MCP, so the weekly review runs on what users did, not on what someone remembers."
  - kind: skill
    slug: doc-coauthoring
    reason: "Turns each week's answers into the recurring artifact of the job — a product numbers memo with what changed, what leaked, and what was decided — so decisions survive past the chat window and next week starts from a living document instead of zero."
  - kind: skill
    slug: internal-comms
    reason: "Delivers the decisions to the people they bind — a flag rollout, a pricing-page experiment, a bug that jumps the queue — as a clear team-facing note with what changes and what each person does, instead of a dashboard link nobody opens."
---
## Who it is for

The founder or owner of a web product — a SaaS, a marketplace, an app with real users — who tracks usage in PostHog but is not the person who builds dashboards. The recurring job this kit covers is the weekly product numbers loop: what did users do, where did they drop off, and what should change because of it.

Use it when the recurring questions are *"how many people signed up this week?"*, *"where does the funnel leak?"*, *"are people coming back?"*, and *"what's breaking for the most users?"* — and the honest answer today is either opening PostHog and clicking through charts you never have time for, or asking the developer and waiting.

## What it helps you do

This kit covers the loop of a product review, from the question to the decision to the people affected by it:

- **See it**: signups by day, funnel conversion, retention cohorts, what feature flags are active, and the top errors this week with how many users each one hits — asked in plain language, answered from the real data.
- **Decide it**: roll a flag out to a slice of users, set up an experiment for the change you're considering, or prioritize the error that affects the most people — bounded by what your PostHog key is allowed to do.
- **Record it**: a weekly or monthly product memo — the numbers, what changed, what you decided, what to watch — that survives past the chat window.
- **Communicate it**: when the review changes something, the team hears it as a clear note — what rolled out, for whom, what to look for — not as silence followed by a support ticket.

The expected outcome: the product review stops depending on someone remembering to open PostHog and becomes a repeatable loop — **see → decide → record → communicate.**

## What's included

### Connectors

- **PostHog** — the product's numbers and the levers. Asks trends and funnels in plain language ("how many unique users signed up in the last 7 days, broken down by day?"), reads retention cohorts, dashboards, active feature flags, experiments, and error tracking, and can create flags and experiments when you decide to act. It connects with a PostHog personal API key scoped to your account.

### Skills

- **Doc Co-Authoring** — the review artifact. Guides the weekly or monthly product memo through brief → outline → draft → revision, keeping the numbers, decisions, and open questions consistent from one edition to the next, so month over month you're refining one living document instead of starting over.
- **Internal Comms** — the team-facing half. Drafts the note your team needs when the review decides something — a rollout, a change of priority, an experiment they should know about — with audience, tone, and what-changes-for-you, instead of forwarding a chart.

## How to use it

1. Install the kit and connect PostHog: create a personal API key in PostHog's settings with the MCP Server preset, paste it once when the Lab asks for it — it's stored encrypted and sent as the server's auth header. What the agent can see or do is bounded by that key.
2. First look at the week: *"How many unique users signed up in the last 7 days, broken down by day?"* Then the leak: *"Where do users drop off between signup and the checkout page?"*
3. The health pass: *"What are the top 5 errors in my project this week and how many users are affected?"* — that's your queue, ranked by blast radius instead of by who complained loudest.
4. Decide and act when the answer demands it: *"Create a feature flag called 'new-checkout-flow' that's enabled for 20% of users"* or set up the experiment for the pricing page. Writes go through a confirmation step before anything changes.
5. Close the loop: ask Doc Co-Authoring for the product memo — the numbers, the decisions, what to watch — and when something changed for the team, ask Internal Comms for the note and share it where your team actually reads.

## Why these pieces belong together

The kit follows the real loop of running a product's numbers, not a pile of analytics tools:

- PostHog holds **what users actually did** — and carries the actions a review ends in, from a flag rollout to an experiment.
- Doc Co-Authoring turns the answers into **the record** — a memo with structure that survives the week.
- Internal Comms makes the decisions **reach the team** — a rollout people understand instead of a flag nobody noticed.

Installed separately, you get good answers in a chat window that close and vanish, and a team that finds out about the rollout when support does. Installed together, one path covers the loop: **ask the data → decide → write the memo → brief the team.**

It shares its two skills with the other owner-facing kits, but the ground is different: Database Insights asks SQL questions of your raw database — tables and schemas, no user primitives; Small Business Finance reads the money. This kit runs on product usage — users, funnels, retention, errors — and it ends in product decisions, not an accounting artifact.

## Limits

- **It requires PostHog.** If your product doesn't track events in PostHog, there is nothing to connect; this kit has no equivalent anchor for another analytics platform.
- **It does not instrument your app.** Adding events and properties to your codebase is a developer job — this kit reads and acts on the data your app already sends, it doesn't create tracking.
- **It is not your money.** Revenue, invoicing, and accounting live in the finance kits; usage numbers and revenue numbers answer different questions and this kit only covers the first.
- **It is not paid-channel marketing.** Ad-platform reporting and campaign metrics need an ads connector this kit doesn't include; for campaigns, use the marketing kits.
- **Setup needs one key**: a PostHog personal API key (with the MCP Server preset). The server is hosted by PostHog — it's a proxy to your PostHog project that doesn't store your analytics data; everything the agent can read or change is bounded by the key's scopes. EU-based projects should use the EU endpoint.
- **Writes touch the live project.** Creating flags and experiments changes what users see; the agent confirms before writing, but deciding *whether* to roll out remains the owner's call.
