---
name: Nuvemshop
logo: /connectors/nuvemshop.png
category: automation
markets: ["BR"]
status: available
simpleTitle: "Ask your Nuvemshop store what's selling and what's running out"
simpleSubtitle: "Official Nuvemshop MCP: products, stock, orders, customers, coupons, promotions and themes over OAuth — no API key to paste."
devTitle: "Nuvemshop MCP Connector"
devSubtitle: "Official hosted Nuvemshop/Tiendanube MCP (admin-mcp.nuvemshop.com.br) — catalog, stock, orders, coupons, promotions and themes over OAuth."
ctaUrl: "https://www.nuvemshop.com.br"
tokenHelpUrl: "https://nuvemshop.dev/ai-agents/admin-mcp"
manifest:
  mcpServers:
    nuvemshop:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://admin-mcp.nuvemshop.com.br/mcp"]
affiliate: false
tagline: "Your Nuvemshop store, within reach of the agent"
originalAuthor: "Nuvemshop (Tiendanube)"
originalAuthorUrl: "https://nuvemshop.dev/ai-agents/admin-mcp"
license: "proprietary"
licenseUrl: "https://www.nuvemshop.com.br/termos-de-uso"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-21T00:00:00.000Z"
verifiedPackageVersion: null
---
**Nuvemshop** is the e-commerce platform businesses in Brazil use to run their online store: catalog, orders, customers and promotions in one place. It's the brand the Tiendanube platform uses in Brazil — the vendor itself documents that the same MCP server *"é publicado em duas marcas"*, Nuvemshop for stores in Brazil (default language pt-BR) and Tiendanube for Argentina, Mexico, Chile and Colombia. The official Nuvemshop MCP server gives your agent direct access to your store's admin — no API key pasted into TerminalSync, just the login of your own store account.

Ask *"Show me the orders from the last week"* and the agent pulls them straight from your store. Ask *"Create a BOASVINDAS10 coupon with 10% off"* and the coupon is live without opening the admin panel. Beyond lookups, the connector creates and updates products, adjusts prices and stock in bulk, publishes or unpublishes products, organizes categories, sets up promotions (free shipping included) and even builds design drafts of your store for you to review before publishing — always against your store's real data.

### What you can ask

- *"Show me the orders from the last week and tell me which ones are still unpaid."*
- *"Which products do I have left with fewer than 5 units in stock?"*
- *"Create a BOASVINDAS10 coupon with 10% off for a customer's first purchase."*
- *"Which promotions are active right now, and which ones offer free shipping?"*
- *"Give me the preview link for the store theme draft."*

