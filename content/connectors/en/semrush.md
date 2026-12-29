---
name: Semrush
logo: /connectors/semrush.svg
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Your SEO and keywords, explained in plain words"
simpleSubtitle: "Semrush's official MCP server: rankings, backlinks, traffic and competitors read from your live Semrush data."
devTitle: "Semrush MCP connector"
devSubtitle: "Semrush's official hosted MCP (mcp.semrush.com/v2/mcp) — SEO, traffic, market and project reports on the v4 API."
ctaUrl: "https://www.semrush.com"
tokenHelpUrl: "https://developer.semrush.com/api/introduction/semrush-mcp/"
manifest:
  mcpServers:
    semrush:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.semrush.com/v2/mcp"]
affiliate: false
tagline: "Your SEO data, readable by conversation"
originalAuthor: "Semrush"
originalAuthorUrl: "https://www.semrush.com/mcp/"
license: "proprietary"
licenseUrl: "https://www.semrush.com/terms/"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-28T12:00:00.000Z"
verifiedPackageVersion: null
---
**Semrush** is the SEO and online-marketing platform businesses use to answer *"where do we rank on Google?"*, *"who links to us?"* and *"what is my competitor doing?"*. Its official connector is a **hosted MCP server**: in its own words, *"Semrush MCP is a way to use live Semrush data and tools directly in AI assistants like Claude, ChatGPT, Gemini, and more"*.

What that means in practice: your agent reads your **live Semrush data** — keywords and rankings, backlinks, website traffic, market data and your Semrush projects — and uses it to answer questions, compare against competitors and build reports. Access is organized around Semrush API **reports**: the connector ships discovery tools to see which reports your plan offers, plus a tool to check each report's parameters (`get_report_schema`) before requesting it.

### What you can ask

- *"Where do we rank for our main keywords, and what changed this week?"*
- *"Audit my domain's backlinks: who links to us, and which links did we lose?"*
- *"Compare my website's traffic against my competitor's and tell me where they're beating us."*
- *"Build a report with the keywords worth writing a new article for."*

### How you connect

This connector **does not ask you to paste any API key**. It uses OAuth with your Semrush account:

1. Activate the connector in TerminalSync.
2. The `mcp-remote` bridge opens the Semrush login in your browser — *"Most supported AI assistants use OAuth to connect automatically"*.
3. Review the access on the permission screen and approve it: *"On a permission screen, review access request to your Semrush account, then click Approve"*.

**Honest disclosure:** this is a **server hosted by Semrush** (`https://mcp.semrush.com/v2/mcp`), not something running on your computer. It requires an eligible Semrush subscription with an API units package and **is not free** — every request consumes the same units as a direct request (*"Requests made through Semrush MCP use the same API units as direct API requests"*). And the agent's answers need checking: the official docs warn *"AI responses may be incomplete or inaccurate"* and ask you to verify them *"before using for decisions, publication, or other critical tasks"*.

--- dev ---

Semrush publishes its MCP server as a **remote/hosted** server, documented at `developer.semrush.com/api/v4/semrush-mcp/server-setup`. Endpoint: `https://mcp.semrush.com/v2/mcp` (*"This server uses streamable HTTP transport only"*). There is no local stdio package; the catalog bridge is the generic client pattern:

```
npx -y mcp-remote@latest https://mcp.semrush.com/v2/mcp
```

Auth is **OAuth by default** (*"OAuth is the default MCP server authentication approach. No additional configuration or headers are required."*). Documented alternative for clients without OAuth: an API key in the `Authorization: Apikey YOUR_API_KEY` header. The setup page does not document scopes.

The surface is **report-oriented**, not one tool per resource: *"Use the Semrush MCP discovery tools to see which reports are available"* and *"Check a report's parameters with `get_report_schema`"*. Costs in API units (verbatim examples from the official table): *"Monthly Domain Summaries Trend"* — *"10 units per row"*; *"Backlinks Overview"* — *"45 units per request"*; *"Position Tracking SEO Multi Overview"* — *"10 units per campaign occurrence, counted for each keyword"*. Reports such as Semrush Local consume no units (*"Some reports, such as those from Semrush Local, use no API units."*); *"Reusing results or working from your files costs no additional API units as long as your assistant makes no new Semrush requests"*; *"A prompt has no fixed API unit cost."*

Requirements: *"You'll need an active Semrush One, SEO Classic, or Trends API subscription to use Semrush MCP"* — plans include *"a minimum of 50,000 MCP API units included, which reset every monthly billing cycle"*. Data scope depends on the subscription: *"Depending on your subscription, Semrush MCP provides access to SEO, website traffic, market, and project data."* Verbatim warnings from the docs: *"AI responses may be incomplete or inaccurate"*; *"Semrush cannot guarantee the accuracy or reliability of AI agents and is not liable for outcomes based on their use."*

License: proprietary SaaS (`semrush.com/terms/`). Sources: `semrush.com/mcp/` + `developer.semrush.com/api/introduction/semrush-mcp/` + `/api/v4/semrush-mcp/server-setup` + `/api/v4/semrush-mcp/api-units`. Logo: official (simple-icons `semrush`, brand `#FF642D`, declared source `https://www.semrush.com`).
