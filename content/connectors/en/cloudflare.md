---
name: Cloudflare
logo: /connectors/cloudflare.svg
category: dev
markets: ["GLOBAL"]
status: available
simpleTitle: "Your sites and apps on Cloudflare, under the agent's eye"
simpleSubtitle: "Official Cloudflare MCP: DNS, zones, Workers, security and analytics across Cloudflare's APIs over OAuth."
devTitle: "Cloudflare MCP Connector"
devSubtitle: "Official Cloudflare API MCP server (mcp.cloudflare.com/mcp) — broad access across Cloudflare's APIs through code execution."
ctaUrl: "https://www.cloudflare.com"
tokenHelpUrl: "https://github.com/cloudflare/mcp-server-cloudflare"
manifest:
  mcpServers:
    cloudflare:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.cloudflare.com/mcp"]
affiliate: false
tagline: "Cloudflare infrastructure, from a conversation"
originalAuthor: "Cloudflare"
originalAuthorUrl: "https://github.com/cloudflare/mcp-server-cloudflare"
license: "proprietary"
licenseUrl: "https://www.cloudflare.com/terms/"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-14T12:00:00.000Z"
verifiedPackageVersion: null
---
**Cloudflare** is the web infrastructure platform behind millions of sites: DNS, CDN, security, Workers and more, all managed from one account. This connector is Cloudflare's **official remote MCP server** — the API server the vendor marks as **recommended**: in its own words, *"Best when you want broad access across Cloudflare's APIs through code execution"*.

That makes it the single door to everything you manage in Cloudflare: your domains and DNS records, zones and their settings, Workers scripts and their routes, storage (R2, KV, D1), load balancers, firewall and security rules, certificates, analytics — with the agent reading, summarizing and (where you approve) changing them through the official APIs.

### What you can ask

- *"Summarize the DNS records of my domain and flag anything that looks off."*
- *"List my Workers scripts and their routes, and tell me which ones I haven't touched in months."*
- *"Look up the current Cloudflare docs on Workers bindings and explain them for my setup."*
- *"How did my site's requests behave this week — anything worth worrying about?"*

### How you connect

This connector **doesn't ask you to paste an API key**. It uses OAuth with your Cloudflare account:

1. Enable the connector in TerminalSync.
2. The `mcp-remote` bridge opens Cloudflare's login in your browser and registers itself through the server's published dynamic client registration.
3. Sign in and approve. What the agent can reach is bounded by the scopes you approve and by your Cloudflare account's own permissions.

**Honest note:** this is a **server hosted by Cloudflare** (`https://mcp.cloudflare.com/mcp`) — a stateless Streamable HTTP handler, not something that runs on your computer. The approved scopes travel with the connection, and they are broad: Cloudflare's OAuth metadata publishes the API permission families of the whole platform (from `dns.read`/`dns.write` and `zone.read` to `workers-scripts.*`, `r2-*`, `billing:read`), so grant deliberately. Some features *"may require a paid Cloudflare Workers plan"*. And this connector is **developer infrastructure**: it assumes you or your dev manage Cloudflare today — a business owner without a Cloudflare setup won't have anything to connect.

--- dev ---

Cloudflare documents its MCP offering in the official repo `cloudflare/mcp-server-cloudflare`. The catalog manifest uses the **recommended API server** at `https://mcp.cloudflare.com/mcp`; the README lists the other active official servers (all Streamable HTTP `/mcp`): Documentation (`https://docs.mcp.cloudflare.com/mcp` — *"Get up-to-date reference information on Cloudflare"*), Container (`https://containers.mcp.cloudflare.com/mcp` — *"Spin up a sandbox development environment"*), Browser Run (`https://browser.mcp.cloudflare.com/mcp` — *"Fetch web pages, convert them to markdown and take screenshots"*), Digital Experience Monitoring (`https://dex.mcp.cloudflare.com/mcp` — *"Get quick insight on critical applications for your organization"*), Cloudflare One CASB, Blog and Demo Day.

Auth is **OAuth** via Cloudflare's login: the live metadata (`/.well-known/oauth-authorization-server`) publishes `registration_endpoint: https://mcp.cloudflare.com/register`, grants `authorization_code` + `refresh_token`, PKCE `S256`, and **405 scopes** spanning the platform's API permission families (`dns.*`, `zone.*`, `workers-*`, `workers-scripts.*`, `r2-*`, `queues.*`, `ssl-and-certificates.*`, `account-settings.*`, `billing:read`…). For API-driven custom integrations (e.g. OpenAI Responses API) the README instead requires *"an API token that has the scopes (permissions) required for that particular MCP server"* — not this catalog's flow. The smoke for this card reached the authorization step (`mcp-remote` + DCR, 2026-12-14).

Legacy per-product servers (Radar, Observability, AI Gateway, Audit Logs, AutoRAG, DNS Analytics, GraphQL, Logpush, Workers Bindings, Workers Builds) are listed in the README as **deprecated**: *"migrate to the API MCP Server"* — their capabilities now live behind this unified server.

License: proprietary SaaS terms (Cloudflare Terms, `cloudflare.com/terms/`). Source: official repo README `github.com/cloudflare/mcp-server-cloudflare` + live `mcp.cloudflare.com/.well-known/oauth-authorization-server` metadata (2026-12-14).
