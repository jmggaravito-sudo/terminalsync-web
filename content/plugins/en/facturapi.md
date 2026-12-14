---
name: Facturapi
logo: /plugins/facturapi.svg
category: sales
status: available
tagline: "The quote goes out with its guardrails and lands as a draft CFDI, ready to stamp when they accept."
description: "Bundles the Facturapi connector (TerminalSync community MCP over the Facturapi v2 API: your customers and CFDI 4.0 invoices) with Quotes & Estimates (turns scope + price + terms into a quote with a validity window, exclusions and payment terms — and never invents a price you didn't give it), so the quote starts from the customer's real data and lands in Facturapi, ready to stamp when the client accepts."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: facturapi
skillSlugs: ["cotizaciones"]
---
## When to use

- You invoice in Mexico with Facturapi (CFDI 4.0) and every quote is built by hand: scope in paragraphs, a loose price, and none of the clauses that protect you if the job changes.
- You want every quote to carry the same guardrails — validity, exclusions, payment terms — without rewriting the boilerplate or forgetting a clause each time.
- The connector's own page uses this exact job as its example of what it can do: *"Create a draft invoice for XABI010101: two consulting hours at $850 plus VAT."*

## What it does

Bundles two pieces that reinforce each other, in a single install:

- **Facturapi (the connector)** is the TerminalSync community MCP over the Facturapi v2 API: with your Secret Key, the agent reads customers (free-text search) and CFDI invoices with their line items, and creates customers (Facturapi validates the RFC against the SAT) and invoices. With a test key nothing reaches the SAT; with a live key, stamping requires your separate confirmation because a stamped CFDI can only be corrected with a credit memo. An invoice in `status: draft` doesn't stamp and needs no confirmation.
- **Quotes & Estimates (the skill)** turns your scope into line items — only what you sold, nothing that sounds reasonable but nobody asked for — with a validity window, explicit exclusions and payment terms from what you say (deposit, milestones, net terms). It never invents a price you didn't give it: if one is missing, it asks. It closes with a 0–100 verdict on how protected the quote is and the single highest-impact gap.

**A real example:** *"Quote XABI010101 two consulting hours at $850 plus VAT, valid 15 days, 50% deposit."* The agent looks up the customer in Facturapi — real RFC and tax regime, not typed by hand — the skill builds the quote with its guardrails, and the result lands as a draft invoice in your Facturapi, ready to stamp when the client accepts.

## How to use

1. Install the Plugin and connect Facturapi with your dashboard Secret Key (`sk_test_...` to try things, `sk_live_...` for production).
2. Describe the job: scope, price or rate, and how you want to get paid. If price, scope or terms are missing, the skill asks instead of filling the gap with an invented default.
3. Set the price from history, not memory: ask the agent for that customer's previous invoices before dictating the rate.
4. When the client accepts, ask to turn the draft into the final invoice — with a live key the agent asks you to confirm stamping before it reaches the SAT. Review the draft before you authorize.

## Why the combo works

The skill alone is a good template working without data: the customer's RFC, their tax regime and what you invoiced them before are things it doesn't have, so it asks for what's missing instead of inventing them. The connector alone sees records — it doesn't know what a protected quote is or which clauses cover you. Together: the quote is born with the customer's real data and the guardrails that protect you, and it lands where you already invoice instead of staying a loose document.

## Limits

- Facturapi has no "quote" object: the closest thing is the CFDI invoice in `status: draft`, which doesn't stamp or reach the SAT until you convert it. The draft needs the customer registered with their RFC (the connector can create them, with the RFC validated by the SAT); for a prospect without an RFC yet, the quote is a document you send yourself.
- There is no product catalog in this version of the connector — the price reference comes from invoice history (`list_invoices` / `get_invoice`) or from what you dictate. The skill never invents a price you didn't give it.
- Stamping is irreversible: a stamped CFDI can only be corrected with a credit memo. With a `sk_live_` key the server requires the separate confirmation argument before calling Facturapi — treat stamping as a per-invoice decision.
- With a test key (`sk_test_`) invoices never reach the SAT and don't consume folios: use it to rehearse the full flow before going live.
- It's a TerminalSync community MCP over Facturapi's official API: not built or endorsed by Facturapi. The skill's verdict scores how protected the document is, not whether the client accepts the price — and it doesn't replace your accountant on the tax regime that applies to each customer.
