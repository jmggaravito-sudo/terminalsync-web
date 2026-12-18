---
name: Fireflies
logo: /connectors/fireflies.png
category: productivity
markets: ["GLOBAL"]
status: available
simpleTitle: "Your work meetings, transcribed and searchable"
simpleSubtitle: "Official Fireflies MCP server: search transcripts, summaries and meeting analytics, and share what matters."
devTitle: "Fireflies MCP Connector"
devSubtitle: "Official hosted Fireflies MCP (api.fireflies.ai/mcp) — transcripts, summaries, soundbites and meeting analytics."
ctaUrl: "https://fireflies.ai"
tokenHelpUrl: "https://docs.fireflies.ai/getting-started/mcp-configuration"
manifest:
  mcpServers:
    fireflies:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://api.fireflies.ai/mcp"]
affiliate: false
tagline: "The memory of your meetings, within reach of the agent"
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
**Fireflies** is the platform that takes notes on your meetings: it records, transcribes and summarizes your team's calls and meetings, and stores everything so it can be searched and shared later. The official Fireflies connector is a **hosted MCP server** (`https://api.fireflies.ai/mcp`): in the words of its official documentation, *"Connect your AI tools directly to your meeting data with Fireflies MCP Server"*.

What that means day to day: your agent can search across your meeting transcripts, pull a meeting's summary with its key points and action items, see which meetings are happening right now, query your team's conversation analytics, share transcripts with specific people, create soundbites (shareable audio/transcript clips) and organize meetings into channels. The official tool reference groups **25 tools** into meetings & transcripts, meeting management, channels, soundbites, file uploads, transcript import, user & team, and automations.

### What you can ask

- *"Find the meeting where we talked about the campaign budget and give me the key points."*
- *"Give me the summary and action items from yesterday's meeting with the client."*
- *"Share the demo transcript with the sales team and expire access in 7 days."*
- *"How many meetings did we run this week, how long did they take, and who talked the most?"*

### How you connect

This connector **doesn't ask you to paste an API key**. It uses OAuth with your Fireflies account:

1. Enable the connector in TerminalSync.
2. The `mcp-remote` bridge opens Fireflies' login in your browser — the official docs describe it like this: the server *"uses OAuth with your Fireflies account: your tool asks you to sign in to Fireflies the first time it connects"*.
3. Sign in and approve access. What the agent can see or do is bounded by your account and your role's permissions in Fireflies.

**Honest note:** this is a **server hosted by Fireflies** (`https://api.fireflies.ai/mcp`), not something that runs on your computer. Each tool's reach depends on your role: meeting management tools require that you *"must be the owner of the meeting or a team admin"*, team-level analytics require an admin, and the audio/video upload tools *"require a paid plan and the `meetings.upload` scope"*. Two advanced search tools (`fireflies_search` and `fireflies_fetch`) are experimental and may require enabling a feature flag; the automations tool requires an Enterprise plan. And the old SSE transport no longer exists: clients configured that way see *"a 405 or 410"* error.

--- dev ---

Fireflies publishes its MCP server as a **remote/hosted server**, documented at `docs.fireflies.ai/getting-started/mcp-configuration` (plus the complete tool reference at `/mcp-tools/overview`). Endpoint: `https://api.fireflies.ai/mcp` — in the docs' words, *"speaks Streamable HTTP only, at `POST https://api.fireflies.ai/mcp`"* — and it supports the current MCP protocol revision (2026-07-28) plus earlier revisions. The legacy HTTP+SSE transport *"has been retired at Fireflies"*. There is no local stdio package; the catalog bridge is the generic client pattern:

```
npx -y mcp-remote@latest https://api.fireflies.ai/mcp
```

Primary auth is **OAuth with your Fireflies account** (browser login on connect). The docs also document an **API key** variant for clients going through `mcp-remote`: header `Authorization: Bearer YOUR_API_KEY_HERE`, with the key the user copies from **Settings > Developer Settings** (*"Copy your API key"*) — the catalog manifest uses the OAuth flow, not that variant. The server is listed in the MCP registry as `ai.fireflies/fireflies` (remote `https://api.fireflies.ai/mcp`, `streamable-http`).

Official tools (25, verbatim from the official reference): `fireflies_search` (*"Advanced search for meeting transcripts using mini grammar syntax"*; experimental, may require a feature flag), `fireflies_get_transcripts`, `fireflies_get_transcript`, `fireflies_fetch` (experimental), `fireflies_get_summary`, `fireflies_get_active_meetings`, `fireflies_get_analytics`, `fireflies_share_meeting` (up to 100 emails, optional 7/14/30-day expiry), `fireflies_revoke_meeting_access`, `fireflies_update_meeting_title` (5–256 chars), `fireflies_update_meeting_privacy`, `fireflies_move_meeting` (max 5 IDs), `fireflies_list_channels`, `fireflies_get_channel`, `fireflies_get_soundbites`, `fireflies_create_soundbite`, `fireflies_create_upload_url`, `fireflies_confirm_upload`, `fireflies_create_meeting_from_transcript`, `fireflies_add_transcript_part`, `fireflies_get_transcript_parts`, `fireflies_get_user`, `fireflies_get_usergroups`, `fireflies_get_user_contacts`, `fireflies_get_rule_executions` (requires Enterprise).

Documented permissions and restrictions: meeting management tools require the user *"must be the owner of the meeting or a team admin"*; privacy scopes are `meetings.write.user` for your own meetings and `meetings.write.team` for a teammate's; setting privacy to `link` is admin-only when public sharing is disabled; admins can query active meetings for any user while regular users can only query their own; team-level analytics require admin; upload and Send-to tools require a paid plan and the `meetings.upload` scope (and are hidden if the org disabled uploads). The docs flag the read/write mix: *"some are read-only while others allow you to take actions like sharing meetings or creating soundbites"*.

License: proprietary SaaS (`fireflies.ai/terms-of-service`, linked from the official site footer). Source: docs.fireflies.ai/getting-started/mcp-configuration + official tool reference (`docs.fireflies.ai/mcp-tools/overview`) + MCP registry (`ai.fireflies/fireflies`).
