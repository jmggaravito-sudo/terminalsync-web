---
name: Semrush
logo: /connectors/semrush.svg
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Tus preguntas de SEO, respondidas con tus propios datos"
simpleSubtitle: "Server MCP oficial de Semrush: palabras clave, backlinks, posiciones y movimientos de competidores por OAuth con tu cuenta de Semrush."
devTitle: "Conector MCP de Semrush"
devSubtitle: "MCP oficial hospedado de Semrush (mcp.semrush.com/v2/mcp) — datos de SEO, tráfico, mercado y proyectos por Streamable HTTP."
ctaUrl: "https://www.semrush.com"
tokenHelpUrl: "https://developer.semrush.com/api/introduction/semrush-mcp/"
manifest:
  mcpServers:
    semrush:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.semrush.com/v2/mcp"]
affiliate: false
tagline: "Datos de SEO y competidores, al alcance de una pregunta"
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
**Semrush** es la plataforma de visibilidad online con la que los negocios entienden cómo aparecen en buscadores: posiciones de palabras clave, backlinks, movimientos de competidores y salud del sitio. Su conector oficial es un **server MCP hospedado**: en sus palabras, *"The Semrush Model Context Protocol (MCP) server gives AI tools secure access to Semrush API data"*, con acceso a *"SEO, website traffic, market, and project data"* según tu suscripción.

En la práctica tu agente puede investigar palabras clave (volumen de búsqueda, dificultad, intención y costo por clic, agrupadas por tema), auditar backlinks (anclas, toxicidad, huecos frente a los sitios que te ganan), analizar qué posiciona de verdad para una consulta antes de escribir para ella, seguir cómo se mueven tú y tus rivales en la búsqueda, y correr chequeos técnicos de tu sitio. Semrush también publica una biblioteca oficial de skills (`github.com/semrush/skills`) que le dice al agente qué tools llamar y en qué orden — el playbook de un especialista SEO, pregunta por pregunta.

### Qué le puedes pedir

- *"¿En qué posición salimos esta semana para nuestras palabras clave principales y qué cambió?"*
- *"¿Qué palabras clave valen la pena para el próximo contenido — volumen, dificultad e intención?"*
- *"Compara nuestro perfil de backlinks con el del competidor que nos gana en Google. ¿Qué huecos conviene cerrar primero?"*
- *"Audita la parte técnica de mi sitio y decime qué hay que arreglar primero."*

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa OAuth con tu cuenta de Semrush:

1. Activa el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de Semrush en tu navegador — *"Most supported AI assistants use OAuth to connect automatically"*; en la pantalla de permisos revisás *"access request to your Semrush account"* y hacés clic en *"Approve"*.
3. Inicias sesión y aprobás. Lo que el agente puede alcanzar queda acotado por tu suscripción de Semrush y su acceso al API.

**Aclaración honesta:** es un **server hospedado por Semrush** (`https://mcp.semrush.com/v2/mcp`), no algo que corre en tu computadora. Requiere una suscripción elegible: *"You'll need an active Semrush One, SEO Classic, or Trends API subscription to use Semrush MCP"*, con *"a minimum of 50,000 MCP API units included"* por mes según el plan — y *"Requests made through Semrush MCP use the same API units as direct API requests"*. El propio Semrush advierte que *"AI responses may be incomplete or inaccurate, so always verify them before using for decisions, publication, or other critical tasks."*

--- dev ---

Semrush publica su server MCP como **server remoto/hospedado**, documentado en `developer.semrush.com/api/introduction/semrush-mcp/` (config de clientes: `/api/v4/semrush-mcp/server-setup`). Endpoint: `https://mcp.semrush.com/v2/mcp` — la doc es explícita: *"This server uses streamable HTTP transport only"*. No hay paquete stdio local; el puente del catálogo es el patrón genérico de cliente:

```
npx -y mcp-remote@latest https://mcp.semrush.com/v2/mcp
```

La auth es **OAuth por defecto** — *"OAuth is the default MCP server authentication approach. No additional configuration or headers are required"* — y el endpoint publica registro dinámico de clientes (`registration_endpoint` servido vía `oauth.semrush.com`/`api.semrush.com`, PKCE `S256`, scope `mcp.access`), que es lo que permite a `mcp-remote` registrarse y llegar al login de Semrush. Los clientes que no soportan OAuth pueden pasar una API key en su lugar: *"The API key must be passed in the Authorization header in the following format: `Authorization: Apikey YOUR_API_KEY`"* — el catálogo usa el flujo OAuth, no ese header. Hay guías oficiales de setup para Claude, Claude Code, ChatGPT, Copilot, Cursor, VS Code, Perplexity y Notion; el repo oficial de skills (`github.com/semrush/skills`, Apache-2.0) documenta los flujos pensados — *"the skill defines the workflow, and the MCP server provides the underlying SEO data and tools"*.

La doc no publica una lista estática de tools — el descubrimiento de tools ocurre en vivo por MCP, y cada llamada consume las mismas unidades del API que una llamada directa. Nota de versiones del endpoint: el `/.well-known/oauth-protected-resource` en vivo anuncia el recurso `https://mcp.semrush.com/v1/mcp` mientras el endpoint documentado en el setup de clientes es `/v2/mcp`; el catálogo sigue el `/v2/mcp` documentado, que respondió `401` sin credenciales (correcto) y llegó a la pantalla de autorización en el smoke del 2026-12-14.

Licencia: SaaS propietario (Semrush Legal, `semrush.com/company/legal/`). Fuente: developer.semrush.com/api/introduction/semrush-mcp/ + `/api/v4/semrush-mcp/server-setup` + FAQ de semrush.com/mcp + repo oficial de skills `github.com/semrush/skills`.
