# Plugin Curation Loop protocol

The Plugin Curation Loop packages existing pieces into **Plugins** (product packs:
a connector + the skill(s) that teach the agent to use it well). It is a
**packaging loop**, not a sourcing loop — it does **not** pull new npm packages.
It sits on top of two loops that supply its raw pieces:

- the **Connector Curation Loop** (`docs/connector-curation-loop.md`) supplies the connector piece;
- the **Skills** rules (`content/skills/RULES.md`) supply the skill piece.

Its gate is `content/plugins/RULES.md`.

## Run shape

1. Start from the current `origin/main`.
2. Create a fresh branch for the curation run.
3. Pick candidate **products** through the persona filter (`content/connectors/SOURCES.md` → "Filtro de persona"): a business-owner product where bundling a connector with its usage-skill genuinely helps (Accio's canonical example: Gmail MCP + a skill for its syntax).
4. Verify both pieces already exist and are publishable:
   - the **connector** is in `content/connectors/{en,es}` and passed the Connector Loop gate (official publisher + npm/remote); if it's missing, that's a Connector Loop task first, not this one;
   - the **skill(s)** are in `content/skills/{en,es}` and pass `content/skills/RULES.md` (evals, honesty, Veredicto for decision skills); a public skill is required because the loader composes only publishable pieces.
5. Write the Plugin in `content/plugins/en` and `content/plugins/es` using `content/plugins/RULES.md`: reference the pieces **by slug** (`connectorSlug` + `skillSlugs`) — never duplicate their content. At least one real piece; value is highest with both.
6. **I18n gate before PR:** `tagline`, `description`, and body copy must be localized in both `content/plugins/en` and `content/plugins/es`; references stay identical.
6. Source/create the Plugin logo under `public/plugins/<slug>.svg`.
7. Keep ES/EN strict parity. Status `soon` if any referenced piece is `soon`.
8. Validate: `vitest run src/lib/plugins.test.ts` (composition resolves the real pieces) + `tsc`. Add a loader/catalog test for the new Plugin when it exercises a new shape.
9. Open the **landing/web draft PR**.
10. Open an app PR **only if** the item needs desktop code the app does not have (a special install flow, or an item that would render as a broken generic card), following `docs/integration-loop-two-pr-policy.md`. Otherwise state `App PR: no aplica — la app consume el catálogo` in the landing PR body; the desktop reads the catalog on its own and the supervision loop verifies it.
11. Stop. Do not merge and do not push to `main` (this repo merges web via the owner/coordinator).

## What makes a good Plugin (vs a Kit)

- A **Plugin** is one **product** (Gmail, Shopify, SEO): its connector + its usage skill(s).
- A **Kit** is one **role/job** (Business Owner): several Plugins.
- If the bundle is "a whole workflow across several products", it's a Kit, not a Plugin.

## Run-history registration

Plugin runs reuse the same `/admin/loop-runs` panel as the Connector Loop. After
the draft PR exists, record the completed run with `--kind plugins`:

```bash
LOOP_RUNS_ENDPOINT="https://terminalsync.ai/api/internal/loop-runs" \
LOOP_RUNS_WRITE_TOKEN="$LOOP_RUNS_WRITE_TOKEN" \
node scripts/record_loop_run.mjs \
  --kind plugins \
  --found 1 \
  --skipped 2 \
  --items "gmail" \
  --pr "https://github.com/jmggaravito-sudo/terminalsync-web/pull/123"
```

Number semantics:

- `--found`: plugins added/promoted in this run.
- `--skipped`: candidate plugins documented as SKIP/deferred in this run.
- `--items`: landing slugs for the plugins added/promoted, so `/admin/integraciones/loop-runs` can show direct `/es/plugins/<slug>` links.

## Landing-first sync gate

Plugin runs follow `docs/integration-loop-two-pr-policy.md`: **landing PR first, always.** An app PR is required only when the Plugin needs desktop code it doesn't have — which for Plugins is more common than for plain connectors, since bundling OAuth, secrets or first-party flows often does need a real surface change. When the generic renderer already handles it, no app PR: state `App PR: no aplica — la app consume el catálogo`. What must never happen is an app PR made of hand-written fixtures asserting a file that doesn't exist — that is what the old mandatory-mirror rule produced.

## Run log

### 2026-12-07 — automated run, no focus input given

**Shipped 2 Plugins**, each pairing an already-published, `available` connector with an already-evaluated, `available` skill (no `catalogReady: false`, not `hidden`), picked so the connector's real surface feeds the skill's actual steps (no invented capability):

- **klaviyo** (`marketing`) — Klaviyo connector (official hosted Klaviyo MCP, OAuth, no API key) + Abandoned Cart Recovery (`carrito-abandonado`). Closes the 2026-10-19 deferral, which only considered `lifecycle-email` (still `catalogReady: false`) as the pairing; `carrito-abandonado` is a different, published skill that needs no staging flip. The pairing maps onto the documented surface: the skill writes the 3-step recovery sequence (nudge → objection-handler → last nudge, incentive last, 0–100 verdict on copy/timing) and the connector's documented tools read campaign/flow/profile/segment data and create campaigns/templates verbatim (`create_campaign`, `create_email_template`, `get_flows`) — Klaviyo's own doc examples ("Create an email campaign promoting our Memorial Day sale", "Find this customer's profile and add them to the VIP segment") are the land-the-sequence step. Disclosed in the body: the carts come from the owner (the connector's documented tool list has no cart/checkout object — Klaviyo gets checkout events from the store's own integration); no automated flow is claimed (flow wiring is dashboard work; the pack drafts copy and builds the campaign); campaigns are real writes; WhatsApp copy stays with the owner (Klaviyo sends email/SMS); Owner/Admin/Manager role required.
- **wompi** (`operations`) — Wompi connector (TerminalSync community MCP over the official Wompi API, merchant keys; CO markets: PSE/Nequi/Bancolombia) + Overdue Invoice Chaser (`cobros-vencidos`). The connector's read is the question the skill can't answer alone — *"did the payment for reference 12345 go through?"* — which is exactly the "check before you chase" step its own body demands; its documented write (`create` payment link: name, amount, single-use, expiry, confirmation-gated) turns each drafted reminder into a message the client can pay from in one tap. Disclosed in the body: Wompi holds no invoice record, so the overdue list (client, amount, number, due date) comes from the owner and the skill asks for what's missing; Wompi doesn't send messages — the owner sends; refunds/payouts/datáphone/direct charges are out of scope; community project, not built or endorsed by Wompi.

**Deferred / SKIP, documented this run (verified against frontmatter, not memory):**

- **bird, holded, quipu, facturapi, canva, pipedrive, brevo** — all claimed by **open PRs from other runs** (#665 bird+cobros-vencidos, #648 holded+quipu, #634 holded+facturapi, #616 canva+pipedrive, #599 quipu+pipedrive, #584 canva+brevo). Not re-shipped: two open PRs adding the same `content/plugins/{en,es}/<slug>.md` is the same-slug collision that hit `xero` on 2026-08-02.
- **calendly, zoom** — `meeting-notes` still carries `catalogReady: false` (re-checked this run). Skill Loop task first.
- **intercom** — `email-drafter` still `status: soon` + `hidden: true`. Skill Loop task.
- **kit** — `copywriter` still `soon` + `hidden`, `lifecycle-email` still `catalogReady: false`. Skill Loop task.
- **klaviyo + lifecycle-email** — the pairing the 2026-10-19 run wanted remains blocked on the skill's `catalogReady: false`; `carrito-abandonado` is the pairing its tools support today.
- **mercado-pago + cobros-vencidos** — standing rejection re-confirmed: no invoice object in the documented tools.
- **qonto, fintoc + finance skills** — the available finance skills are US-flavored (`quarterly-tax-estimate-prep`, `1099-w9-organizer`, `tax-prep-checklist`); Qonto (EU) and Fintoc (CL/MX) would repeat the 2026-10-19 qonto tax-system mismatch. Fintoc's Billing invoices are create/finalize/cancel with no documented list tool, so `cobros-vencidos` has no record to read there either.
- **make, pipedream** — automation hubs with no product-specific skill; `zapier-automation-blueprint` names `mcp.zapier.com` and would be an overclaim on either.
- **twitter, wordpress** — `contenido-social` still scopes to Instagram/Facebook/LinkedIn/TikTok.
- **ahrefs, webflow** — ahrefs would duplicate `seo-audit` (`seo-auditor` already bundled with firecrawl); `doc-coauthoring` doesn't claim CMS publishing, so a webflow pack would overclaim.
- **asana, clickup, monday, todoist, typeform, google-calendar, google-maps, dropbox** — unchanged from prior runs: no publishable skill teaches a specific workflow on them (task tools, surveys, scheduling, local listings), and dropbox's surface is still read + share-link.
- **Dev-infra connectors** (postgres, mongodb, neon, supabase, elasticsearch, pinecone, sentry, etc.) — persona filter: no business pairing, and the run already has its `business` items.

**Logos:** no new debt. `public/plugins/klaviyo.svg` and `public/plugins/wompi.svg` are copies of the connectors' committed marks (`public/connectors/klaviyo.svg`, `public/connectors/wompi.svg`) — same reuse pattern as `airtable`/`higgsfield`/`ideogram`. No entry added to "Logos pendientes".

Validation: `npm test -- --run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` (17/17 pass) + `npm run typecheck` (`tsc --noEmit`, clean).

App PR: no aplica — la app consume el catálogo. Both reuse shapes the desktop already renders: `klaviyo` is a remote/OAuth connector bridged with `mcp-remote` (like `siigo`/`ramp`/`gusto`), `wompi` is an npx+secret connector (like `square`/`firecrawl`), with plain `connectorSlug` + `skillSlugs` composition the generic plugin renderer handles.

### 2026-10-19 — automated run, no focus input given

**Shipped 2 Plugins**, each pairing an already-published, `available` connector with an already-evaluated, `available` skill, picked so the connector's verbatim tools feed the skill's actual steps (no invented capability):

- **tiendanube** (`ecommerce`) — Tiendanube connector (official hosted Tiendanube/Nuvemshop MCP, OAuth, one connection per store) + Promos & Coupons. The pairing maps onto the documented surface: the skill designs the discount (goal, margin, hard limits) and closes with a 0–100 verdict, and its own last step — "set up the code in your store" — is exactly what the connector's `create_coupon` (percentage, fixed amount or free shipping, first-purchase restriction) and `create_promotion` (automatic, no code) do, after the owner reviews and explicitly approves the specific write. The official tool annotations help agents decide when to ask; they do not establish a server-enforced confirmation screen, and the pack adds no runtime approval gate. Disclosed in the body: the verdict scores the design, not revenue; margin/cost numbers stay with the owner (the connector doesn't audit costs); `delete_coupon`/`delete_promotion` are irreversible and the docs recommend requesting deactivation (`valid=false` / `published=false`) instead; Brazilian stores use the separate Nuvemshop endpoint this connector doesn't point to.
- **paypal** (`operations`) — PayPal connector (official hosted PayPal MCP, OAuth) + Overdue Invoice Chaser. The connector's own doc example is the job — *"Which invoices are still unpaid? Send a reminder to the client who's late."* — and its invoice tools (`list_invoices`, `get_invoice`, `send_invoice`, `send_invoice_reminder`) supply exactly what the skill asks for (client, amount, invoice number, due date, days late). Disclosed in the body: sends are real actions and PayPal's MCP docs declare no per-action confirmation step, so the owner treats "send" as a per-invoice decision; the skill never invents interest/fees/consequences beyond the owner's terms and never promises payment; refunds/dispute claims/subscriptions are connector tools that are not part of this pack's job.

**Deferred / SKIP, documented:**

- **carrito-abandonado on tiendanube** — rejected: the connector's 28 documented tools have no cart-level surface (no abandoned-checkout events), so pairing it would repeat exactly the unsupported claim the 2026-08-02 run rejected for Shopify. `promos-cupones` is the pairing the tools actually support.
- **mercado-pago + cobros-vencidos** — rejected: the server's documented tools have no invoice object (only payments/orders) and no money-moving tools, so the overdue-invoice record the skill needs doesn't exist there.
- **qonto + tax-prep-checklist** — rejected: EU business banking against a US/IRS-flavored skill (1099-NEC, W-9, CPA/EA) — the pairing would hand a Qonto owner a checklist built for a tax system they're not in.
- **holded + cobros-vencidos** — viable on substance (invoice + contacts surface, ES/LatAm) but deferred: the connector's docs publish no flat tool list (a 360-tool reference grouped by area), so the pairing can't be written with the verbatim-tool evidence the PayPal pack has. Left for a run that can enumerate Holded's invoice-reading surface.
- **typeform, bird** — connectors `available` (shipped 2026-10-19 in #546) but no skill in `content/skills/{en,es}` teaches a survey/form (Typeform) or customer-messaging (Bird) workflow; forcing a generic skill would repeat the asana precedent. Skill Loop candidates.
- Standing blockers re-verified via frontmatter (unchanged): `meeting-notes`, `brand-guidelines`, `brand-voice`, `lifecycle-email`, `referral-program`, `notebooklm-source-architect` still `catalogReady: false`; `email-drafter` still `soon` + `hidden` → calendly/zoom/canva/klaviyo/intercom remain Skill Loop tasks.

**Logos:** no new debt. `public/plugins/paypal.svg` is a copy of the connector's committed official mark; `public/plugins/tiendanube.svg` embeds the connector's committed official PNG (`public/connectors/tiendanube.png`, 48×48) — same embed pattern used to close the `firecrawl` logo debt. No entry added to "Logos pendientes".

Validation: `vitest run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` (17/17 pass) + `tsc --noEmit` (clean).

App PR: no aplica — la app consume el catálogo. Both reuse shapes the desktop already renders: `tiendanube` and `paypal` are remote/OAuth connectors bridged with `mcp-remote` (like `siigo`/`ramp`/`gusto`), with plain `connectorSlug` + `skillSlugs` composition the generic plugin renderer handles.

### 2026-10-12 — automated run, no focus input given

**Shipped 2 Plugins**, each pairing an already-published, `available` connector with an already-evaluated, `available` skill (all-3-vendor `compatibleWith`), picked so the connector's real tools feed the skill's actual input (no invented capability):

- **siigo** (`sales`) — Siigo connector (official hosted MCP, OAuth login, Colombia-dominant invoicing) + Quotes & Estimates (`cotizaciones`). The pairing maps 1:1 onto the documented surface: the skill *never invents a price you didn't give it*, and the connector supplies exactly that price — the catalog query returns "código, saldos, descripción, precio" — so the quote's line items carry real catalog prices instead of memory/spreadsheet drift. When the quote is accepted, the connector registers the factura de venta (its own doc's example: *"Create the invoice for Carlos Pérez: 2 executive chairs, cash payment"*, confirmation-gated). The body discloses the honest gap: the MCP does **not** register cotizaciones — the quote is a document the owner sends; what lands in Siigo is the invoice they confirm.
- **ramp** (`operations`) — Ramp connector (official hosted MCP, OAuth) + Quarterly Tax Estimate Prep. Same shape as the shipped `gusto`/`google-sheets` tax packs (real data feeds a finance skill's inputs): Ramp's read surface (transactions, bills, reimbursements, vendors) supplies the **expense half** of the quarterly estimate; income and last-year liability stay with the owner — disclosed in the body, matching the skill's own refusal to invent inputs. Also disclosed: Ramp's documented 100-row query limit (spend may need to be pulled by month/vendor), and that this Plugin only reads — Ramp's write tools (approvals, card locks) are not part of the job.

**Deferred / SKIP, re-verified this run (all with fresh evidence on disk):**

- **calendly** — connector `available`, but its natural pairing `meeting-notes` is still `catalogReady: false` + `compatibleWith: ["claude"]` only. Skill Loop task first (unchanged since 2026-10-05).
- **zoom** — same blocker: `meeting-notes` still staged and claude-only. Skill Loop task.
- **klaviyo** — `lifecycle-email` still `catalogReady: false`. Skill Loop task.
- **canva** — `brand-guidelines` and `brand-voice` both still `catalogReady: false` (+ 2 vendors). Skill Loop task.
- **intercom** — `email-drafter` still `status: soon` + `hidden: true`. Skill Loop task.
- **whatsapp** — connector itself is `status: soon` (private beta, no manifest) → no Plugin until the Connector Loop/product flips it to `available`. New finding this run.
- **higgsfield (augmentation)** — the purpose-built `higgsfield-video-director` skill now exists and is `available` (all 3 vendors), but the live `higgsfield` Plugin already pairs `meta-ads-creator`. Editing a production plugin's pairing is an owner decision (same precedent as `xero` on 2026-08-02, which was left as published). Deferred to the coordinator: either add the skill to the live plugin deliberately or route it through the Kit Loop.

Standing rejections from prior runs (not re-verified, unchanged): asana/todoist/clickup/monday (no publishable workflow skill), twitter/wordpress (`contenido-social` doesn't claim those surfaces), dropbox (read-only surface; `doc-coauthoring` already bundled with gdrive/notion), ahrefs (would duplicate `seo-audit`), kit (skills staged), posthog (RFM would overclaim — product analytics ≠ purchase records), google-calendar (no scheduling skill), second analytics skills on airtable/shopify/square (product→role blur = Kit material).

Validation: `vitest run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` + `tsc --noEmit`. Both new plugins reuse their connector's committed official logo, vendored at `public/plugins/<slug>.svg` (copy of `public/connectors/<slug>.svg`, same as `airtable`/`higgsfield`/`ideogram`).

App PR: no aplica — la app consume el catálogo. Both reuse shapes the desktop already renders: `siigo` and `ramp` are remote/OAuth connectors bridged with `mcp-remote` (like `ideogram`/`higgsfield`/`gusto`), with plain `connectorSlug` + `skillSlugs` composition the generic plugin renderer handles.

### 2026-09-28 — automated run, no focus input given

**Shipped 3 Plugins**, each an already-published, `available` connector paired with an already-evaluated, `available` skill, picked so the connector's real tools feed the skill's actual input (no invented capability):

- **gusto** (`operations`) — Gusto connector (official hosted MCP, OAuth login, read-only) + 1099/W-9 Organizer. Gusto's contractor tools (`list_company_contractors`, `list_company_contractor_payments`) supply exactly the payee list and payment totals the skill sorts; the skill's "unresolved" bucket absorbs whatever the read-only surface doesn't expose (entity type, W-9-on-file) instead of guessing. Same pairing shape as `google-sheets` + the same skill, pointed at the account the payments actually came from.
- **square** (`marketing`) — Square connector (official, published by Block) + Ask for Reviews. Square's `payments`/`orders`/`customers` services are the "recently had a good experience" signal the skill targets (completed order, repeat purchase); the body discloses that the ask itself is sent by the owner from their own email/WhatsApp/SMS. Chosen over `cotizaciones`: claiming the quote skill "sends through Square Invoices" would be a capability claim the skill doesn't make.
- **meta-social** (`marketing`) — Meta Social connector (first-party Instagram + Facebook Page publishing, mandatory approval gate) + Social Content Batch. The skill's own platform scope names Instagram and Facebook — exactly the two surfaces the connector publishes to — so this is the in-scope version of the pairing the 2026-08-10 run rejected for twitter/wordpress. The body discloses that the batch's LinkedIn/TikTok copy and short-form video script outlines stay with the owner.

**Deferred / SKIP, documented for the other Loops:**

- **klaviyo** — reconfirmed: `lifecycle-email` still carries `catalogReady: false`. Skill Loop task first.
- **zoom** — reconfirmed: `meeting-notes` still `catalogReady: false` and `compatibleWith: ["claude"]` only.
- **intercom** — reconfirmed: `email-drafter` is still `status: soon` + `hidden: true`.
- **asana** — reconfirmed: no skill in `content/skills/{en,es}` teaches a specific Asana workflow.
- **calendly** — connector is `available` (official hosted MCP, OAuth) but no skill covers scheduling/booking. Connector-only was rejected for the same low-marginal-value reason as Intercom in the 2026-08-02 run. Skill Loop candidate: a booking follow-up / no-show recovery skill.
- **canva** — connector is `available` (official hosted MCP, OAuth), but no skill produces Canva-ready briefs: `contenido-social`'s format notes are per-post guidance rather than design briefs, and `ideogram-creative-director` is explicitly Ideogram-specific. Pairing either would repeat the twitter/`contenido-social` overclaim documented on 2026-08-10. Skill Loop candidate: a design-brief skill that names Canva's real limits.

Validation: `vitest run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` (17/17 pass) + `tsc --noEmit` (clean). Each new plugin ships its own logo at `/plugins/<slug>.svg` (a copy of the connector's committed mark, same as `higgsfield`/`ideogram`).

App PR: no aplica — la app consume el catálogo. All three reuse shapes the desktop already renders: `gusto` is a remote/OAuth connector bridged with `mcp-remote` (like `ideogram`/`higgsfield`), `square` is an npx+secret connector (like `firecrawl` in `seo-audit`), and `meta-social` is a first-party connector (like `meta-ads`).

### 2026-10-05 — automated run, no focus input given

**Shipped 1 Plugin**, pairing an already-published, `available` connector with an already-evaluated, `available` skill (eval fixture + evidence on disk: `scripts/skills-eval/fixtures/rfm-segmentacion.json`, `docs/skills-evals/rfm-segmentacion.md`):

- **airtable** (`marketing`) — Airtable connector + RFM Segmentation. Same shape as the shipped `google-sheets` Plugin (a data store the owner already keeps + the skill that organizes exactly that data): the connector's real tools (`list_records`, `search_records`, `get_record`) read the customer/order base — its own doc's canonical examples are literally *"which clients haven't bought in 60 days?"* — and the skill scores those customers on Recency/Frequency/Monetary, sizes each segment, and names one action per group. Chosen over stacking `ltv-cohortes` in as well: a second analytics skill on the same product is the product→role blur the 2026-08-02 run rejected for Shopify-adjacent skills — that's Kit material.

**Deferred / SKIP, documented for the other Loops (and for the coordinator):**

- **gusto / square / meta-social** — the three strongest remaining candidates are **already claimed by open draft PR #362** (`loop/plugins-2026-09-28`, checks green, awaiting review): `gusto` + 1099/W-9 Organizer, `square` + Ask for Reviews, `meta-social` + Social Content Batch. This run did **not** re-ship those slugs: two open PRs adding the same `content/plugins/{en,es}/<slug>.md` is the exact same-slug collision that hit `xero` on 2026-08-02 (two runs working the same slug without seeing each other). The `gusto` + Tax Prep Checklist pairing this run had drafted was set aside for the same reason — the `gusto` slug belongs to #362 until that PR is resolved. **Action for the coordinator:** review #362; these three products are done there, not here.
- **klaviyo** — `lifecycle-email` still `catalogReady: false` (re-checked 2026-10-05; unchanged since 2026-08-10). Skill Loop task first.
- **zoom** — `meeting-notes` still `catalogReady: false` **and** `compatibleWith: ["claude"]` only. Skill Loop task.
- **canva** — `brand-guidelines` and `brand-voice` both still `catalogReady: false` (+ 2 vendors). Skill Loop task.
- **intercom** — `email-drafter` still `status: soon` + `hidden: true`. Skill Loop task.
- **asana / todoist / clickup / monday** — task/project products with no publishable skill that teaches a specific workflow on them (unchanged since 2026-08-10 for asana; same gap for the other three). Skill Loop candidates: a task-triage or status-digest skill would make these pairings real.
- **calendly** — connector `available`, but its natural pairing (`meeting-notes`) is staged; connector-only rejected for low marginal value (same criterion as Intercom in 2026-08-02).
- **kit** — email-marketing connector whose natural skills (`lifecycle-email`, `copywriter`) are staged/hidden. Blocked on the Skill Loop.
- **twitter / wordpress** — `contenido-social`'s own body scopes to Instagram/Facebook/LinkedIn/TikTok; it does not claim X or WordPress blogs (unchanged since 2026-08-10 — and the Instagram/Facebook half of that skill now has its product home in #362's `meta-social`).
- **ahrefs** — would re-bundle `seo-auditor`, already shipped inside the `seo-audit` Plugin; a second SEO pack would duplicate that job. Deferred until the SEO surface wants a dedicated Ahrefs data pack.
- **dropbox** — the connector's real surface is read + share-link only (`files_list_folder`, `files_search_v2`, `files_get_temporary_link`, `sharing_create_shared_link_with_settings`); it cannot receive or upload documents, so a "draft docs into Dropbox" pack would overclaim capability. Its natural skill (`doc-coauthoring`) is already bundled with `gdrive` and `notion`.

Validation: `vitest run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` + `tsc --noEmit` + the supervision set (`route.test.ts`, `voz-neutral-catalogo.test.ts`) — see PR. The new plugin reuses its connector's committed logo, vendored at `public/plugins/airtable.svg` (copy of `public/connectors/airtable.svg`, same as `higgsfield`/`ideogram`).

### 2026-08-10 — automated run, no focus input given

**Shipped 2 Plugins**, both pairing an already-published, `available` connector with an already-evaluated, `available` skill (evals + fixtures on disk for both):

- **zapier** (`productivity`) — Zapier connector + Zapier Automation Blueprint. Closes the gap the 2026-07-31 run documented as deferred: back then Zapier had a connector but "no skill in `content/skills/{en,es}` teaches a specific Zapier workflow." `zapier-automation-blueprint` now exists and is a near-literal match — it names `mcp.zapier.com`, the exact read/write action split, and the approval-gate pattern the connector's own body warns about. No invented capability: the skill designs the blueprint, the connector is what a user's own Zapier MCP server executes.
- **google-sheets** (`operations`) — Google Sheets connector + 1099/W-9 Organizer. The connector's real tools (`sheets_values_get`/`sheets_values_batch_get`) read exactly the kind of contractor-payment tab a small business already keeps; the skill sorts that list into needs-a-1099 / doesn't / missing-W-9 / unresolved per IRS-stated rules. Chosen over pairing 1099/W-9 Organizer with Xero (already shipped, paired with Internal Comms, and its plugin body explicitly discloses it does *not* cover 1099/W-9/W-2 — reopening that file to add a second, unrelated skill would blur one product into two jobs, which is what a Kit is for).

**Deferred / SKIP, documented for the other Loops:**

- **klaviyo (marketing, email/SMS)** — connector is `available`, and `lifecycle-email` is the obvious skill pairing (both literally about lifecycle email), but the skill carries `catalogReady: false` — it fails the Skill Loop's publication gate today. Deferred: un-flag `lifecycle-email` in the Skill Loop, then pair it with `klaviyo` here.
- **zoom (productivity, meetings)** — connector is `available` and `meeting-notes` is the natural pairing (Zoom Workspace's own capabilities include meeting summaries/transcripts, which is exactly what Meeting Notes turns into decisions/owners/action items), but `meeting-notes` carries `catalogReady: false` **and** only declares `vendors: ["claude", "codex"]` — it fails both the publication gate and the "las 4 IAs" cross-provider rule (`content/skills/RULES.md`). Deferred to the Skill Loop: publish `meeting-notes` for all three vendors first.
- **shopify / klaviyo (referral-program)** — `referral-program` is a strong ecommerce-adjacent skill, but it also carries `catalogReady: false`. Same blocker as above; not this loop's to fix.
- **asana (productivity, tasks/projects)** — connector is `available` (OAuth, business-first), but no skill in `content/skills/{en,es}` teaches a specific Asana workflow the way `zapier-automation-blueprint` does for Zapier. Forcing a generic skill onto it would be the same overclaim the 2026-07-31 run avoided for bare Zapier. Left as a Skill Loop candidate: an Asana-specific task-triage or status-digest skill would make this pairing real.
- **twitter / wordpress (marketing, content)** — both connectors are `available`, and `contenido-social` is close in spirit (organic social content), but its own body scopes to "Instagram, Facebook, LinkedIn, TikTok" — it doesn't claim X or WordPress-blog specifically, and pairing it here would be exactly the kind of unsupported-capability claim `RULES.md` warns against (see the 2026-08-02 Shopify/`carrito-abandonado` precedent). Left as candidates once a skill explicitly covers that surface.

Validation: `vitest run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` (17/17 pass) + `tsc --noEmit` (clean). Both new plugins reuse their connector's existing, committed logo (`/connectors/<slug>.svg`) — no new logo assets needed.


### 2026-08-02 — "plugins para empresarios: ventas, ecommerce, soporte al cliente, marketing, finanzas, operaciones, reportes ejecutivos" (automated)

**Shipped 5 Plugins**, each an already-published connector + an already-evaluated skill, picked so the pairing reflects what the connector's real tools can actually feed the skill (no invented capability):

- **shopify** (`ecommerce`) — Shopify connector + Win Back Dormant Customers. Chose `winback-dormidos` over `carrito-abandonado`: the Shopify connector's tools (`shopify_list_orders`, `shopify_search_customers`) expose fulfilled-order history (last purchase date, amount), which is exactly what win-back segmentation needs — it does **not** expose abandoned-checkout/cart-level events, so bundling the cart-recovery skill here would have been an unsupported claim. Covers ecommerce + ventas.
- **meta-ads** (`marketing`) — Meta Ads (read-only insights) connector + Meta Ads Creator. The connector flags what's underperforming; the skill hands you fresh creative to test — a real "see the problem → get the next move" loop.
- **google-business** (`marketing`) — Google Business connector + Ask for Reviews. One side gets new reviews in (asking happy customers), the other watches/replies to the ones that land — both halves of the same reputation loop.
- **hubspot** (`sales`) — HubSpot connector + Internal Comms. Mirrors the already-shipped Stripe + Internal Comms pattern ("who needs a nudge" → drafted, approved, sent) applied to CRM follow-ups instead of billing.
- ~~**xero** (`operations`) — Xero connector + Doc Co-Authoring.~~ **No se publicó así.** Para cuando este PR se mergeó (2026-08-09), `xero` ya estaba vivo pareado con Internal Comms (corrida del 2026-08-02 de abajo), que es el cobro de facturas vencidas. Se conservó el publicado: cambiarlo habría alterado un plugin en producción. Es el costo de que dos corridas del loop trabajen sobre el mismo slug sin verse.

**Deferred / SKIP, documented for the other Loops:**

- **Intercom (soporte al cliente)** — the connector (`content/connectors/en/intercom.md`) is published and support-first, but no publishable skill pairs with it: the obvious candidate, `email-drafter`, is `status: soon` + `hidden: true` and fails the Skill Loop's delivery gate, and it's written for internal/client email tone, not inbox-triage. Shipping Intercom as a connector-only Plugin was considered (the rule allows it) but rejected this run for low marginal value over just browsing the Connector — no skill piece to make it a real "product pack" yet. Deferred to the Skill Loop: publish a support-reply drafting skill (or un-hide/re-mold `email-drafter`), then pair it with Intercom here.
- **Shopify-adjacent ecommerce skills** (`rfm-segmentacion`, `ltv-cohortes`, `carrito-abandonado`, `promos-cupones`) — all real, evaluated, available skills that would strengthen a Shopify bundle, but stacking them all into one Plugin file would blur "one product" into a role bundle. That's what a **Kit** is for (`content/kits/RULES.md`): a future "Ecommerce Growth Kit" referencing the `shopify` Plugin plus these skills is the right home for them, not a bigger `shopify.md`. Left as a candidate for the Kit Loop.

Validation: `vitest run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` (17/17 pass) + `tsc --noEmit` (clean). All 5 new plugins reuse their connector's existing, committed logo (`/connectors/<slug>.svg`) — no new logo assets needed.


### 2026-08-02 — focus: tax plugins for small business owners

Focus input: "TaxBandits, QuickBooks, Odoo, Xero, 1099, W-9, W-2, payroll tax filing, bookkeeping reports."

- **Shipped:** `xero` Plugin (`content/plugins/{en,es}/xero.md`) — bundles the existing `xero` connector (invoices, aged receivables, payments, P&L/balance sheet, already `status: available`) with the existing `internal-comms` skill (drafts the payment-reminder follow-up), mirroring the already-shipped `stripe` Plugin's collections pattern. Xero is the only piece in this focus area with both a publishable connector and a skill that genuinely reinforces it.
- **Skipped/deferred (no connector to bundle — Connector Loop tasks, not this loop's):**
  - **QuickBooks** — already SKIP in `content/connectors/SOURCES.md` (2026-07-23): only a community `quickbooks-mcp` package exists, Intuit does not publish an official npm server. Reconfirmed still SKIP on 2026-08-02.
  - **Odoo** — new SKIP, documented in `content/connectors/SOURCES.md`: `odoo-mcp` on npm is community-maintained (not the Odoo org), fails the official-publisher gate. `@odoo/mcp` does not exist.
  - **TaxBandits** — new SKIP, documented in `content/connectors/SOURCES.md`: no npm package exists at all (`taxbandits-mcp` / `@taxbandits/mcp` both 404). No official or community MCP server to evaluate.
  - **1099 / W-9 / W-2 e-filing, payroll tax filing** — these are the actual jobs TaxBandits/QuickBooks would cover; with neither connector available, no Plugin can honestly claim this capability. The shipped `xero` Plugin's body explicitly discloses this gap rather than overclaiming.
- **Not pursued:** pairing Xero with a document skill (e.g. `xlsx`) for "bookkeeping reports" was considered, but `xlsx` is a generic spreadsheet skill with no Xero- or bookkeeping-specific behavior to demonstrate — internal-comms + Xero's own follow-up use case was the stronger, more honest bundle.


### 2026-07-31 — focus "higgsfield, zapier, notebooklm, ideogram"

- **Shipped (2):**
  - `higgsfield` — bundles the `higgsfield` connector (image/15s video generation, remote/OAuth) with the `meta-ads-creator` skill. The skill's mobile/home-video ad angle needed an actual UGC-style video generator; Higgsfield is the natural pairing.
  - `ideogram` — bundles the `ideogram` connector (image generation/remix, remote/OAuth) with the `meta-ads-creator` skill. The skill writes five ad concepts with an image direction per concept; Ideogram renders the actual visual instead of leaving the owner to prompt an image tool by hand.
- **Skipped/deferred (2):**
  - `zapier` — the connector exists and is `available`, but it is a many-to-many automation hub (9,000+ apps), not a single product with one usage pattern. No skill in `content/skills/{en,es}` teaches a specific Zapier workflow, and forcing a generic skill (e.g. Internal Comms) onto it would misrepresent a broad automation hub as a one-product Plugin. Deferred: a future Skill Loop candidate could target one concrete Zapier workflow (e.g. "capture a lead into a sheet + task"); until then this is not a Plugin.
  - `notebooklm` — no connector for NotebookLM exists in `content/connectors/{en,es}` or `content/connectors/SOURCES.md`. This is a Connector Loop task first (source the official NotebookLM MCP/API surface, if one exists) — the Plugin Loop does not source new connectors.
- Validation: `vitest run src/lib/plugins.integrity.test.ts src/lib/plugins.test.ts src/lib/logoAssets.test.ts` + `tsc --noEmit`.
- Landing/web PR opened (and an app PR only if needed) per `docs/integration-loop-two-pr-policy.md`; see `/admin/integraciones/loop-runs` for the recorded run.
