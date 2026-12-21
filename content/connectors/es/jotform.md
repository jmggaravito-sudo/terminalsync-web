---
name: Jotform
logo: /connectors/jotform.png
category: automation
markets: ["GLOBAL"]
status: available
simpleTitle: "Tus formularios de Jotform y sus respuestas, al alcance del agente"
simpleSubtitle: "MCP oficial de Jotform: crea formularios, lee y resume respuestas con el login de tu cuenta — sin pegar ninguna API key."
devTitle: "Conector MCP de Jotform"
devSubtitle: "Server MCP hospedado oficial de Jotform (mcp.jotform.com) — formularios y respuestas sobre OAuth."
ctaUrl: "https://www.jotform.com"
tokenHelpUrl: "https://www.jotform.com/developers/mcp/?tab=mcp"
manifest:
  mcpServers:
    jotform:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://mcp.jotform.com"]
affiliate: false
tagline: "Tus formularios de Jotform, al alcance del agente"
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
**Jotform** es una de las plataformas de formularios online más usadas del mundo: los negocios la usan para captar leads, tomar pedidos, registrar inscripciones, medir satisfacción y recibir postulaciones, y después leer y analizar cada respuesta. El server MCP oficial de Jotform le da a tu agente acceso directo a tus formularios y sus respuestas — sin pegar ninguna API key en TerminalSync, solo con el login de tu cuenta de Jotform. En palabras del propio Jotform: *"Use Jotform from your AI assistant. Create forms, read responses, prepare documents for signature, and build apps."*

Le pides *"Busca mis formularios"* y el agente te los lista. Le pides *"Crea un formulario de feedback de clientes con una calificación y un comentario"* y queda creado con sus campos, listo para compartir. También edita formularios existentes, lee las respuestas de uno, te las resume buscando patrones, y envía un formulario por email a quien quieras que lo complete.

### Qué le puedes pedir

- *"Busca mis formularios."*
- *"Crea un formulario de feedback de clientes con una calificación y un comentario."*
- *"Resume las respuestas de esta semana a mi formulario de feedback y dime qué se repite."*
- *"Envía el formulario de alta de proveedores por email a juan@miempresa.com."*
- *"¿Cuántas respuestas nuevas entraron esta semana en el formulario de contacto?"*

Antes de pedir al agente que cree o cambie un formulario, o que lo envíe a alguien, revisa y aprueba expresamente esa acción concreta. La documentación oficial no declara una pantalla de confirmación obligatoria del server: el límite real es lo que tu cuenta de Jotform puede hacer. Conectar tu cuenta no autoriza todas las escrituras de una vez.

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa el login de tu cuenta de Jotform:

1. Activa el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de Jotform en tu navegador y te pide aprobar el acceso. La doc oficial lo describe así: *"You add our address and sign in to Jotform"* y *"You never paste a password or API key"*.
3. Vuelves al conector y las tools quedan listas. Si quieres cortar el acceso en cualquier momento: **My Account → Connected Apps → Jotform MCP → Clients**, eliges el cliente y **Revoke**.

**Aviso honesto:** es un **server hospedado por Jotform** (`https://mcp.jotform.com`), no algo que corre en tu computadora. Lo que el agente puede ver o hacer queda acotado por lo que tu cuenta de Jotform ya puede hacer — *"Your AI tool sees what your Jotform account can see. It cannot do more than your account can."* El uso del MCP es gratis, pero los límites de tu plan de Jotform siguen aplicando, y si envías demasiadas consultas seguidas el server responde con un error de límite (HTTP 429). Este conector usa el **server principal**, que cubre formularios y respuestas; la firma de documentos (Jotform Sign) y las apps de cliente (Jotform Apps) viven en servers de producto separados del propio vendor y no forman parte de este conector.

--- dev ---

Jotform publica un **server MCP remoto oficial** con repo oficial en la org del vendor ([github.com/jotform/mcp-server](https://github.com/jotform/mcp-server)) y docs oficiales en [jotform.com/developers/mcp](https://www.jotform.com/developers/mcp/?tab=mcp). La arquitectura es un **server principal + tres servers de producto** (tabla oficial de endpoints):

- Server principal: `https://mcp.jotform.com` — *"Forms and responses, as text"*, la vía que la doc oficial ofrece para cualquier cliente MCP remoto ("any other MCP tool").
- Forms app: `https://mcp.jotform.com/mcp-app` — mismas tools del principal (sin `get_submissions`) más previews y tablas (MCP Apps).
- Sign app: `https://mcp.jotform.com/mcp-sign-v1` — documentos para firma.
- Apps app: `https://mcp.jotform.com/mcp-jotform-apps-v1` — portales de cliente y apps de eventos.

El manifiesto del catálogo usa el **server principal**. La auth es OAuth con login de Jotform en el navegador: *"You sign in to Jotform in your browser. Your AI tool then keeps the connection for you. You never paste a password or API key."*

TerminalSync hace de puente con el endpoint hospedado:

```
npx -y mcp-remote@latest https://mcp.jotform.com
```

**Smoke (2026-12-21):** `initialize` sin credenciales contra `https://mcp.jotform.com` → 401 `NO_AUTH_HEADER`; `/.well-known/oauth-authorization-server` → 200 con issuer `oauth2.jotform.com`, endpoint de registro dinámico de clientes (`register-public-client`), PKCE `S256` y scopes `readOnly` / `full`. El puente `mcp-remote` llega a la pantalla de autorización (verificado con `smoke-remote-login`); completar el login necesita una cuenta real de Jotform, así que el flujo quedó verificado hasta el consentimiento.

Son 7 tools en el server principal, con la descripción oficial de cada una:

- `search` — encuentra formularios y apps.
- `create_form` — crea un formulario a partir de tu descripción.
- `edit_form` — cambia un formulario.
- `fetch` — lee un formulario o una respuesta.
- `get_submissions` — lista las respuestas de un formulario.
- `assign_form` — envía un formulario a alguien por email.
- `analyze_submissions` — resume respuestas y encuentra patrones.

Los servers de producto traen tools adicionales (Forms app: `display_form`, `list_submissions`, `create_submission`, `get_embed_code`, `get_teams`; Sign: `create_sign_document`, `edit_sign_document`, `send_for_signature`, `get_signing_status`, `get_signing_links`, entre otras; Apps: `create_app`, `edit_app`) — fuera del alcance de este conector. Ojo con los nombres compartidos: *"Some tools have the same name on more than one server"* — `search` busca formularios y apps en el principal, documentos en Sign y apps en Apps; cada una opera sobre el producto de su server.

**Divulgación:** server hospedado que lee y escribe (crea y edita formularios, envía formularios por email); el alcance queda acotado por los permisos de tu cuenta, y el acceso se revoca desde **My Account → Connected Apps → Jotform MCP → Clients**. En organizaciones con workspace, la doc pide que un admin instale la conexión (*"For workspace installs, an admin must install Jotform"*). El uso es gratis con los límites de plan de Jotform aplicando; ante exceso de consultas, el server responde HTTP 429 (*"You sent too many requests. Wait and try again."*).

Licencia: MIT (LICENSE del repo oficial, *"Copyright (c) 2026 Jotform"*). Fuente: github.com/jotform/mcp-server + jotform.com/developers/mcp.
