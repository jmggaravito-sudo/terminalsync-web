---
name: Cash Flow Projection
logo: /skills/flujo-caja.svg
category: finance
vendors: ["claude"]
author: "TerminalSync"
status: available
tagline: "Will your cash cover what's coming? See the next weeks before you spend"
description: "Builds a week-by-week cash projection (4–13 weeks) using only the numbers you provide: bank balance, payments you already know are coming, fixed costs, payroll. It flags the weeks where the balance drops below your cushion, ranks the levers by how fast they move the gap, and closes with an honest verdict. It is not financial advice and does not replace your accountant."
license: "proprietary"
marketplaceSource: "terminalsync"
compatibleWith: ["claude"]
---
## When to use

- You want to know whether the money in the bank will cover the next 4–13 weeks: payroll, rent, suppliers.
- A client is paying late and you need to see in which week it starts to hurt.
- You are deciding whether you can afford a hire, a purchase or a new location before spending.

Do not use it for tax filings or official accounting, for investment decisions, or to build a projection with invented numbers to show a bank or an investor — that is done with your real books and your accountant.

## What it does

- **Builds the week-by-week projection** using only numbers you provide: current balance, payments already known (and in which week), fixed costs, variable costs, payroll amounts and dates, known one-off expenses.
- **Keeps every assumption visible and labeled** (collection days, growth, one-offs): nothing is invented silently; anything missing stays as a flagged assumption you must replace with your real number.
- **Flags the cash gap**: the exact weeks where the projected balance falls below zero — or below your minimum cushion — and how much would be needed to avoid the dip.
- **Ranks the levers by speed**: collecting what you are owed faster, postponing a purchase, cutting a recurring cost, renegotiating terms — with the arithmetic of how much each one moves the gap.
- **Does not give financial or investment advice, and says so**: the projection is a scenario built from your inputs, not a prediction of what will happen.
- **Closes with a Veredicto (always)**: a 0–100 score of how healthy the projected cash position looks based only on the data you gave; a semaphore (🟢 80+ healthy cushion, you can commit the spend; 🟡 50–79 act, but close these gaps first; 🔴 <50 there is a projected gap or missing data, not yet); the single highest-impact action; and the honesty caveat: the score reflects what the model could see of the scenario you described — real bank movements rule.

## How to use

1. Share: current balance, expected income per week (with dates if you have them), fixed monthly costs, payroll amounts and dates, and any one-off expenses you already know about.
2. Say the horizon: "the next 8 weeks" is the usual.
3. Ask: *"Build my cash flow projection and tell me if I can make Friday's payroll"* — or whatever decision is on your desk.
4. Replace every labeled assumption with your real number and run it again if you want the decision re-checked.

## Best for

Owners of small businesses and teams of 1–20 who run cash on a spreadsheet of bank statements and need to know whether they can make Friday's payroll before it is Friday. Not a replacement for your accountant.
