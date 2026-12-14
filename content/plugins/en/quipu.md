---
name: Quipu
logo: /plugins/quipu.svg
category: operations
status: available
tagline: "The connector sees which invoices went unpaid — the skill drafts the chase each one deserves."
description: "Bundles the Quipu connector (TerminalSync community MCP over the Quipu v1 API: your contacts, income invoices and book entries) with Overdue Invoice Chaser (turns your overdue list into a reminder → firm follow-up → final notice ladder, within your own terms), so the chase starts from the invoice record in Quipu — who owes you, since when, and for how much — instead of your memory."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: quipu
skillSlugs: ["cobros-vencidos"]
---
## When to use

- You work in Spain and run your invoicing with Quipu (getquipu.com), and the clients who pay late live in your head: who owes you, since when, and what you told them last time.
- You want the follow-up to escalate in steps — friendly reminder, firm follow-up with a deadline, final notice — based on how late each invoice is and who the client is, instead of one angry email for everybody.
- The connector's own page uses this exact job as its example of what it can do: *"Find the client Fisioterapia Ana and tell me if she has unpaid invoices."*

## What it does

Bundles two pieces that reinforce each other, in a single install:

- **Quipu (the connector)** is the TerminalSync community MCP over the Quipu v1 API: with your API v1 integration credentials (App ID, App secret and your account slug), the agent reads your contacts (filterable by tax ID, kind or country), your invoices with their line items (free-text search and by period) and your book entries. Reading needs no confirmation.
- **Overdue Invoice Chaser (the skill)** turns your overdue list into a message ladder: the friendly reminder (days 1–7), the firm follow-up with a deadline (weeks 2–4) and the final notice (past a month) — each with the invoice number, amount, due date and days late. It asks for what's missing (prior contact, agreed terms) instead of inventing it, and never invents interest, fees or legal consequences that aren't in your terms.

**A real example:** *"Who am I still chasing? Draft the follow-up for each one."* The agent finds the invoices that went unpaid in Quipu — by client or by period, like the connector's own example — the skill sorts who gets the nudge and who gets the firm note, and drafts each message with real amounts and dates. You send them.

## How to use

1. Install the Plugin and connect Quipu with your API v1 credentials (Configuración → Integraciones → API v1 → Activar → Credenciales).
2. Ask which invoices are still unpaid. The agent reads them from your Quipu account instead of you typing the list by hand.
3. Give the skill what the invoice record doesn't show: what you already told that client and the payment terms you agreed. It asks for what's missing instead of filling the gap with something plausible.
4. Review each drafted message — amount, number and dates against your actual invoice — and send it yourself from your own email or WhatsApp. This connector sends nothing for you.

## Why the combo works

The skill alone drafts blind — its own page says the AI can't see your invoicing system, so the overdue list comes from your memory. The connector alone sees the invoices, but it shows them to you: it doesn't tell you what to say to them. Together: the chase starts from the real record (who owes you, since when, for how much) and each client gets the message that matches how late they are.

## Limits

- This connector sends nothing: there is no send or reminder tool. The skill drafts the full ladder and you send it from your own email or WhatsApp — treat each send as a per-invoice decision.
- Finding the overdue ones is search, not a dedicated filter: `list_invoices` lists invoices by free text (`q`) and by period (`period`), and `get_invoice` fetches each one with its lines. The agent locates the unpaid ones by client or period, as the connector's own example shows — if you have many, ask month by month or client by client.
- Reading is free; invoicing is not this job. The connector can create contacts and income invoices (always with confirmation, because every invoice lands in your book under Veri*Factu rules), but a chase doesn't create a new invoice: the invoice already exists. This pack only reads.
- The skill never promises the client will pay, and never threatens consequences that aren't in your terms. For a serious debt it's drafting help — not a lawyer or a collection agency.
- It's a TerminalSync community MCP over Quipu's official API: not built or endorsed by Quipu/TeamSystem. What the agent can see is scoped by the Quipu account you connect.
