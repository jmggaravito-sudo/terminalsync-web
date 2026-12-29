---
name: Semrush
logo: /connectors/semrush.svg
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Tu SEO y tus keywords, explicados en palabras simples"
simpleSubtitle: "Server MCP oficial de Semrush: posiciones, backlinks, tráfico y competidores leídos de tus datos vivos de Semrush."
devTitle: "Conector MCP de Semrush"
devSubtitle: "MCP oficial hospedado de Semrush (mcp.semrush.com/v2/mcp) — reportes de SEO, tráfico, mercado y proyectos sobre la API v4."
ctaUrl: "https://www.semrush.com"
tokenHelpUrl: "https://developer.semrush.com/api/introduction/semrush-mcp/"
manifest:
  mcpServers:
    semrush:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.semrush.com/v2/mcp"]
affiliate: false
tagline: "Tus datos de SEO, legibles conversando"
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
**Semrush** es la plataforma de SEO y marketing online con la que los negocios responden *"¿dónde aparecemos en Google?"*, *"¿quién nos enlaza?"* y *"¿qué está haciendo mi competidor?"*. Su conector oficial es un **server MCP hospedado**: en sus palabras, *"Semrush MCP is a way to use live Semrush data and tools directly in AI assistants like Claude, ChatGPT, Gemini, and more"*.

Qué significa en la práctica: tu agente lee tus **datos vivos de Semrush** — keywords y posiciones, backlinks, tráfico de sitios, datos de mercado y de tus proyectos de Semrush — y con eso responde preguntas, compara contra competidores y arma reportes. El acceso se organiza alrededor de los **reportes** de la API de Semrush: el conector trae herramientas de descubrimiento para ver qué reportes tienes disponibles según tu plan, y una herramienta para revisar los parámetros de cada reporte (`get_report_schema`) antes de pedirlo.

### Qué le puedes pedir

- *"¿En qué posición aparecemos para nuestras palabras clave principales y qué cambió esta semana?"*
- *"Audita los backlinks de mi dominio: ¿quién nos enlaza y qué enlaces perdimos?"*
- *"Compara el tráfico de mi web contra el de mi competidor y dime dónde me está ganando."*
- *"Arma un reporte con las keywords para las que conviene escribir un artículo nuevo."*

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa OAuth con tu cuenta de Semrush:

1. Activa el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de Semrush en tu navegador — *"Most supported AI assistants use OAuth to connect automatically"*.
3. Revisas el acceso en la pantalla de permisos y apruebas: *"On a permission screen, review access request to your Semrush account, then click Approve"*.

**Aclaración honesta:** es un **server hospedado por Semrush** (`https://mcp.semrush.com/v2/mcp`), no algo que corre en tu computadora. Requiere una suscripción elegible de Semrush con paquete de unidades de API y **no es gratis** — cada consulta consume las mismas unidades que una consulta directa (*"Requests made through Semrush MCP use the same API units as direct API requests"*). Y las respuestas del agente hay que revisarlas: la doc oficial advierte *"AI responses may be incomplete or inaccurate"* y pide verificarlas *"before using for decisions, publication, or other critical tasks"*.

--- dev ---

Semrush publica su server MCP como **remoto/hospedado**, documentado en `developer.semrush.com/api/v4/semrush-mcp/server-setup`. Endpoint: `https://mcp.semrush.com/v2/mcp` (*"This server uses streamable HTTP transport only"*). No hay paquete stdio local; el puente del catálogo es el patrón genérico de cliente:

```
npx -y mcp-remote@latest https://mcp.semrush.com/v2/mcp
```

La auth es **OAuth por defecto** (*"OAuth is the default MCP server authentication approach. No additional configuration or headers are required."*). Alternativa documentada para clientes sin OAuth: API key en el header `Authorization: Apikey YOUR_API_KEY`. La página de setup no documenta scopes.

Superficie orientada a **reportes**, no a tools por recurso: *"Use the Semrush MCP discovery tools to see which reports are available"* y *"Check a report's parameters with `get_report_schema`"*. Costos en unidades de API (ejemplos verbatim de la tabla oficial): *"Monthly Domain Summaries Trend"* — *"10 units per row"*; *"Backlinks Overview"* — *"45 units per request"*; *"Position Tracking SEO Multi Overview"* — *"10 units per campaign occurrence, counted for each keyword"*. Reportes como los de Semrush Local no consumen unidades (*"Some reports, such as those from Semrush Local, use no API units."*); *"Reusing results or working from your files costs no additional API units as long as your assistant makes no new Semrush requests"*; *"A prompt has no fixed API unit cost."*

Requisitos: *"You'll need an active Semrush One, SEO Classic, or Trends API subscription to use Semrush MCP"* — los planes traen *"a minimum of 50,000 MCP API units included, which reset every monthly billing cycle"*. El alcance de datos depende de la suscripción: *"Depending on your subscription, Semrush MCP provides access to SEO, website traffic, market, and project data."* Advertencias verbatim de la doc: *"AI responses may be incomplete or inaccurate"*; *"Semrush cannot guarantee the accuracy or reliability of AI agents and is not liable for outcomes based on their use."*

Licencia: SaaS propietario (`semrush.com/terms/`). Fuente: `semrush.com/mcp/` + `developer.semrush.com/api/introduction/semrush-mcp/` + `/api/v4/semrush-mcp/server-setup` + `/api/v4/semrush-mcp/api-units`.
