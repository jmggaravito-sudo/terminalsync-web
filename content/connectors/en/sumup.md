---
name: SumUp
logo: /connectors/sumup.png
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Your SumUp merchant and payments from the chat"
simpleSubtitle: "Official SumUp MCP: review transactions and create checkouts over OAuth — no API key to paste."
devTitle: "SumUp MCP Connector"
devSubtitle: "Official SumUp-hosted MCP (mcp.sumup.com/mcp) — merchant profile, transactions and checkouts over OAuth."
ctaUrl: "https://sumup.com"
tokenHelpUrl: "https://developer.sumup.com/tools/llms/mcp-server/"
manifest:
  mcpServers:
    sumup:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.sumup.com/mcp"]
affiliate: false
tagline: "Your SumUp payments, within reach of the agent"
originalAuthor: "SumUp"
originalAuthorUrl: "https://developer.sumup.com/tools/llms/mcp-server/"
license: "Apache-2.0"
licenseUrl: "https://github.com/sumup/sumup-mcp/blob/main/LICENSE"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: false
installableForAiReason: "needs-oauth"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-07T14:14:12.000Z"
verifiedPackageVersion: null
---
**SumUp** is the payments platform millions of small businesses use to take card payments, payment links and point-of-sale sales. The official SumUp MCP server lets your agent query your merchant profile, review your transactions and create checkouts directly — no API key pasted into TerminalSync, just your own SumUp account login.

Ask *"Show me my merchant profile and my latest transactions"* and you see the state of your payments without opening the SumUp dashboard. Ask *"Create a checkout for 12.34 EUR with a unique reference and return its ID, without processing the payment"* — which is exactly SumUp's own docs example — and the checkout is created ready to charge.

One thing to know, straight from SumUp's docs: before trying payment flows, connect a **sandbox merchant account** — *"Before testing payment workflows, connect a sandbox merchant account"* — so the agent practices on the test account and not on real money. Also, SumUp API keys (`sup_sk_...`) **are not valid** for this hosted server: *"If you configured a `sup_sk_...` Bearer token, remove it and reconnect through OAuth."*

### What you can ask

- *"Show me my SumUp merchant profile and my latest transactions."*
- *"Create a checkout for 12.34 EUR with a unique reference and return its ID. Do not process the payment."*
- *"What happened to the checkout you created yesterday? Show me its status."*
- *"Set up a payment workflow with the Cloud API to charge my web orders."*
- *"Read SumUp's documentation about checkouts and summarize it for me."*

Before anything that creates or moves payments — creating a checkout or processing a payment — your agent asks you to confirm first.

### How you connect

This connector **doesn't ask you to paste an API key**. The connection is with your own SumUp account login:

1. SumUp's docs put it plainly: the client *"asks you to authorize access in your browser"* and *"The hosted server accepts OAuth access tokens issued for the MCP resource"*. The official guide is at [developer.sumup.com](https://developer.sumup.com/tools/llms/mcp-server/).
2. The connector can only see and do what that OAuth grant allows.

**Honest note:** this is a server **hosted by SumUp** (`https://mcp.sumup.com/mcp`), not something that runs on your computer. Queries and charges run inside your SumUp account, and what the agent can do is bounded by the OAuth grant you approve. One install note: SumUp's authorization server does not offer dynamic client registration, so today the login can't be completed from TerminalSync — the connector is marked as not installable by the agent (same as Zoom) and the connection is left to clients that support this OAuth directly. The docs declare no plan requirements or country restrictions for the server; what they do ask is to test payment flows against a sandbox account before touching production.

--- dev ---

SumUp publishes an official **remote MCP server** at `https://mcp.sumup.com/mcp` — in its docs' words, the *"Hosted server"* that *"supports Streamable HTTP at `/mcp` and the legacy SSE transport at `/sse`"* — documented at `developer.sumup.com/tools/llms/mcp-server/`. Auth follows the MCP **OAuth resource-server flow**, per the official README of the `sumup/sumup-mcp` repo: *"The worker publishes protected resource metadata that points clients to the SumUp authorization server"*; the client *"discovers the SumUp authorization server through the endpoint's protected resource metadata"*, *"asks you to authorize access in your browser"* and sends `Authorization: Bearer <access-token>`; *"Bearer tokens must be JWT access tokens issued by `SUMUP_AUTH_HOST` and valid for the worker resource URL"*. SumUp API keys do not work here: *"SumUp API keys such as `sup_sk_...` are not valid Bearer tokens for the hosted server"* — and the docs say to remove one and reconnect through OAuth if you configured it.

The README describes the infrastructure: *"This package runs as a Cloudflare Worker and serves the MCP transport for SumUp"*, with both routes *"pinned to a Durable Object so MCP session state survives across requests within the same Worker deployment"*.

Tool surface per the official docs (capabilities, not a flat tool list): *"Query your merchant profile and review transactions"*, *"Create checkouts and inspect their status"*, *"Build payment workflows with the Cloud API"*, and *"Read SumUp developer documentation and the OpenAPI specification through MCP resources"* — the server exposes the docs index (`developer.sumup.com/llms.txt`) and the OpenAPI specification (`developer.sumup.com/openapi.json`) as MCP resources. The docs' verbatim official example, for a sandbox connection: *"create a checkout for 12.34 EUR with a unique reference and return its ID. Do not process a payment."*

TerminalSync bridges the hosted endpoint locally with:

```
npx -y mcp-remote@latest https://mcp.sumup.com/mcp
```

The vendor's open-source repo (`github.com/sumup/sumup-mcp`, Apache-2.0, read verbatim in this run) documents this hosted server; the npm package `@sumup/mcp` (repo `sumup/sumup-agentkit`) also exists — the agent toolkit's local variant is not shipped: the official docs document the hosted server. The docs declare no plan requirements; live charges need a SumUp merchant account, and for testing payment flows the docs ask you to connect a sandbox merchant first.

**Install blocker (verified 2026-12-07 with `smoke-remote-login`):** SumUp's authorization server **declares no `registration_endpoint`** — without dynamic client registration, `mcp-remote` cannot complete the browser login, so the connector ships with `installableForAi: false` / `needs-oauth` (the Zoom pattern): the login is left to clients with an OAuth client pre-registered with SumUp. Re-run the smoke if SumUp publishes DCR and flip to `installableForAi: true`.

License: Apache-2.0 (LICENSE of the `sumup/sumup-mcp` repo). Source: developer.sumup.com/tools/llms/mcp-server/ + README of github.com/sumup/sumup-mcp.