Before asking the agent to change your store, review and explicitly approve that specific action. The [official docs](https://nuvemshop.dev/en-US/ai-agents/mcps) describe tool annotations that help agents decide when to ask; this does not establish a server-enforced confirmation screen. Connecting your store is not blanket approval for every write.

### How you connect

This connector **doesn't ask you to paste an API key**. It uses your store account login:

1. Enable the connector in TerminalSync.
2. The `mcp-remote` bridge opens Nuvemshop's login in your browser and asks you to authorize access to your store.
3. Approve it with your account — one connection maps to a single store, and the connector can only see and do what that account is allowed to. The official guide lives at [nuvemshop.dev](https://nuvemshop.dev/en-US/ai-agents/admin-mcp).

**LATAM stores:** outside Brazil the same platform operates as Tiendanube, with its own address for the same server. The catalog ships the Tiendanube connector separately.

**Honest note:** this is a **server hosted by Nuvemshop/Tiendanube** (`https://admin-mcp.nuvemshop.com.br/mcp`), not something that runs on your computer. What the agent can see or change is bounded by your store account's permissions. The server manages store data — catalog, stock, orders, customers, coupons, promotions, payment and shipping methods, and theme drafts — and it also includes tools that delete (products, categories, coupons, promotions): those deletions are irreversible, and the documentation itself recommends deactivating instead of deleting when you might need something again. Usage is capped at 200 calls per minute per store.

--- dev ---

Nuvemshop (Tiendanube in LATAM) publishes an **official remote MCP server**, the Admin MCP, on its developer portal ([nuvemshop.dev/en-US/ai-agents/admin-mcp](https://nuvemshop.dev/en-US/ai-agents/admin-mcp); overview at [/ai-agents/mcps](https://nuvemshop.dev/en-US/ai-agents/mcps)). Each brand has its own endpoint, with identical tools — *"As tools são idênticas; muda apenas a marca e o idioma padrão da loja"*:

- Nuvemshop (Brazil; default language pt-BR): `https://admin-mcp.nuvemshop.com.br/mcp`
- Tiendanube (Argentina, Mexico, Chile, Colombia; default language es): `https://admin-mcp.tiendanube.com/mcp`

The catalog manifest uses the **Nuvemshop** endpoint, which the official docs list for generic MCP clients (Cursor, custom agents; the vendor also ships it as an official connector in the Claude and ChatGPT directories). Auth is OAuth with the store account login: *"The connection uses OAuth: sign in with the store account and authorize access."* Each connection is bound to a single store (*"One connection = one store"*): the URL carries no store identifier — the authorization determines which store each connection operates on.

TerminalSync bridges the hosted endpoint locally with:

```
npx -y mcp-remote@latest https://admin-mcp.nuvemshop.com.br/mcp
```

**Smoke (2026-12-21):** `initialize` without credentials against `https://admin-mcp.nuvemshop.com.br/mcp` → 401; `/.well-known/oauth-authorization-server` → 200 with dynamic client registration (`/register`, PKCE `S256`, `client_id_metadata_document_supported`) and per-data-group scopes (`read_products`, `write_orders`, `read_customers`, `read_coupons`, `write_shipping`…). The `mcp-remote` bridge reaches the authorization screen (verified with `smoke-remote-login`); the twin Tiendanube endpoint already passed the same smoke on 2026-10-15. Completing the login needs a real store account, so the flow was verified up to the consent screen.

There are 37 tools in seven groups; the docs type each one's behavior (read / write / destructive):

- **Products:** `search_products` (textual and semantic search, 10–20 results), `list_products` (50 per page) (read); `create_product` (1 product per call, with variants, images and categories), `update_product`, `update_stock_and_price` (up to 50 variants), `update_visibility` (up to 20 products) (write); `delete_product`, `bulk_delete_products` (up to 20) (destructive).
- **Categories:** `list_categories` (read); `create_category`, `assign_categories`, `update_category_visibility` (write); `delete_category` (destructive, deletes subcategories recursively).
- **Orders and customers:** `list_orders` (filters by status, payment, fulfillment, customer, number and date), `list_customers` (read).
- **Coupons:** `list_coupons`, `get_coupon_details` (read); `create_coupon` (percentage, fixed amount or free shipping; `first_consumer_purchase` field for first purchases), `update_coupon` (deactivates with `valid=false`) (write); `delete_coupon` (destructive).
- **Promotions:** `get_promotions`, `get_free_shipping_promotions`, `get_promotions_by_products` (read); `create_promotion` (automatic, no code), `update_promotion` (activates/deactivates via `published`) (write); `delete_promotion` (destructive).
- **Payment and shipping:** `get_payment_methods`, `get_shipping_methods` (read; the latter can compute real costs and delivery estimates from cart data).
- **Themes:** `list_themes`, `get_theme`, `list_theme_files`, `get_theme_file`, `get_theme_structure`, `get_theme_preview_url` (read); `create_theme` (new Ipanema draft), `clone_theme` (copy of the published theme) (write); `update_theme_files` (destructive — overwritten content can't be recovered; up to 50 changes per call).

**Themes:** theme tools edit **sectionable themes** (Ipanema) and always work on a **draft** — visitors see nothing until the store owner publishes from the admin, which the MCP does not do (*"Publishing themes"* is outside the server, as are deleting themes and forking). On an unforked theme, `update_theme_files` only writes to `templates/` and `config/settings_data.json`; classic themes (`is_sectionable: false`) can't be read or edited — in that case the agent offers a new Ipanema draft.

**Limits (documented):** 200 tool calls per store within a rolling 60-second window (counts `tools/call`, not `tools/list`; connections sharing a store share the counter; Admin and Storefront have separate counters). Per-operation maximums: `create_product` 1 product — *"Admin MCP does not expose a bulk product creation tool"* —, `update_stock_and_price` 50 variants, `update_visibility` and `bulk_delete_products` 20 products, `list_products` 50 per page, `search_products` 10–20 results. The docs warn against reading the limit as a guaranteed capacity to create 200 products per minute.

**Disclosure:** hosted server that reads and writes real store data; the `delete_*` tools are irreversible and the docs recommend deactivating coupons (`valid=false`) and promotions (`published=false`) instead of deleting them. The official Storefront MCP (per store, `https://<store-domain>/api/mcp`) is a separate server for buyer-side actions and is not part of this connector. The page mentions no plan requirements.

License: proprietary SaaS terms (`nuvemshop.com.br/termos-de-uso`). Source: nuvemshop.dev/en-US/ai-agents/admin-mcp.
