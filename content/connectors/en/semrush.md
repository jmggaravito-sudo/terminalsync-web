---
name: Semrush
logo: /connectors/semrush.svg
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Your SEO questions, answered with your own data"
simpleSubtitle: "Official Semrush MCP: keywords, backlinks, rankings and competitor moves over OAuth with your Semrush account."
devTitle: "Semrush MCP Connector"
devSubtitle: "Official hosted Semrush MCP (mcp.semrush.com/v2/mcp) — SEO, traffic, market and project data over Streamable HTTP."
ctaUrl: "https://www.semrush.com"
tokenHelpUrl: "https://developer.semrush.com/api/introduction/semrush-mcp/"
manifest:
  mcpServers:
    semrush:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.semrush.com/v2/mcp"]
affiliate: false
tagline: "SEO and competitor data, at the reach of a question"
originalAuthor: "Semrush"
originalAuthorUrl: "https://developer.semrush.com/api/introduction/semrush-mcp/"
license: "proprietary"
licenseUrl: "https://www.semrush.com/company/legal/"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-14T12:00:00.000Z"
verifiedPackageVersion: null
---
**Semrush** is the online-visibility platform businesses use to understand how they show up in search: keyword rankings, backlinks, competitor moves and site health. Its official connector is a **hosted MCP server**: in its own words, *"The Semrush Model Context Protocol (MCP) server gives AI tools secure access to Semrush API data"*, covering *"SEO, website traffic, market, and project data"* depending on your subscription.

In practice your agent can research keywords (search volume, difficulty, intent and cost per click, clustered by topic), audit backlinks (anchors, toxicity, gaps against the sites that outrank you), analyze what actually ranks for a query before you write for it, track how you and your rivals move in search, and run technical checks on your site. Semrush also publishes an official skills library (`github.com/semrush/skills`) that tells the agent which tools to call and in what order — the playbook of an SEO specialist, one question at a time.

### What you can ask

- *"Where do we rank for our main keywords this week, and what changed?"*
- *"Which keywords are worth writing about next — volume, difficulty and intent?"*
- *"Compare our backlink profile with the competitor that outranks us. What gaps should we close first?"*
- *"Audit the technical side of my site and tell me what to fix first."*

### How you connect

This connector **doesn't ask you to paste an API key**. It uses OAuth with your Semrush account:

1. Enable the connector in TerminalSync.
2. The `mcp-remote` bridge opens Semrush's login in your browser — *"Most supported AI assistants use OAuth to connect automatically"*; on the permission screen you *"review access request to your Semrush account, then click Approve"*.
3. Sign in and approve. What the agent can reach is bounded by your Semrush subscription and API access.

**Honest note:** this is a **server hosted by Semrush** (`https://mcp.semrush.com/v2/mcp`), not something that runs on your computer. It needs an eligible subscription: *"You'll need an active Semrush One, SEO Classic, or Trends API subscription to use Semrush MCP"*, with *"a minimum of 50,000 MCP API units included"* per month depending on plan — and *"Requests made through Semrush MCP use the same API units as direct API requests"*. Semrush itself warns that *"AI responses may be incomplete or inaccurate, so always verify them before using for decisions, publication, or other critical tasks."*

--- dev ---

Semrush publishes its MCP server as a **remote/hosted server**, documented at `developer.semrush.com/api/introduction/semrush-mcp/` (client setup: `/api/v4/semrush-mcp/server-setup`). Endpoint: `https://mcp.semrush.com/v2/mcp` — the docs are explicit: *"This server uses streamable HTTP transport only"*. There is no local stdio package; the catalog bridge is the generic client pattern:

```
npx -y mcp-remote@latest https://mcp.semrush.com/v2/mcp
```

Auth is **OAuth by default** — *"OAuth is the default MCP server authentication approach. No additional configuration or headers are required"* — and the endpoint publishes dynamic client registration (`registration_endpoint` served via `oauth.semrush.com`/`api.semrush.com`, PKCE `S256`, scope `mcp.access`), which is what lets `mcp-remote` register itself and land on the Semrush login page. Clients that don't support OAuth can pass an API key instead: *"The API key must be passed in the Authorization header in the following format: `Authorization: Apikey YOUR_API_KEY`"* — the catalog uses the OAuth flow, not this header. Official setup guides exist for Claude, Claude Code, ChatGPT, Copilot, Cursor, VS Code, Perplexity and Notion; the official skills repo (`github.com/semrush/skills`, Apache-2.0) documents the intended workflows — *"the skill defines the workflow, and the MCP server provides the underlying SEO data and tools"*.

The docs do not publish a static tool list — tool discovery happens live over MCP, and every call consumes the same API units as direct API requests. Endpoint-versioning note: the live `/.well-known/oauth-protected-resource` metadata advertises resource `https://mcp.semrush.com/v1/mcp` while the documented client-setup endpoint is `/v2/mcp`; this catalog follows the documented `/v2/mcp`, which answered `401` unauthenticated (correct) and reached the authorization step in the 2026-12-14 smoke.

License: proprietary SaaS terms (Semrush Legal, `semrush.com/company/legal/`). Source: developer.semrush.com/api/introduction/semrush-mcp/ + `/api/v4/semrush-mcp/server-setup` + semrush.com/mcp FAQ + official skills repo `github.com/semrush/skills`.
