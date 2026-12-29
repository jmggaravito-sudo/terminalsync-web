---
name: Fireflies
logo: /connectors/fireflies.png
category: productivity
markets: ["GLOBAL"]
status: available
simpleTitle: "Your meetings, transcribed and one question away"
simpleSubtitle: "Fireflies' official MCP server: search your meetings, read transcripts and summaries, share them and upload recordings."
devTitle: "Fireflies MCP connector"
devSubtitle: "Fireflies' official hosted MCP (api.fireflies.ai/mcp) — 34 tools over transcripts, summaries, channels, uploads and the Fred assistant."
ctaUrl: "https://fireflies.ai"
tokenHelpUrl: "https://docs.fireflies.ai/mcp-tools/overview"
manifest:
  mcpServers:
    fireflies:
      command: npx
      args: ["-y", "mcp-remote@latest", "https://api.fireflies.ai/mcp"]
affiliate: false
tagline: "Your meetings' memory, searchable by the agent"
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
**Fireflies** is the meeting assistant that joins your calls, records and transcribes everything, and stores each meeting's summary and action items. Its official connector is a **hosted MCP server**: the official MCP registry describes it as *"Search, summarize and act on Fireflies meetings, and put Fred, the Fireflies AI assistant, to work"*.

What that means in practice: your agent searches your past meetings, reads the full transcript with speakers and timestamps, pulls summaries with action items and team analytics, and manages things: share transcripts, rename meetings, change privacy, move meetings to channels, clip audio, upload recordings for transcription and import transcripts. That's **34 official tools** across 10 groups — and it can also delegate tasks to **Fred**, Fireflies' own AI assistant.

### What you can ask

- *"Search my meetings for everything said about the Acme renewal and summarize it."*
- *"Give me the action items from yesterday's meeting and share the transcript with my partner."*
- *"How much time did the team spend in meetings this week, and who spoke most?"*
- *"Upload the sales meeting recording on my computer and transcribe it."*

### How you connect

This connector **does not ask you to paste any API key**. It uses OAuth with your Fireflies account:

1. Activate the connector in TerminalSync.
2. The `mcp-remote` bridge opens the Fireflies login in your browser — *"The first time your client connects, it opens a Fireflies sign-in in your browser."*
3. Sign in and approve the access. What the agent can see or do depends on your plan, your organization's settings and your role — *"No API key is needed for that."*

**Honest disclosure:** this is a **server hosted by Fireflies** (`https://api.fireflies.ai/mcp`), not something running on your computer. The tool catalog varies by *"your plan, your organization's settings and the client"*: the upload and transcript-import tools need a paid plan, and some (like team analytics) require an admin role. Write tools act as you — *"act as the signed-in user and require the relevant permissions"*. Watch what they return: the search tools return meetings and summaries, **not the matching passages**, and your audio/video files upload straight to Fireflies storage — *"The file contents do not pass through the MCP server."*

--- dev ---

Fireflies publishes its MCP server as a **remote/hosted** server (*"there is nothing to install or run"*), documented at `docs.fireflies.ai/mcp-tools/overview` + the official README of `github.com/firefliesai/fireflies-plugin` (MCP registry: `ai.fireflies/fireflies`). Endpoint: `https://api.fireflies.ai/mcp` (Streamable HTTP; it is *"the only customer MCP endpoint"* — `askfred.fireflies.ai/mcp` is deprecated). Catalog bridge:

```
npx -y mcp-remote@latest https://api.fireflies.ai/mcp
```

Auth is **OAuth** with a Fireflies account; the documented alternative for clients that only run local servers is an API key as Bearer — *"send your key as `Authorization: Bearer <your API key>`"* — created under Settings → Developer Settings, passed through `mcp-remote`'s `--header`.

Documented scopes: `meetings.upload` (uploads and transcript imports) and, for OAuth connections only, `askfred.read`/`askfred.write` (Fred — *"API keys never see them"*; without `askfred.write` Fred can read sessions but cannot start new ones). Plan gating: `fireflies_get_rule_executions` *"Requires Enterprise tier access"*; team analytics *"require admin privileges"*; `fireflies_search` and `fireflies_fetch` are *"experimental tools"* on a progressive rollout.

Official tools (34, verbatim from the official list): `fireflies_search`, `fireflies_get_transcripts`, `fireflies_get_transcript`, `fireflies_fetch`, `fireflies_get_summary`, `fireflies_get_active_meetings`, `fireflies_get_analytics` (read); `fireflies_share_meeting` (up to 100 emails, 7/14/30-day expiry), `fireflies_revoke_meeting_access`, `fireflies_update_meeting_title` (5–256 chars), `fireflies_update_meeting_privacy`, `fireflies_move_meeting` (up to 5 meetings to a channel); `fireflies_list_channels`, `fireflies_get_channel`; `fireflies_get_soundbites`, `fireflies_create_soundbite` (clip by start/end seconds); `fireflies_create_upload_url` (pre-signed URL valid 1 hour), `fireflies_confirm_upload`; `fireflies_create_meeting_from_transcript`, `fireflies_add_transcript_part` (max 40 parts), `fireflies_get_transcript_parts`; `fireflies_get_user`, `fireflies_get_usergroups`, `fireflies_get_user_contacts`; `fireflies_get_rule_executions`; `fireflies_open_app`, `fireflies_show_meeting`; `fred_session_create`, `fred_session_interact`, `fred_session_search`, `fred_session_events`, `fred_session_gather` (1–50 sessions), `fred_session_attachments`, `fred_session_nest`.

Verbatim gotchas from the docs: `fireflies_get_summary` excludes transcript content and `fireflies_get_transcript` excludes summary data; the send-to tools *"do not import audio, video, or chat, and do not sync later changes"*; `fred_session_search` *"does not search meetings or transcripts"*; `fred_session_attachments` lists the session's files, not every attachment for a meeting; Fred write actions need your reply as consent and are unavailable in read-only sessions. Fred usage counts against Fred limits, not the API quota.

License: proprietary SaaS (`fireflies.ai/terms-of-service`). Sources: `docs.fireflies.ai/mcp-tools/overview` + README of `github.com/firefliesai/fireflies-plugin` + MCP registry (`ai.fireflies/fireflies`). Logo: official (apple-touch-icon 180×180 from `fireflies.ai`).
