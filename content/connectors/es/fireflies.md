---
name: Fireflies
logo: /connectors/fireflies.png
category: productivity
markets: ["GLOBAL"]
status: available
simpleTitle: "Tus reuniones, transcritas y a un preguntón de distancia"
simpleSubtitle: "Server MCP oficial de Fireflies: busca en tus reuniones, lee transcripciones y resúmenes, comparte y sube grabaciones."
devTitle: "Conector MCP de Fireflies"
devSubtitle: "MCP oficial hospedado de Fireflies (api.fireflies.ai/mcp) — 34 tools sobre transcripciones, resúmenes, canales, uploads y el asistente Fred."
ctaUrl: "https://fireflies.ai"
tokenHelpUrl: "https://docs.fireflies.ai/mcp-tools/overview"
manifest:
  mcpServers:
    fireflies:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://api.fireflies.ai/mcp"]
affiliate: false
tagline: "La memoria de tus reuniones, buscable por el agente"
originalAuthor: "Fireflies.ai"
originalAuthorUrl: "https://docs.fireflies.ai/mcp-tools/overview"
license: "proprietary"
licenseUrl: "https://fireflies.ai/terms-of-service"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-12-28T12:00:00.000Z"
verifiedPackageVersion: null
---
**Fireflies** es el asistente de reuniones que se une a tus llamadas, graba, transcribe y guarda el resumen y los pendientes de cada reunión. Su conector oficial es un **server MCP hospedado**: la descripción oficial del registro MCP es *"Search, summarize and act on Fireflies meetings, and put Fred, the Fireflies AI assistant, to work"*.

Qué significa en la práctica: tu agente busca en tus reuniones pasadas, lee la transcripción completa con hablantes y marcas de tiempo, consulta resúmenes con pendientes y métricas del equipo, y gestiona: compartir transcripciones, renombrar, cambiar privacidad, mover a canales, recortar audio, subir grabaciones para transcribir e importar transcripciones. Son **34 tools oficiales** en 10 grupos — y también puede delegar tareas en **Fred**, el asistente de IA propio de Fireflies.

### Qué le puedes pedir

- *"Busca en mis reuniones todo lo que se dijo sobre la renovación con el cliente Acme y resúmelo."*
- *"Dame los pendientes de la reunión de ayer y compártele la transcripción a mi socio."*
- *"¿Cuánto tiempo pasó el equipo en reuniones esta semana y quién participó más?"*
- *"Sube la grabación de la reunión comercial que tengo en mi computadora y transcríbela."*

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa OAuth con tu cuenta de Fireflies:

1. Activa el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de Fireflies en tu navegador — *"The first time your client connects, it opens a Fireflies sign-in in your browser."*
3. Inicias sesión y apruebas el acceso. Lo que el agente puede ver o hacer depende de tu plan, los ajustes de tu organización y tu rol — *"No API key is needed for that."*

**Aclaración honesta:** es un **server hospedado por Fireflies** (`https://api.fireflies.ai/mcp`), no algo que corre en tu computadora. El catálogo de tools varía según *"your plan, your organization's settings and the client"*: las tools de subida e importación de transcripciones necesitan plan pago, y algunas (como las métricas de equipo) piden rol de admin. Las escrituras actúan como tu usuario — *"act as the signed-in user and require the relevant permissions"*. Ojo con qué devuelven: las tools de búsqueda devuelven reuniones y resúmenes, **no los pasajes textuales**, y tus archivos de audio/video suben directo al storage de Fireflies — *"The file contents do not pass through the MCP server."*

--- dev ---

Fireflies publica su server MCP como **remoto/hospedado** (*"there is nothing to install or run"*), documentado en `docs.fireflies.ai/mcp-tools/overview` + README oficial del repo `github.com/firefliesai/fireflies-plugin` (registro MCP: `ai.fireflies/fireflies`). Endpoint: `https://api.fireflies.ai/mcp` (Streamable HTTP; es *"the only customer MCP endpoint"* — el de `askfred.fireflies.ai/mcp` está deprecado). Puente del catálogo:

```
npx -y mcp-remote@latest https://api.fireflies.ai/mcp
```

La auth es **OAuth** con cuenta Fireflies; alternativa documentada para clientes que solo corren servers locales: API key como Bearer — *"send your key as `Authorization: Bearer <your API key>`"* — generada en Settings → Developer Settings, vía `--header` de `mcp-remote`.

Scopes documentados: `meetings.upload` (subida e importación de transcripciones) y, solo para conexiones OAuth, `askfred.read`/`askfred.write` (Fred — *"API keys never see them"*; sin `askfred.write` Fred puede leer sesiones pero no arrancar nuevas). Herramientas por plan: `fireflies_get_rule_executions` *"Requires Enterprise tier access"*; analytics de equipo *"require admin privileges"*; `fireflies_search` y `fireflies_fetch` son *"experimental tools"* con rollout progresivo.

Tools oficiales (34, verbatim de la lista oficial): `fireflies_search`, `fireflies_get_transcripts`, `fireflies_get_transcript`, `fireflies_fetch`, `fireflies_get_summary`, `fireflies_get_active_meetings`, `fireflies_get_analytics` (lectura); `fireflies_share_meeting` (hasta 100 emails, expiración 7/14/30 días), `fireflies_revoke_meeting_access`, `fireflies_update_meeting_title` (5–256 chars), `fireflies_update_meeting_privacy`, `fireflies_move_meeting` (hasta 5 reuniones a un canal); `fireflies_list_channels`, `fireflies_get_channel`; `fireflies_get_soundbites`, `fireflies_create_soundbite` (recorte por segundos de inicio/fin); `fireflies_create_upload_url` (URL pre-firmada válida 1 hora), `fireflies_confirm_upload`; `fireflies_create_meeting_from_transcript`, `fireflies_add_transcript_part` (máx. 40 partes), `fireflies_get_transcript_parts`; `fireflies_get_user`, `fireflies_get_usergroups`, `fireflies_get_user_contacts`; `fireflies_get_rule_executions`; `fireflies_open_app`, `fireflies_show_meeting`; `fred_session_create`, `fred_session_interact`, `fred_session_search`, `fred_session_events`, `fred_session_gather` (1–50 sesiones), `fred_session_attachments`, `fred_session_nest`.

Gotchas verbatim de la doc: `fireflies_get_summary` excluye el contenido de la transcripción y `fireflies_get_transcript` excluye el resumen; las tools send-to *"do not import audio, video, or chat, and do not sync later changes"*; `fred_session_search` *"does not search meetings or transcripts"*; `fred_session_attachments` lista los archivos de la sesión, no todos los adjuntos de una reunión; las escrituras de Fred requieren tu respuesta como consentimiento y no están disponibles en sesiones read-only. Uso de Fred consume los límites de Fred, no la cuota de API.

Licencia: SaaS propietario (`fireflies.ai/terms-of-service`). Fuente: `docs.fireflies.ai/mcp-tools/overview` + README de `github.com/firefliesai/fireflies-plugin` + registro MCP (`ai.fireflies/fireflies`).
