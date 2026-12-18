---
name: Bird
logo: /plugins/bird.svg
category: communication
status: available
tagline: "The collections ladder, written and delivered where your client actually reads: WhatsApp, SMS or email."
description: "Bundles the Bird connector (Bird's official MCP: your business's email, SMS and WhatsApp over OAuth) with Overdue Invoice Chaser (your list of overdue invoices turned into a friendly reminder → firm follow-up → final notice ladder), so every client gets the message that matches how late they are, over the channel they actually read — not a draft that stays in the chat."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: bird
skillSlugs: ["cobros-vencidos"]
---
## When to use

- You bill clients over WhatsApp, SMS or email, and chasing the ones who fall behind lives in your head: who owes, since when, and what you told them last time.
- You want the follow-up to escalate in steps based on how late each client is — a nudge first, a firm note later, the final notice at the end — instead of one angry message for everyone.
- You have written the request before and it died as a draft, because sending it by hand, per client and per stage, is exactly the work nobody gets to.

## What it does

Bundles two pieces that reinforce each other, in one install:

- **Bird (the connector)** is Bird's (formerly MessageBird) official hosted MCP: with your own account login (no API key to paste), the agent sends over your real channels — `email_send`, `sms_send`, `whatsapp_send`, one by one or in batch — checks what was sent and its delivery events, and uses your contacts and templates so the message reaches the right number or inbox. Bird's own docs put it like this: *"Send and receive across email, SMS, WhatsApp, and voice. One API, one contract"*.
- **Overdue Invoice Chaser (the skill)** turns your overdue list into a message ladder: the friendly reminder (days 1–7 late), the firm follow-up with a deadline (weeks 2–4) and the final notice (over a month), each with the invoice number, amount, due date and days late. It asks for what's missing (prior contact, agreed terms) instead of inventing it, and never invents interest, late fees or legal consequences that aren't in your terms.

**A real example:** *"These three clients are two weeks late; send them the reminder."* The skill drafts each firm follow-up with its amount and date, the connector matches them against your Bird contacts and sends each one over WhatsApp or SMS to the right number — and you review every message before it goes out.

## How to use

1. Install the Plugin and connect Bird — no API key; you sign in with your own account and approve the scopes for your session.
2. Hand over your overdue invoices: client, amount, due date, and what contact there has already been (if any). This pack does not read your billing system — you supply the list, exactly as the skill asks.
3. Review the drafted ladder: check that amounts, numbers and dates match your real invoice before sending.
4. Send over each client's channel: ask the agent to send the message (`whatsapp_send`, `sms_send`, `email_send`) and confirm each send, or copy it and send it yourself.

## Why the combo works

On its own, the skill is a good writer working blind — its own card says "the AI can't see your billing system", and its output is finished messages that someone still has to send one by one. On its own, the connector knows how to send over WhatsApp, SMS and email, but not what to say to a debtor or when to raise the tone. Together: the right collections ladder for each degree of lateness, delivered over the channel your client actually answers — the WhatsApp reminder where you used to send the appointment, the email where the formal invoices live.

## Limits

- **Half the data comes from you.** The Bird connector sees your messaging (sends, contacts, templates), not your billing system: there is no overdue-invoice list the agent can read from your account. The overdue list comes in from you, with its amounts and dates — and the skill asks for what's missing rather than filling the gap with something plausible.
- **Sending is a real action.** Every message really goes out to a real recipient and consumes your Bird account's credit or cost. Bird's MCP documentation declares no per-send confirmation step — treat each "send it" as a per-client decision, and review before you order it.
- **This job is not a campaign.** The ladder is one calibrated message per client and per stage; the batch-send tools (`email_send_batch`, `sms_send_batch`) exist in the catalog but are not part of this job.
- **WhatsApp may require an approved template** for proactive reminders outside the service window: the connector documents the template tools (`whatsapp_templates_*`) to create and manage them, and approval belongs to the channel, not the agent.
- The skill never promises the client will pay, and never threatens consequences that aren't in your terms. For a serious debt it is drafting help — not a lawyer or a collection agency.
- It is a server hosted by Bird (`mcp.bird.com`), not something running on your computer: what the agent can see and do is capped by what you requested, what you approved and what your account holds — and you can revoke it anytime in Connected apps.
