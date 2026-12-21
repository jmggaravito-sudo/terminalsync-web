---
name: Jotform
logo: /connectors/jotform.png
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Your Jotform forms and their responses, within reach of the agent"
simpleSubtitle: "Official Jotform MCP: create forms, read and summarize responses with your account login — no API key to paste."
devTitle: "Jotform MCP Connector"
devSubtitle: "Official hosted Jotform MCP server (mcp.jotform.com) — forms and responses over OAuth."
ctaUrl: "https://www.jotform.com"
tokenHelpUrl: "https://www.jotform.com/developers/mcp/?tab=mcp"
manifest:
  mcpServers:
    jotform:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.jotform.com"]
affiliate: false
tagline: "Your Jotform forms, within reach of the agent"
originalAuthor: "Jotform"
originalAuthorUrl: "https://github.com/jotform/mcp-server"
license: "MIT"
licenseUrl: "https://github.com/jotform/mcp-server/blob/master/LICENSE"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-21T00:00:00.000Z"
verifiedPackageVersion: null
---
**Jotform** is one of the most widely used online form platforms in the world: businesses use it to capture leads, take orders, register attendees, measure satisfaction and collect applications, and then read and analyze every response. The official Jotform MCP server gives your agent direct access to your forms and their responses — no API key pasted into TerminalSync, just the login of your own Jotform account. In Jotform's own words: *"Use Jotform from your AI assistant. Create forms, read responses, prepare documents for signature, and build apps."*

Ask *"Find my forms"* and the agent lists them for you. Ask *"Create a customer feedback form with a rating and a comment"* and it's built with its fields, ready to share. The connector also edits existing forms, reads a form's responses, summarizes them for you looking for patterns, and emails a form to whoever you want to fill it out.

### What you can ask

- *"Find my forms."*
- *"Create a customer feedback form with a rating and a comment."*
- *"Summarize this week's responses to my feedback form and tell me what comes up most."*
- *"Email the vendor signup form to juan@mycompany.com."*
- *"How many new responses did the contact form get this week?"*

Before asking the agent to create or change a form, or to send one to someone, review and explicitly approve that specific action. The official docs don't declare a server-enforced confirmation screen: the real boundary is what your Jotform account can already do. Connecting your account is not blanket approval for every write.

### How you connect

This connector **doesn't ask you to paste an API key**. It uses your Jotform account login:

1. Enable the connector in TerminalSync.
2. The `mcp-remote` bridge opens Jotform's login in your browser and asks you to approve access. The official docs describe it as *"You add our address and sign in to Jotform"* and *"You never paste a password or API key"*.
3. Come back to the connector and the tools are ready. If you want to cut access at any time: **My Account → Connected Apps → Jotform MCP → Clients**, pick the client and **Revoke**.

**Honest note:** this is a **server hosted by Jotform** (`https://mcp.jotform.com`), not something that runs on your computer. What the agent can see or do is bounded by what your Jotform account can already do — *"Your AI tool sees what your Jotform account can see. It cannot do more than your account can."* Using the MCP is free, but your Jotform plan limits still apply, and if you send too many requests in a row the server answers with a rate-limit error (HTTP 429). This connector uses the **main server**, which covers forms and responses; document signing (Jotform Sign) and client apps (Jotform Apps) live on separate product servers run by the vendor and are not part of this connector.

--- dev ---

Jotform publishes an **official remote MCP server** with an official repo under the vendor's org ([github.com/jotform/mcp-server](https://github.com/jotform/mcp-server)) and official docs at [jotform.com/developers/mcp](https://www.jotform.com/developers/mcp/?tab=mcp). The architecture is a **main server plus three product servers** (official endpoints table):

- Main server: `https://mcp.jotform.com` — *"Forms and responses, as text"*, the route the official docs offer for any remote MCP client ("any other MCP tool").
- Forms app: `https://mcp.jotform.com/mcp-app` — the main server's tools (minus `get_submissions`) plus previews and tables (MCP Apps).
- Sign app: `https://mcp.jotform.com/mcp-sign-v1` — documents for signature.
- Apps app: `https://mcp.jotform.com/mcp-jotform-apps-v1` — client portals and event apps.

The catalog manifest uses the **main server**. Auth is OAuth with the Jotform login in your browser: *"You sign in to Jotform in your browser. Your AI tool then keeps the connection for you. You never paste a password or API key."*

TerminalSync bridges the hosted endpoint locally with:

```
npx -y mcp-remote@latest https://mcp.jotform.com
```

**Smoke (2026-12-21):** `initialize` without credentials against `https://mcp.jotform.com` → 401 `NO_AUTH_HEADER`; `/.well-known/oauth-authorization-server` → 200 with issuer `oauth2.jotform.com`, a dynamic client registration endpoint (`register-public-client`), PKCE `S256` and scopes `readOnly` / `full`. The `mcp-remote` bridge reaches the authorization screen (verified with `smoke-remote-login`); completing the login needs a real Jotform account, so the flow was verified up to consent.

There are 7 tools on the main server, each with its official description:

- `search` — finds forms and apps.
- `create_form` — creates a form from your description.
- `edit_form` — changes a form.
- `fetch` — reads one form or response.
- `get_submissions` — lists the responses of a form.
- `assign_form` — sends a form to someone by email.
- `analyze_submissions` — summarizes responses and finds patterns.

The product servers carry additional tools (Forms app: `display_form`, `list_submissions`, `create_submission`, `get_embed_code`, `get_teams`; Sign: `create_sign_document`, `edit_sign_document`, `send_for_signature`, `get_signing_status`, `get_signing_links`, among others; Apps: `create_app`, `edit_app`) — out of scope for this connector. Watch out for shared names: *"Some tools have the same name on more than one server"* — `search` finds forms and apps on the main server, documents on the Sign app, and apps on the Apps app; each one works on its own server's product.

**Disclosure:** hosted server that reads and writes (creates and edits forms, emails forms out); scope is bounded by your account's permissions, and access is revoked from **My Account → Connected Apps → Jotform MCP → Clients**. In workspace organizations, the docs require an admin to install the connection (*"For workspace installs, an admin must install Jotform"*). Usage is free with Jotform plan limits applying; on request overload the server answers HTTP 429 (*"You sent too many requests. Wait and try again."*).

License: MIT (LICENSE in the official repo, *"Copyright (c) 2026 Jotform"*). Source: github.com/jotform/mcp-server + jotform.com/developers/mcp.
