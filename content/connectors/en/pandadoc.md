---
name: PandaDoc
logo: /connectors/pandadoc.png
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Your PandaDoc proposals, contracts and signatures from the chat"
simpleSubtitle: "Official PandaDoc MCP: create, send and track your documents over OAuth — no API key to paste."
devTitle: "PandaDoc MCP Connector"
devSubtitle: "Official PandaDoc-hosted MCP (mcp.pandadoc.com/v1/mcp) — documents, templates and signatures over OAuth."
ctaUrl: "https://www.pandadoc.com"
tokenHelpUrl: "https://developers.pandadoc.com/docs/getting-started-with-mcp"
manifest:
  mcpServers:
    pandadoc:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.pandadoc.com/v1/mcp"]
affiliate: false
tagline: "Your PandaDoc proposals and contracts, within reach of the agent"
originalAuthor: "PandaDoc"
originalAuthorUrl: "https://developers.pandadoc.com/docs/getting-started-with-mcp"
license: "proprietary"
licenseUrl: "https://www.pandadoc.com/terms-of-service/"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-07T14:14:12.000Z"
verifiedPackageVersion: null
---
**PandaDoc** is the document automation platform sales teams use for proposals, quotes, contracts and eSignatures: you start from a template, fill in the customer's details and send the document out for signature. The official PandaDoc MCP server lets your agent read, create and update your documents and templates directly — no API key pasted into TerminalSync, just your own PandaDoc account login.

Ask *"Create a new contract from the Master Services Agreement template for Acme Corp, with a $50,000 contract value"* and the document is created ready to send. Ask *"Which documents are waiting for signatures, and for how long?"* and you get the list with recipient names and how long each one has been pending. It's built for creating documents, tracking their status, sending reminders to those who haven't signed, searching across your contracts and building reports.

One thing to know, straight from PandaDoc's docs: each connection is tied to **a single workspace** — *"One workspace per connection"* — and the agent can only do what your role in PandaDoc already allows — *"Your permissions, never more."*

### What you can ask

- *"List my 5 most recently created PandaDoc documents."*
- *"Create a new contract from the 'Master Services Agreement' template for Acme Corp with a $50,000 contract value."*
- *"Find all documents currently waiting for signatures, showing recipient names and how long they've been pending."*
- *"Send reminder emails to all recipients who haven't signed in the last 7 days."*
- *"Show me all contracts worth more than $100,000 that were signed last quarter."*
- *"Create a report showing document completion rates by month and average signing time."*

Before anything that changes your documents — creating one, updating it or sending it out for signature — your agent asks you to confirm first.

### How you connect

This connector **doesn't ask you to paste an API key**. It uses your own PandaDoc account login:

1. Enable the connector in TerminalSync.
2. The `mcp-remote` bridge opens PandaDoc's login in your browser and you approve access in two steps.
3. PandaDoc's docs put it plainly: *"The server uses OAuth, so you don't need an API key: your client's config only holds the server URL."* The connector can only see and do what your role in PandaDoc already allows. The official guide is at [developers.pandadoc.com](https://developers.pandadoc.com/docs/getting-started-with-mcp).

**Honest note:** this is a server **hosted by PandaDoc** (`https://mcp.pandadoc.com/v1/mcp`), not something that runs on your computer. Your documents and templates are read and written inside your PandaDoc account, and what the agent can do is bounded by your role's permissions. If your account is in the European region, the `.eu` endpoint is used instead (the dev section explains it), because authentication fails when the server's region doesn't match your account's region.

--- dev ---

PandaDoc publishes an official **remote MCP server** at `https://mcp.pandadoc.com/v1/mcp` (global) with a European variant for pandadoc.EU accounts at `https://mcp.pandadoc.eu/v1/mcp`, documented at `developers.pandadoc.com/docs/getting-started-with-mcp`. The page calls it the *"remote PandaDoc MCP server"* and documents no local install. Auth is OAuth with a PandaDoc account login — *"Sign in with your PandaDoc account"*; the client opens an external page where you approve with *"Allow access"* and then *"Authorize"*, and on client config: *"The server uses OAuth, so you don't need an API key: your client's config only holds the server URL"* — compatible clients *"register themselves with the server automatically when you connect"* (dynamic client registration).

Region: the docs require the server's region to match the account's region — *"Authentication fails if the region of the server URL doesn't match the region of your account"* — and *"each server returns only the documents and templates stored in its own region"*. This connector uses the global endpoint; a European-region account must point its manifest at `https://mcp.pandadoc.eu/v1/mcp`. Disclosure from PandaDoc's own docs: *"There is no PandaDoc connector in the Claude connector directory for the European region"* — the directory listing *"connects to the global server only"*, and for EU accounts the page says *"Do not install the PandaDoc listing from the directory"*: add the connector as a custom connector with the `.eu` URL instead.

Tool surface by use-case category per the official docs: creating documents (*"Create documents"*, from templates with a contract value), tracking status (*"Track status"*), sending reminders (*"Send reminders"*), search and filters (*"Search & filter"*), and analytics (*"Analytics"*). The page does not publish a flat tool list — the examples in the simple section are the docs' official prompts, translated.

TerminalSync bridges the hosted endpoint locally with:

```
npx -y mcp-remote@latest https://mcp.pandadoc.com/v1/mcp
```

The config the docs give for Claude Code: `claude mcp add pandadoc --transport http https://mcp.pandadoc.com/v1/mcp` (the EU variant swaps in the `.eu` host). Declared requirements: a PandaDoc account plus a client from its *"supported MCP clients"* list; the page mentions no plan requirements or usage limits.

License: proprietary SaaS terms (PandaDoc terms of service, `pandadoc.com/terms-of-service/`). Source: developers.pandadoc.com/docs/getting-started-with-mcp.
