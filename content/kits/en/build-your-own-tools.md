---
name: Build Your Own Tools Kit
logo: /logos/ts-kit.svg
category: dev
status: available
tagline: "When the tool your business runs on has no connector here, build it: an MCP server for the API, a skill for the know-how, and a repo that keeps both."
description: "A coherent dev bundle for the developer or technical operator who needs an assistant tool that the marketplace doesn't sell: scaffold the missing MCP connector against the real API, package the recurring know-how as a skill, and version both in a GitHub repo so the work iterates instead of evaporating."
marketplaceSource: "terminalsync"
items:
  - kind: skill
    slug: mcp-builder
    reason: "The build process for the missing piece — scaffolding an MCP server against a real API, defining its tools, handling auth and errors, and testing it — so the connector gets written the way servers actually work instead of guessed."
  - kind: skill
    slug: skill-creator
    reason: "The packaging process for the other half — turning the know-how of how your company actually uses that tool into a SKILL.md the assistant loads, so the same judgment doesn't have to be re-explained in every session."
  - kind: connector
    slug: github
    reason: "The home the work needs — the server code and the skill live in a repo, get committed and reviewed, and stay reachable when the API changes or a new gap appears, so the tool is maintained rather than abandoned after the first chat."
---
## Who it is for

The developer or technical operator of a small company whose day-to-day tool — the CRM, the invoicing app, the ERP, the internal API everyone works through — has no connector in the marketplace. The recurring job this kit covers is closing that gap yourself: build the missing connector, package the know-how around it, and keep both maintained.

Use it when the recurring frustration is *"the assistant is great, but it can't touch our actual system"* — and the choice today is between waiting for someone to publish a connector and writing the glue by hand, with nothing that shows how.

## What it helps you do

This kit covers the loop of producing a tool the assistant can use, from the gap to the working piece to the place that keeps it:

- **Build the connector**: scaffold an MCP server against the tool's real API — define the tools the workflow needs, handle authentication and errors, and test the server before trusting it.
- **Package the know-how**: capture how your company actually uses that tool — the fields that matter, the steps that must happen in order, the things that should never be touched — as a skill the assistant carries into every session.
- **Keep it alive**: commit the server and the skill to a repo, review changes before they land, and revisit the code when the API shifts or a new gap shows up.

The expected outcome: the missing integration stops being a blocked wish and becomes a maintained asset — **build → package → version.**

## What's included

### Skills

- **MCP Builder** — the construction half. Works through building and refining an MCP server for a real API: tool design, schemas, auth, error handling, and the testing pass that separates a demo from something you can leave running.
- **Skill Creator** — the packaging half. Guides turning recurring know-how into a well-structured skill — what belongs in it, what stays out, how it should trigger — so the assistant doesn't just have the tool but knows how your team uses it.

### Connectors

- **GitHub** — where the result lives. The server code and the skill file get committed, branched, and reviewed in a repo, which is what makes the tool maintainable: the next change starts from version control, not from a lost transcript.

## How to use it

1. Install the kit and connect GitHub so the work has somewhere to land; create the repo for your tool before writing code.
2. Name the gap in one line: the system, the actions the assistant should be able to take, and what must never happen. That's the brief.
3. Ask MCP Builder to scaffold the server against that system's real API docs — tools, auth, error handling — and run its testing pass before you connect anything real to it.
4. Ask Skill Creator to package the workflow know-how: what the assistant should always do around that tool, and what it must refuse.
5. Commit the server and the skill to the repo, review the diff like any other code, and wire the pieces into your setup. When the API changes or the workflow grows, the repo is where the fix starts.

## Why these pieces belong together

The kit follows the real loop of producing a working integration, not a pile of dev tools:

- MCP Builder covers **the tool** — a server that actually speaks to the system, tested before it's trusted.
- Skill Creator covers **the judgment** — the part of the workflow that lives in your team's head, captured where the assistant can use it.
- GitHub covers **the after** — version control is what turns a one-off script into something that survives the next API change.

Installed separately, you can build a server and never capture the know-how, or capture the know-how with nothing to run it against, and either way the work lives in one chat window. Installed together, one path covers the loop: **build the connector → package the know-how → keep both in the repo.**

Nothing else in the catalog covers this job: the other dev kits assume the pieces already exist (Code Review & Triage works on code you already have, Ship a Supabase App ships an app on existing connectors). This one is for the case where the piece itself is the missing thing.

## Limits

- **It produces code, not a published catalog item.** What you build runs in your own setup; getting a connector or skill into the TerminalSync marketplace is a separate, reviewed process — this kit doesn't publish anything for you.
- **It assumes an API to build against.** If the target system has no API at all (desktop-only software, a paper process), there's nothing to scaffold; the kit can't automate a tool that can't be reached.
- **The GitHub connector needs a personal access token** with repo scope; everything it can read or write is bounded by that token. Keep the work in a repo you control, and never paste real customer data or secrets into the code or the skill — test against sandboxes and placeholders.
- **Testing is your responsibility before real use.** The MCP Builder skill includes a testing pass, but a server that writes to a live business system should be tried read-only first, by you, before the assistant relies on it.
- **It is a dev job.** If nobody on the team reads code, this kit isn't the answer — the right move is documenting the need for the Connector Loop or hiring the half-day of dev work it takes.
