---
name: Wompi
logo: /plugins/wompi.svg
category: operations
status: available
tagline: "Chase the invoices that are late — and check first whether the money already landed."
description: "Bundles the Wompi connector (Wompi MCP over the official Wompi API: your transactions and payment links, PSE/Nequi/Bancolombia) with Overdue Invoice Chaser (the reminder → firm follow-up → final notice ladder, within your terms), so you don't chase a client who already paid — and each reminder can carry a link they pay from in one tap."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: wompi
skillSlugs: ["cobros-vencidos"]
---
## When to use

- You collect in Colombia — PSE, Nequi, the Bancolombia button, cards — and your overdue list lives in your head or your billing system.
- Before chasing someone you want to know whether their payment already landed, reference by reference.
- You want each reminder to include a way to pay right now, not just a "please pay me".

## What it does

Bundles two pieces that reinforce each other, in one install:

- **Wompi (the connector)** is a TerminalSync community MCP over the official Wompi API: it reads your merchant data and your transactions with status and payment method ("Did payment for reference 12345 go through?"), and — with your confirmation — creates payment links (name, amount, single-use, expiry) ready to send over WhatsApp.
- **Overdue Invoice Chaser (the skill)** turns your overdue list into a message ladder — friendly reminder, firm follow-up with a deadline, final notice — calibrated to how late each client is and your relationship with them. It asks for what's missing (invoice number, due date, prior contact) instead of inventing it, never threatens consequences that aren't in your terms, and tells you when the case belongs with a lawyer or a collection agency.

**A real example:** *"Is reference 12345 paid? If not, draft the reminder it deserves."* The agent checks the transaction in Wompi first — if it's still pending, the skill drafts the message that matches how late it is, with a fresh single-use payment link for the exact amount, ready to paste into the WhatsApp.

## How to use

1. Install the Plugin and connect Wompi with your merchant keys (comercios.wompi.co → Desarrollo → Programadores). `test` keys stay in sandbox: no real money moves.
2. Hand over your overdue invoices: client, amount, invoice number, due date, and any contact so far — Wompi has no invoice record, so this list comes from you.
3. Ask the agent to check which of them actually landed in Wompi before you chase anyone.
4. Review each drafted message and send it yourself — ask for a payment link per client if you want "how do I pay" one tap away.

## Why the bundle works

The skill drafts well but can't see your money: its own body tells you to check amounts and dates against your invoicing system before sending. The connector sees transactions but writes generic messages. Together: you don't chase a client who already paid, the ladder matches how late each one is, and the message carries a link for the exact amount instead of "please transfer to this account".

## Limits

- Wompi doesn't hold your invoices: the overdue list, the invoice numbers and the due dates come from you, and the skill asks for what's missing instead of filling the gap with something plausible.
- Wompi doesn't send messages: you send each reminder through your own WhatsApp or email. The connector creates the link; the sending is yours.
- Creating a payment link is a real write: the connector asks for your confirmation before creating one, and the link carries the amount you named.
- Not part of this job: refunds, payout disbursement, datáphones or charges created directly — the connector doesn't do them.
- This is a TerminalSync community project, not built or endorsed by Wompi: it talks to the official Wompi API with your merchant keys, which stay encrypted in TerminalSync Secrets.
