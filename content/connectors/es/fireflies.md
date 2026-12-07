---
name: Fireflies
logo: /connectors/fireflies.png
category: productivity
markets: ["GLOBAL"]
status: available
simpleTitle: "Tus reuniones de trabajo, transcritas y buscables"
simpleSubtitle: "Server MCP oficial de Fireflies: busca transcriptos, resúmenes y analítica de tus reuniones, y comparte lo importante."
devTitle: "Conector MCP de Fireflies"
devSubtitle: "MCP oficial hospedado de Fireflies (api.fireflies.ai/mcp) — transcriptos, resúmenes, soundbites y analítica de reuniones."
ctaUrl: "https://fireflies.ai"
tokenHelpUrl: "https://docs.fireflies.ai/getting-started/mcp-configuration"
manifest:
  mcpServers:
    fireflies:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://api.fireflies.ai/mcp"]
affiliate: false
tagline: "La memoria de tus reuniones, al alcance del agente"
originalAuthor: "Fireflies.ai"
originalAuthorUrl: "https://docs.fireflies.ai/getting-started/mcp-configuration"
license: "proprietary"
licenseUrl: "https://fireflies.ai/terms-of-service"
marketplaceSource: "official"
marketplaceCategory: "web"
installableForAi: true
installableForAiReason: "remote-needs-login"
aiToolsCount: 0
aiReadOnlyTools: 0
verifiedAt: "2026-11-30T14:11:45.644Z"
verifiedPackageVersion: null
---
**Fireflies** es la plataforma que anota tus reuniones: graba, transcribe y resume las llamadas y reuniones de tu equipo, y guarda todo para que se pueda buscar y compartir después. El conector oficial de Fireflies es un **server MCP hospedado** (`https://api.fireflies.ai/mcp`): en palabras de su documentación oficial, *"Connect your AI tools directly to your meeting data with Fireflies MCP Server"*.

Qué significa en la práctica: tu agente puede buscar en los transcriptos de tus reuniones, traer el resumen de una reunión con sus puntos clave y tareas, ver qué reuniones están ocurriendo ahora, consultar la analítica de conversaciones del equipo, compartir transcriptos con personas específicas, crear soundbites (recortes de audio/transcripto para compartir) y organizar reuniones en canales. La referencia oficial de tools agrupa **25 tools** en reuniones y transcriptos, gestión de reuniones, canales, soundbites, subida de archivos, importación de transcriptos, usuario y equipo, y automatizaciones.

### Qué le puedes pedir

- *"Busca la reunión donde hablamos del presupuesto de la campaña y dame los puntos clave."*
- *"Dame el resumen y las tareas de la reunión con el cliente de ayer."*
- *"Comparte el transcripto de la demo con el equipo de ventas y haz que el acceso venza en 7 días."*
- *"¿Cuántas reuniones tuvimos esta semana, cuánto tiempo tomaron y quién participó más?"*

### Cómo te conectas

Este conector **no te pide pegar ninguna API key**. Usa OAuth con tu cuenta de Fireflies:

1. Activa el conector en TerminalSync.
2. El puente `mcp-remote` abre el login de Fireflies en tu navegador — la documentación oficial lo describe así: el server *"uses OAuth with your Fireflies account: your tool asks you to sign in to Fireflies the first time it connects"*.
3. Inicias sesión y apruebas el acceso. Lo que el agente puede ver o hacer queda acotado por tu cuenta y los permisos de tu rol en Fireflies.

**Aclaración honesta:** es un **server hospedado por Fireflies** (`https://api.fireflies.ai/mcp`), no algo que corre en tu computadora. El alcance de cada tool depende de tu rol: las tools de gestión de reuniones piden que seas dueño de la reunión o admin del equipo, la analítica a nivel de equipo requiere admin, y las tools de subida de audio/video *"require a paid plan and the `meetings.upload` scope"*. Dos tools de búsqueda avanzada (`fireflies_search` y `fireflies_fetch`) son experimentales y pueden requerir habilitar un feature flag; la tool de automatizaciones requiere plan Enterprise. Y el transporte viejo SSE ya no existe: los clientes configurados así ven *"a 405 or 410"* error.

--- dev ---

Fireflies publica su server MCP como **server remoto/hospedado**, documentado en `docs.fireflies.ai/getting-started/mcp-configuration` (más la referencia completa de tools en `/mcp-tools/overview`). Endpoint: `https://api.fireflies.ai/mcp` — en palabras de la doc, *"speaks Streamable HTTP only, at `POST https://api.fireflies.ai/mcp`"* — y soporta la revisión vigente del protocolo MCP (2026-07-28) y revisiones anteriores. El transporte legacy HTTP+SSE *"has been retired at Fireflies"*. No hay paquete stdio local; el puente del catálogo es el patrón genérico de cliente:

```
npx -y mcp-remote@latest https://api.fireflies.ai/mcp
```

La auth primaria es **OAuth con la cuenta de Fireflies** (login en el navegador al conectar). La doc también documenta una variante con **API key** para clientes que pasan por `mcp-remote`: header `Authorization: Bearer YOUR_API_KEY_HERE`, con la key que el usuario copia de **Settings > Developer Settings** (*"Copy your API key"*) — el manifest del catálogo usa el flujo OAuth, no esa variante. El server figura en el registro MCP como `ai.fireflies/fireflies` (remote `https://api.fireflies.ai/mcp`, `streamable-http`).

Tools oficiales (25, verbatim de la referencia oficial): `fireflies_search` (*"Advanced search for meeting transcripts using mini grammar syntax"*; experimental, puede requerir feature flag), `fireflies_get_transcripts`, `fireflies_get_transcript`, `fireflies_fetch` (experimental), `fireflies_get_summary`, `fireflies_get_active_meetings`, `fireflies_get_analytics`, `fireflies_share_meeting` (hasta 100 emails, expiración opcional 7/14/30 días), `fireflies_revoke_meeting_access`, `fireflies_update_meeting_title` (5–256 chars), `fireflies_update_meeting_privacy`, `fireflies_move_meeting` (máx. 5 IDs), `fireflies_list_channels`, `fireflies_get_channel`, `fireflies_get_soundbites`, `fireflies_create_soundbite`, `fireflies_create_upload_url`, `fireflies_confirm_upload`, `fireflies_create_meeting_from_transcript`, `fireflies_add_transcript_part`, `fireflies_get_transcript_parts`, `fireflies_get_user`, `fireflies_get_usergroups`, `fireflies_get_user_contacts`, `fireflies_get_rule_executions` (requiere Enterprise).

Permisos y restricciones documentados: las tools de gestión de reuniones exigen que el usuario *"must be the owner of the meeting or a team admin"*; scopes de privacidad `meetings.write.user` para reuniones propias y `meetings.write.team` para las de un compañero; poner privacidad `link` es solo-admin si el uso compartido público está deshabilitado; admins consultan reuniones activas de cualquier usuario y usuarios regulares solo las propias; la analítica a nivel de equipo requiere admin; upload y Send-to requieren plan pago y scope `meetings.upload` (y desaparecen si la org deshabilitó uploads). La doc marca el mix read/write: *"some are read-only while others allow you to take actions like sharing meetings or creating soundbites"*.

Licencia: SaaS propietario (`fireflies.ai/terms-of-service`, enlazado al pie del sitio oficial). Fuente: docs.fireflies.ai/getting-started/mcp-configuration + referencia oficial de tools (`docs.fireflies.ai/mcp-tools/overview`) + registro MCP (`ai.fireflies/fireflies`).
