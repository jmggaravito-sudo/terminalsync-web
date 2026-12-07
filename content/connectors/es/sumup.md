---
name: SumUp
logo: /connectors/sumup.png
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Tu comercio y tus cobros de SumUp desde el chat"
simpleSubtitle: "MCP oficial de SumUp: revisa transacciones y crea checkouts por OAuth, sin pegar ninguna API key."
devTitle: "SumUp MCP Connector"
devSubtitle: "MCP oficial hospedado de SumUp (mcp.sumup.com/mcp) — perfil de comercio, transacciones y checkouts por OAuth."
ctaUrl: "https://sumup.com"
tokenHelpUrl: "https://developer.sumup.com/tools/llms/mcp-server/"
manifest:
  mcpServers:
    sumup:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.sumup.com/mcp"]
affiliate: false
tagline: "Tus cobros de SumUp, al alcance del agente"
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
**SumUp** es la plataforma de pagos que usan millones de negocios pequeños para cobrar con tarjeta, con links de pago y en el punto de venta. El server MCP oficial de SumUp deja que tu agente consulte tu perfil de comercio, revise tus transacciones y cree checkouts directamente — sin pegar ninguna API key en TerminalSync, solo con el login de tu propia cuenta de SumUp.

Le pides *"Muéstrame el perfil de mi comercio y las últimas transacciones"* y ves el estado de tus cobros sin abrir el panel de SumUp. Le pides *"Crea un checkout de 12.34 EUR con una referencia única y devuélveme su ID, sin procesar el pago"* — que es exactamente el ejemplo oficial de la doc de SumUp — y el checkout queda creado listo para cobrar.

Un dato para tener en cuenta, directo de la doc de SumUp: antes de probar flujos de cobro, conecta una **cuenta de comerciante de sandbox** — *"Before testing payment workflows, connect a sandbox merchant account"* — así el agente practica sobre la cuenta de pruebas y no sobre la plata real. Además, las API keys de SumUp (`sup_sk_...`) **no valen** para este server hospedado: *"If you configured a `sup_sk_...` Bearer token, remove it and reconnect through OAuth."*

### Qué le puedes pedir

- *"Muéstrame el perfil de mi comercio de SumUp y las últimas transacciones."*
- *"Crea un checkout de 12.34 EUR con una referencia única y devuélveme su ID. No proceses el pago."*
- *"¿En qué quedó el checkout que creaste ayer? Muéstrame su estado."*
- *"Prepara un flujo de pagos con la Cloud API para cobrar mis pedidos web."*
- *"Léeme la documentación de SumUp sobre los checkouts y resúmela."*

Antes de cualquier cosa que cree o mueva cobros — crear un checkout o procesar un pago — tu agente te pide confirmación primero.

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. La conexión es con el login de tu propia cuenta de SumUp:

1. La doc de SumUp lo dice claro: el cliente *"asks you to authorize access in your browser"* y *"The hosted server accepts OAuth access tokens issued for the MCP resource"*. La guía oficial está en [developer.sumup.com](https://developer.sumup.com/tools/llms/mcp-server/).
2. El conector solo puede ver y hacer lo que ese OAuth permite.

**Aclaración honesta:** es un server **hospedado por SumUp** (`https://mcp.sumup.com/mcp`), no algo que corre en tu computadora. Las consultas y los cobros se ejecutan dentro de tu cuenta de SumUp, y el alcance queda acotado por el OAuth que apruebes. Una nota de instalación: el server de autorización de SumUp no ofrece registro dinámico de cliente, así que hoy el login no se completa desde TerminalSync — la ficha está marcada como no instalable por el agente (igual que Zoom) y la conexión queda para clientes que soporten este OAuth directamente. La doc no declara requisitos de plan ni restricciones de país para el server; lo que sí pide es probar los cobros contra una cuenta de sandbox antes de tocar producción.

--- dev ---

SumUp publica un **server MCP remoto oficial** en `https://mcp.sumup.com/mcp` — en palabras de su doc, el *"Hosted server"* que *"supports Streamable HTTP at `/mcp` and the legacy SSE transport at `/sse`"* — documentado en `developer.sumup.com/tools/llms/mcp-server/`. La auth sigue el **flujo OAuth resource-server** de MCP, según el README oficial del repo `sumup/sumup-mcp`: *"The worker publishes protected resource metadata that points clients to the SumUp authorization server"*; el cliente *"discovers the SumUp authorization server through the endpoint's protected resource metadata"*, *"asks you to authorize access in your browser"* y manda `Authorization: Bearer <access-token>`; *"Bearer tokens must be JWT access tokens issued by `SUMUP_AUTH_HOST` and valid for the worker resource URL"*. Las API keys de SumUp no sirven acá: *"SumUp API keys such as `sup_sk_...` are not valid Bearer tokens for the hosted server"* — y la doc manda reconectar por OAuth si configuraste una.

El README describe la infraestructura: *"This package runs as a Cloudflare Worker and serves the MCP transport for SumUp"*, con las rutas *"pinned to a Durable Object so MCP session state survives across requests within the same Worker deployment"*.

Superficie según la doc oficial (capacidades, no lista plana de tools): *"Query your merchant profile and review transactions"*, *"Create checkouts and inspect their status"*, *"Build payment workflows with the Cloud API"* y *"Read SumUp developer documentation and the OpenAPI specification through MCP resources"* — el server expone como recursos el índice de docs (`developer.sumup.com/llms.txt`) y la especificación OpenAPI (`developer.sumup.com/openapi.json`). El ejemplo oficial verbatim de la doc, para una conexión con sandbox: *"create a checkout for 12.34 EUR with a unique reference and return its ID. Do not process a payment."*

TerminalSync usa el puente `mcp-remote` para conectar tu equipo con el endpoint hospedado:

```
npx -y mcp-remote@latest https://mcp.sumup.com/mcp
```

El repo open-source del vendor (`github.com/sumup/sumup-mcp`, Apache-2.0, leído verbatim en esta corrida) documenta este server hospedado; también existe el paquete npm `@sumup/mcp` (repo `sumup/sumup-agentkit`) — la variante local del agent toolkit no se shipea: la doc oficial documenta el server hospedado. La doc no declara requisitos de plan; para cobros en vivo hace falta una cuenta de comerciante SumUp, y para probar los flujos de pago la doc pide conectar un comerciante de sandbox primero.

**Bloqueo de instalación (verificado 2026-12-07 con `smoke-remote-login`):** el server de autorización de SumUp **no declara `registration_endpoint`** — sin registro dinámico de cliente, `mcp-remote` no puede completar el login de navegador y por eso la ficha va con `installableForAi: false` / `needs-oauth` (patrón Zoom): el login queda para clientes con cliente OAuth pre-registrado frente a SumUp. Re-correr el smoke si SumUp publica DCR y pasar a `installableForAi: true`.

Licencia: Apache-2.0 (LICENSE del repo `sumup/sumup-mcp`). Fuente: developer.sumup.com/tools/llms/mcp-server/ + README de github.com/sumup/sumup-mcp.
