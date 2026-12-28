---
name: Canva
logo: /plugins/canva.svg
category: marketing
status: available
tagline: "Every design your agent makes comes out on-brand, not generic."
description: "Bundles the Canva connector (official Canva MCP: design generation, editing, export and brand-asset management over your own Canva login) with Brand Guidelines (turns whatever brand material you have into a working brand sheet and applies it), so the designs the agent produces for you follow your colors, your type and your tone instead of inventing them."
author: "TerminalSync"
marketplaceSource: "terminalsync"
connectorSlug: canva
skillSlugs: ["brand-guidelines"]
---
## When to use

- You make social posts, flyers, decks or campaign assets in Canva, and each one starts a small debate about which blue is actually yours.
- You want the agent to produce the next design for you — but on your brand, not on whatever colors a generic prompt reaches for.
- Your brand lives in scattered material (a guide, your website, past posts, an old flyer) rather than in a design system someone maintains.

## What it does

Bundles two pieces that reinforce each other, in one install:

- **Canva (the connector)** is the official hosted Canva MCP: with your own Canva login (no API key to paste), the agent generates, edits and finds designs, works with your assets and brand files, and exports the result (PDF, PNG, JPG, PPTX, MP4).
- **Brand Guidelines (the skill)** builds a brand sheet before any output — colors with their exact values, typography with a fallback, tone rules in plain words, an explicit do/don't list — from whatever material you hand it, and applies those values to what it makes. Anything you didn't give it is marked "not defined": it never picks a color or a font and presents it as your brand.

**A real example:** *"Generate a social post for this week's promo."* The agent produces the design in Canva following the brand sheet — your primary color, your type, your do/don'ts — instead of a tasteful guess, and exports it ready to publish. If a draft drifts ("this heading uses #1A73E8, your primary is #0B5CFF"), the skill points at the exact element that broke the brand.

## How to use

1. Install the Plugin and connect Canva — no API key; you log in with your own account.
2. Hand the skill your brand material: paste the guide text, describe your colors and tone, or point at material that shows the brand.
3. Review the brand sheet it returns first — that's your chance to correct a value it read wrong ("the gray is #6B7280, not that one").
4. Ask for the design: "make the flyer", "generate this week's post", "export it as PNG for the newsletter."

## Why the bundle works

The connector alone can produce designs, but "make me a post" with no brand rules lands wherever the generic default does. The skill alone writes a careful brand sheet that never reaches an actual canvas. Together: the designs are generated in Canva following the sheet, and a draft that drifts gets pointed at the exact element that broke it — in the file you actually publish.

## Limits

- **Brand kits are plan-gated by Canva, and this pack doesn't claim them.** The connector's own docs note that brand kits and autofill templates are Canva Enterprise features. On other plans the agent *follows* your brand sheet when generating — it does not write the sheet into a Canva Brand Kit.
- The skill works from the material you hand it: it cannot see your logo files, cannot verify a font is licensed for your use, and says so instead of faking it. A logo, packaging or print-production job still needs a designer.
- Some design operations are plan-gated too — resizing, in particular, is a Canva Pro+ feature per the connector's docs; the agent hits the same wall your own account does.
- Generating and editing happen in your Canva account at your own access level: what the agent can touch matches what you can, and some capabilities depend on your plan.
