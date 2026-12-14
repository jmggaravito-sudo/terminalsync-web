---
name: Cloudflare
logo: /connectors/cloudflare.svg
category: dev
markets: ["GLOBAL"]
status: available
simpleTitle: "Tus sitios y apps en Cloudflare, bajo la mirada del agente"
simpleSubtitle: "Server MCP oficial de Cloudflare: DNS, zonas, Workers, seguridad y analítica a través de las APIs de Cloudflare por OAuth."
devTitle: "Conector MCP de Cloudflare"
devSubtitle: "Cloudflare API MCP server oficial (mcp.cloudflare.com/mcp) — acceso amplio a las APIs de Cloudflare vía ejecución de código."
ctaUrl: "https://www.cloudflare.com"
tokenHelpUrl: "https://github.com/cloudflare/mcp-server-cloudflare"
manifest:
  mcpServers:
    cloudflare:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.cloudflare.com/mcp"]
affiliate: false
tagline: "La infraestructura de Cloudflare, desde una conversación"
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
**Cloudflare** es la plataforma de infraestructura web detrás de millones de sitios: DNS, CDN, seguridad, Workers y más, todo gestionado desde una cuenta. Este conector es el **server MCP remoto oficial** de Cloudflare — el API server que el vendor marca como **recomendado**: en sus palabras, *"Best when you want broad access across Cloudflare's APIs through code execution"*.

Lo vuelve la única puerta a todo lo que gestionás en Cloudflare: tus dominios y registros DNS, zonas y sus ajustes, scripts de Workers y sus rutas, storage (R2, KV, D1), balanceadores, reglas de firewall y seguridad, certificados, analítica — con el agente leyendo, resumiendo y (donde aprobés) cambiando todo por las APIs oficiales.

### Qué le puedes pedir

- *"Resumime los registros DNS de mi dominio y marcame cualquier cosa rara."*
- *"Listame mis scripts de Workers y sus rutas, y decime cuáles no toco hace meses."*
- *"Buscá en la documentación actual de Cloudflare los bindings de Workers y explicamelos para mi setup."*
- *"¿Cómo se comportaron las peticiones de mi sitio esta semana — hay algo que deba preocuparme?"*

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa OAuth con tu cuenta de Cloudflare:

1. Activás el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de Cloudflare en tu navegador y se registra solo mediante el registro dinámico de clientes publicado por el server.
3. Inicias sesión y aprobás. Lo que el agente puede alcanzar queda acotado por los scopes que apruebes y por los permisos de tu propia cuenta de Cloudflare.

**Aclaración honesta:** es un **server hospedado por Cloudflare** (`https://mcp.cloudflare.com/mcp`) — un handler Streamable HTTP sin estado, no algo que corre en tu computadora. Los scopes aprobados viajan con la conexión, y son amplios: la metadata OAuth de Cloudflare publica las familias de permisos del API de toda la plataforma (desde `dns.read`/`dns.write` y `zone.read` hasta `workers-scripts.*`, `r2-*`, `billing:read`), así que concedé con criterio. Algunas funciones *"may require a paid Cloudflare Workers plan"*. Y este conector es **infraestructura para developers**: asume que vos o tu equipo de desarrollo ya gestionan Cloudflare — un dueño de negocio sin setup en Cloudflare no tiene nada que conectar.

--- dev ---

Cloudflare documenta su oferta MCP en el repo oficial `cloudflare/mcp-server-cloudflare`. El manifest del catálogo usa el **API server recomendado** en `https://mcp.cloudflare.com/mcp`; el README lista los demás servers oficiales activos (todos Streamable HTTP `/mcp`): Documentation (`https://docs.mcp.cloudflare.com/mcp` — *"Get up-to-date reference information on Cloudflare"*), Container (`https://containers.mcp.cloudflare.com/mcp` — *"Spin up a sandbox development environment"*), Browser Run (`https://browser.mcp.cloudflare.com/mcp` — *"Fetch web pages, convert them to markdown and take screenshots"*), Digital Experience Monitoring (`https://dex.mcp.cloudflare.com/mcp` — *"Get quick insight on critical applications for your organization"*), Cloudflare One CASB, Blog y Demo Day.

La auth es **OAuth** por el login de Cloudflare: la metadata en vivo (`/.well-known/oauth-authorization-server`) publica `registration_endpoint: https://mcp.cloudflare.com/register`, grants `authorization_code` + `refresh_token`, PKCE `S256` y **405 scopes** que cubren las familias de permisos del API de la plataforma (`dns.*`, `zone.*`, `workers-*`, `workers-scripts.*`, `r2-*`, `queues.*`, `ssl-and-certificates.*`, `account-settings.*`, `billing:read`…). Para integraciones custom vía API (p. ej. OpenAI Responses API) el README exige en cambio *"an API token that has the scopes (permissions) required for that particular MCP server"* — no es el flujo de este catálogo. El smoke de esta ficha llegó a la pantalla de autorización (`mcp-remote` + DCR, 2026-12-14).

Los servers legacy por producto (Radar, Observability, AI Gateway, Audit Logs, AutoRAG, DNS Analytics, GraphQL, Logpush, Workers Bindings, Workers Builds) figuran en el README como **deprecados**: *"migrate to the API MCP Server"* — sus capacidades viven hoy detrás de este server unificado.

Licencia: SaaS propietario (Cloudflare Terms, `cloudflare.com/terms/`). Fuente: README del repo oficial `github.com/cloudflare/mcp-server-cloudflare` + metadata en vivo de `mcp.cloudflare.com/.well-known/oauth-authorization-server` (2026-12-14).
