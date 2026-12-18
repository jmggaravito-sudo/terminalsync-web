---
name: PandaDoc
logo: /connectors/pandadoc.png
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Tus propuestas, contratos y firmas de PandaDoc desde el chat"
simpleSubtitle: "MCP oficial de PandaDoc: crea, envía y sigue tus documentos por OAuth, sin pegar ninguna API key."
devTitle: "PandaDoc MCP Connector"
devSubtitle: "MCP oficial hospedado de PandaDoc (mcp.pandadoc.com/v1/mcp) — documentos, plantillas y firmas por OAuth."
ctaUrl: "https://www.pandadoc.com"
tokenHelpUrl: "https://developers.pandadoc.com/docs/getting-started-with-mcp"
manifest:
  mcpServers:
    pandadoc:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.pandadoc.com/v1/mcp"]
affiliate: false
tagline: "Tus propuestas y contratos de PandaDoc, al alcance del agente"
originalAuthor: "PandaDoc"
originalAuthorUrl: "https://developers.pandadoc.com/docs/getting-started-with-mcp"
license: "proprietary"
licenseUrl: "https://www.pandadoc.com/terms-of-service/"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-07T14:14:12.000Z"
verifiedPackageVersion: null
---
**PandaDoc** es la plataforma de automatización de documentos que usan los equipos de ventas para propuestas, cotizaciones, contratos y firmas electrónicas: partes de una plantilla, le pones los datos del cliente y envías el documento para que lo firmen. El server MCP oficial de PandaDoc deja que tu agente lea, cree y actualice tus documentos y plantillas directamente — sin pegar ninguna API key en TerminalSync, solo con el login de tu propia cuenta de PandaDoc.

Le pides *"Créame un contrato nuevo desde la plantilla Acuerdo de servicios para el cliente, con un valor de 50.000 USD"* y el documento queda creado listo para enviar. Le pides *"¿Qué documentos están esperando firma y hace cuánto?"* y ves la lista con los nombres de los destinatarios y el tiempo que llevan pendientes. Sirve para crear documentos, seguir su estado, mandar recordatorios a los que no firmaron, buscar entre tus contratos y armar reportes.

Un dato para tener en cuenta, directo de la doc de PandaDoc: cada conexión está atada a **un solo workspace** — *"One workspace per connection"* — y el agente solo puede hacer lo que tu rol en PandaDoc ya permite — *"Your permissions, never more."*

### Qué le puedes pedir

- *"Lístame los 5 documentos de PandaDoc creados más recientemente."*
- *"Crea un contrato nuevo desde la plantilla 'Acuerdo de servicios' para Acme Corp, con un valor de contrato de 50.000 USD."*
- *"Encuentra todos los documentos que están esperando firma, mostrando los nombres de los destinatarios y hace cuánto están pendientes."*
- *"Envía recordatorios por email a los destinatarios que no firmaron en los últimos 7 días."*
- *"Muéstrame todos los contratos de más de 100.000 USD que se firmaron el trimestre pasado."*
- *"Ármame un reporte con la tasa de finalización de documentos por mes y el tiempo promedio de firma."*

Antes de cualquier cosa que cambie tus documentos — crear uno, actualizarlo o enviarlo a firmar — tu agente te pide confirmación primero.

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa el login de tu propia cuenta de PandaDoc:

1. Activas el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de PandaDoc en tu navegador y apruebas el acceso en dos pasos.
3. La doc de PandaDoc lo dice claro: *"The server uses OAuth, so you don't need an API key: your client's config only holds the server URL."* El conector solo puede ver y hacer lo que tu rol en PandaDoc ya permite. La guía oficial está en [developers.pandadoc.com](https://developers.pandadoc.com/docs/getting-started-with-mcp).

**Aclaración honesta:** es un server **hospedado por PandaDoc** (`https://mcp.pandadoc.com/v1/mcp`), no algo que corre en tu computadora. Tus documentos y plantillas se leen y escriben dentro de tu cuenta de PandaDoc, y el alcance queda acotado por los permisos de tu rol. Si tu cuenta es de la región europea, se usa el endpoint `.eu` (lo explica la sección dev) porque la autenticación falla si la región del server no coincide con la de la cuenta.

--- dev ---

PandaDoc publica un **server MCP remoto oficial** en `https://mcp.pandadoc.com/v1/mcp` (global) con una variante europea para cuentas de pandadoc.EU en `https://mcp.pandadoc.eu/v1/mcp`, documentado en `developers.pandadoc.com/docs/getting-started-with-mcp`. La página lo llama el *"remote PandaDoc MCP server"* y no documenta instalación local. La auth es OAuth con login de cuenta PandaDoc — *"Sign in with your PandaDoc account"*; el cliente abre una página externa donde se aprueba con *"Allow access"* y luego *"Authorize"*, y sobre la config de clientes: *"The server uses OAuth, so you don't need an API key: your client's config only holds the server URL"* — los clientes compatibles *"register themselves with the server automatically when you connect"* (registro dinámico de cliente).

Región: la doc exige que la región del server y la de la cuenta coincidan — *"Authentication fails if the region of the server URL doesn't match the region of your account"* — y *"each server returns only the documents and templates stored in its own region"*. Este conector usa el endpoint global; una cuenta de la región europea tiene que apuntar el manifest a `https://mcp.pandadoc.eu/v1/mcp`. Divulgación de la propia doc: *"There is no PandaDoc connector in the Claude connector directory for the European region"* — el listing del directorio de Claude *"connects to the global server only"* y para cuentas EU la página dice *"Do not install the PandaDoc listing from the directory"*: hay que agregar el conector custom con la URL `.eu`.

Superficie por categorías de uso según la doc oficial: crear documentos (*"Create documents"*, desde plantillas con valor de contrato), seguir estado (*"Track status"*), enviar recordatorios (*"Send reminders"*), búsqueda y filtros (*"Search & filter"*) y analíticas (*"Analytics"*). La página no publica una lista plana de tools — los ejemplos de la sección simple son los prompts oficiales de la doc, traducidos.

TerminalSync usa el puente `mcp-remote` para conectar tu equipo con el endpoint hospedado:

```
npx -y mcp-remote@latest https://mcp.pandadoc.com/v1/mcp
```

La config que la doc da para Claude Code: `claude mcp add pandadoc --transport http https://mcp.pandadoc.com/v1/mcp` (la variante EU cambia el host por el `.eu`). Requisitos declarados: una cuenta de PandaDoc y un cliente de la lista de *"supported MCP clients"*; la página no menciona requisitos de plan ni límites de uso.

Licencia: SaaS propietario (términos de servicio de PandaDoc, `pandadoc.com/terms-of-service/`). Fuente: developers.pandadoc.com/docs/getting-started-with-mcp.
