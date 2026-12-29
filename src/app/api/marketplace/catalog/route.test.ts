import { afterEach, describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GET, type CatalogResponse } from "./route";

/**
 * Integration-ish tests against the route handler. We invoke `GET` with
 * a fake Request and parse the JSON response — no Next dev server, no
 * HTTP layer.
 *
 * Supabase is not mocked: `listAllConnectors`, `listSkills`,
 * `listCliTools` and `loadBundles` either find their content on disk
 * (markdown) or short-circuit to empty arrays when the admin client
 * isn't configured (test env). That's exactly the behavior the
 * desktop relies on — a partial catalog rather than a hard failure.
 */
async function callCatalog(lang: string): Promise<{
  status: number;
  body: CatalogResponse;
}> {
  const req = new Request(
    `http://localhost/api/marketplace/catalog?lang=${lang}`,
  );
  const res = await GET(req);
  const body = (await res.json()) as CatalogResponse;
  return { status: res.status, body };
}

function publicAssetPathFromCatalogUrl(value: string): string | null {
  if (value.startsWith("https://terminalsync.ai/")) {
    return new URL(value).pathname;
  }
  if (value.startsWith("/")) return value;
  return null;
}

type CatalogPillar =
  "connectors" | "skills" | "cliTools" | "plugins" | "bundles";

type CatalogTextItem = {
  slug: string;
  name?: string | null;
  tagline?: string | null;
  description?: string | null;
  descriptionMd?: string | null;
};

const TEXT_PILLARS: readonly CatalogPillar[] = [
  "connectors",
  "skills",
  "cliTools",
  "plugins",
  "bundles",
] as const;

const SPANISH_IN_EN_MARKERS: readonly RegExp[] = [
  /[¿¡]/,
  /\bal alcance de\b/i,
  /\bsin abrir\b/i,
  /\bcon vo[sz]\b/i,
  /\b(tu|tus|un|una|los|las)\s+(campañas?|pagos?|posteos?|posts?|redes?|clientes?|docs?|documentos?|archivos?|negocio|equipo|postgres|mongo|memoria|mapas?|boards?|emails?|facturas?)\b/i,
  /\b(revisa|convierte|publica|planifica|investiga|redacta|organiza|vigila|maneja|cuida|conecta|consulta|crea|prepara|obtén|obtiene)\b/i,
];

function visibleCatalogItems(
  body: CatalogResponse,
  pillar: CatalogPillar,
): CatalogTextItem[] {
  return (body[pillar] as CatalogTextItem[] | undefined) ?? [];
}

function textForLanguageAudit(item: CatalogTextItem): string {
  return [item.name, item.tagline, item.description, item.descriptionMd]
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    )
    .join("\n");
}

function normalizeLocalizedText(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/`[^`]+`/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .toLowerCase();
}

function textNeedsLocalizedPair(value: string | null | undefined): boolean {
  const normalized = normalizeLocalizedText(value);
  if (!normalized) return false;
  // Avoid forcing brands/product names like "Stripe" to translate; this is
  // for customer-visible explanatory copy that opens in the desktop detail panel.
  return normalized.split(/\s+/).length >= 5 || normalized.length >= 45;
}

describe("GET /api/marketplace/catalog", () => {
  it("returns 200 with the four pillars present (lang=es)", async () => {
    const { status, body } = await callCatalog("es");
    expect(status).toBe(200);
    expect(Array.isArray(body.connectors), "connectors").toBe(true);
    expect(Array.isArray(body.skills), "skills").toBe(true);
    expect(Array.isArray(body.cliTools), "cliTools").toBe(true);
    expect(Array.isArray(body.bundles), "bundles").toBe(true);
  });

  it("returns 200 with the four pillars present (lang=en)", async () => {
    const { status, body } = await callCatalog("en");
    expect(status).toBe(200);
    expect(Array.isArray(body.connectors)).toBe(true);
    expect(Array.isArray(body.skills)).toBe(true);
    expect(Array.isArray(body.cliTools)).toBe(true);
    expect(Array.isArray(body.bundles)).toBe(true);
  });

  it("serves the single-source use cases in one language per request", async () => {
    const es = await callCatalog("es");
    const en = await callCatalog("en");
    for (const { body } of [es, en]) {
      expect(body.useCases.cases).toHaveLength(204);
      expect(body.useCases.categories).toHaveLength(14);
      const categoryIds = new Set(body.useCases.categories.map((c) => c.id));
      for (const c of body.useCases.cases) {
        expect(categoryIds.has(c.categoryId)).toBe(true);
        expect(c).not.toHaveProperty("es");
        expect(c).not.toHaveProperty("en");
        expect(c.title.length).toBeGreaterThan(0);
        expect(c.prompt.length).toBeGreaterThan(0);
        expect(c.expectedResult.length).toBeGreaterThan(0);
      }
    }
    const esFirst = es.body.useCases.cases[0];
    const enFirst = en.body.useCases.cases.find((c) => c.id === esFirst.id);
    expect(enFirst?.title).not.toBe(esFirst.title);
    expect(esFirst.level).toBe(enFirst?.level);
  });

  it("returns non-empty connectors/skills/cliTools (first-party content shipped)", async () => {
    // These three pillars read from `content/<pillar>/<lang>/*.md`,
    // which is committed in the repo. An empty array would mean the
    // catalog scan is broken or the markdown got accidentally deleted.
    // Bundles can legitimately be empty (Supabase not configured in
    // test env) — that's covered by the type/shape test above.
    const { body } = await callCatalog("es");
    expect(body.connectors.length).toBeGreaterThan(0);
    expect(body.skills.length).toBeGreaterThan(0);
    expect(body.cliTools.length).toBeGreaterThan(0);
  });

  it("serves localized integration copy for both landing and desktop catalog consumers", async () => {
    const en = (await callCatalog("en")).body;
    const es = (await callCatalog("es")).body;

    for (const pillar of TEXT_PILLARS) {
      const enItems = visibleCatalogItems(en, pillar);
      const esItems = visibleCatalogItems(es, pillar);
      const enSlugs = enItems.map((item) => item.slug).sort();
      const esSlugs = esItems.map((item) => item.slug).sort();
      expect(
        esSlugs,
        `${pillar}: ES and EN must expose the same public slugs`,
      ).toEqual(enSlugs);

      const esBySlug = new Map(esItems.map((item) => [item.slug, item]));
      for (const enItem of enItems) {
        const label = `${pillar}/${enItem.slug}`;
        const enText = textForLanguageAudit(enItem);
        const spanishHit = SPANISH_IN_EN_MARKERS.find((marker) =>
          marker.test(enText),
        );
        expect(
          spanishHit?.source ?? null,
          `${label} English catalog copy appears to contain Spanish; the app detail panel must not open Spanish text when lang=en`,
        ).toBeNull();

        const esItem = esBySlug.get(enItem.slug);
        expect(esItem, `${label} missing ES pair`).toBeDefined();
        if (!esItem) continue;

        for (const field of [
          "tagline",
          "description",
          "descriptionMd",
        ] as const) {
          const enValue = enItem[field];
          const esValue = esItem[field];
          if (
            !textNeedsLocalizedPair(enValue) ||
            !textNeedsLocalizedPair(esValue)
          )
            continue;
          expect(
            normalizeLocalizedText(esValue),
            `${label}.${field} is identical in EN/ES; do not fallback or copy-paste opened descriptions between languages`,
          ).not.toBe(normalizeLocalizedText(enValue));
        }
      }
    }
  });

  it("serves plugins with the derived requiresEnvSecrets contract", async () => {
    const { body } = await callCatalog("es");
    expect(Array.isArray(body.plugins), "plugins").toBe(true);

    const seo = body.plugins.find((p) => p.slug === "seo-audit");
    expect(seo, "seo-audit plugin should be served").toBeDefined();
    // The contract Carril B reads: a boolean derived from the plugin's
    // connector, so the Capability Check can decide auto-install vs. ask
    // the owner to connect. SEO Audit bundles Firecrawl (needs a key).
    expect(typeof seo?.requiresEnvSecrets).toBe("boolean");
    expect(seo?.requiresEnvSecrets).toBe(true);
    expect(seo?.connectorSlug).toBe("firecrawl");
  });

  it("returns the file-based Marketing kit in ES and EN", async () => {
    for (const lang of ["es", "en"] as const) {
      const { body } = await callCatalog(lang);
      const kit = body.bundles.find((b) => b.slug === "marketing-campaign-seo");
      expect(kit, `${lang} marketing kit should be in bundles[]`).toBeDefined();
      expect(kit!.id).toBe("kit:marketing-campaign-seo");
      expect(kit!.priceCents).toBe(0);
      expect(kit!.isExclusiveTS).toBe(true);
      expect(kit!.href).toBe(`/${lang}/stacks/marketing-campaign-seo`);
    }
  });

  it("resolves the Marketing kit's three catalog items", async () => {
    const { body } = await callCatalog("es");
    const kit = body.bundles.find((b) => b.slug === "marketing-campaign-seo");
    expect(kit, "marketing kit should be in bundles[]").toBeDefined();
    expect(kit!.items.map((item) => `${item.kind}:${item.slug}`)).toEqual([
      "skill:meta-ads-creator",
      "skill:seo-auditor",
      "connector:brave-search",
    ]);
    for (const item of kit!.items) {
      expect(item.name, `${item.slug} name`).not.toBe("");
      expect(item.tagline, `${item.slug} tagline`).not.toBe("");
    }
  });

  it("exposes an absolute existing TS kit logo through heroImageUrl", async () => {
    const { body } = await callCatalog("es");
    const kit = body.bundles.find((b) => b.slug === "marketing-campaign-seo");
    expect(kit, "marketing kit should be in bundles[]").toBeDefined();
    expect(kit!.heroImageUrl).toMatch(
      /^https:\/\/terminalsync\.ai\/logos\/ts-kit\.svg\?v=/,
    );
    const pathname = publicAssetPathFromCatalogUrl(kit!.heroImageUrl!);
    expect(pathname).toBe("/logos/ts-kit.svg");
    expect(existsSync(join(process.cwd(), "public", pathname!))).toBe(true);
  });

  it("supervises integration UX: every public kit has TS logo, explanation, href and items", async () => {
    for (const lang of ["es", "en"] as const) {
      const { body } = await callCatalog(lang);
      expect(body.bundles.length, `${lang} should expose kits`).toBeGreaterThan(
        0,
      );

      for (const kit of body.bundles) {
        expect(kit.heroImageUrl, `${lang}/${kit.slug} heroImageUrl`).toMatch(
          /^https:\/\/terminalsync\.ai\/logos\/ts-kit\.svg\?v=/,
        );
        const logoPath = publicAssetPathFromCatalogUrl(kit.heroImageUrl!);
        expect(logoPath, `${lang}/${kit.slug} logo path`).toBe(
          "/logos/ts-kit.svg",
        );
        expect(existsSync(join(process.cwd(), "public", logoPath!))).toBe(true);

        expect(
          typeof kit.descriptionMd,
          `${lang}/${kit.slug} descriptionMd`,
        ).toBe("string");
        expect(
          kit.descriptionMd!.trim().length,
          `${lang}/${kit.slug} needs a real explanation for the app detail panel`,
        ).toBeGreaterThan(80);

        expect(kit.href, `${lang}/${kit.slug} href`).toBe(
          `/${lang}/stacks/${kit.slug}`,
        );
        expect(kit.items.length, `${lang}/${kit.slug} items`).toBeGreaterThan(
          0,
        );
        for (const item of kit.items) {
          expect(
            item.name,
            `${lang}/${kit.slug}/${item.slug} item name`,
          ).not.toBe("");
          expect(
            item.tagline,
            `${lang}/${kit.slug}/${item.slug} item tagline`,
          ).not.toBe("");
        }
      }
    }
  });

  it("does not return duplicate bundle or kit slugs", async () => {
    const { body } = await callCatalog("es");
    const slugs = body.bundles.map((bundle) => bundle.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("filters hidden items out of connectors and skills", async () => {
    const { body } = await callCatalog("es");
    // No leaked `hidden: true` should ever reach the public response —
    // the lib filters them, and the route filters defensively a second
    // time. If a `hidden:true` connector shows up here, one of the two
    // filters regressed.
    expect(body.connectors.every((c) => !c.hidden)).toBe(true);
    expect(body.skills.every((s) => !s.hidden)).toBe(true);
  });

  it("returns exactly the launch-ready skills in the public catalog response", async () => {
    // 15 molded skills (7 general + 6 CRM/retention + 2 empresario skills,
    // published live with no catalogReady:false) + the 4 native document
    // skills (included: true).
    const publicSlugs = [
      "code-reviewer",
      "doc-coauthoring",
      "internal-comms",
      "mcp-builder",
      "meta-ads-creator",
      "seo-auditor",
      "skill-creator",
      // CRM / retention skills — live in the public catalog.
      "carrito-abandonado",
      "ltv-cohortes",
      "pedir-resenas",
      "promos-cupones",
      "rfm-segmentacion",
      "winback-dormidos",
      // Empresario skills loop (quotes + organic social content).
      "cotizaciones",
      "contenido-social",
      "docx",
      "pdf",
      "pptx",
      "xlsx",
      // Skills Loop 2026-07-31 (higgsfield/zapier/notebooklm/ideogram focus) —
      // beat baseline clearly (see docs/skills-evals/<slug>.md).
      "higgsfield-video-director",
      "ideogram-creative-director",
      "zapier-automation-blueprint",
      // Tax skills for entrepreneurs — finance category.
      "tax-prep-checklist",
      "1099-w9-organizer",
      "quarterly-tax-estimate-prep",
      "cobros-vencidos",
      "fijacion-de-precios",
      // Skills Loop 2026-10-19 — brand skills promoted from catalogReady:false
      // with GLM eval evidence (docs/skills-evals/<slug>.md).
      "brand-guidelines",
      "brand-voice",
      // Skills Loop 2026-12-28 — copywriter / email-drafter promoted from
      // hidden with GLM eval evidence (docs/skills-evals/<slug>.md).
      "copywriter",
      "email-drafter",
    ] as const;
    const sorted = [...publicSlugs].sort();

    for (const lang of ["en", "es"] as const) {
      const { body } = await callCatalog(lang);

      expect(body.skills).toHaveLength(publicSlugs.length);
      // Set-based — robust to display-name sort order.
      expect(body.skills.map((skill) => skill.slug).sort()).toEqual(sorted);
    }
  });

  it("hides retired skills from the public catalog response", async () => {
    const hiddenSlugs = [
      // Retired (hidden: true). copywriter / email-drafter graduated
      // 2026-12-28 — they are in the public list above now.
      "learn",
      "deep-research",
      "slack-summarizer",
      // Pending evaluation (catalogReady: false) — Skills Loop 2026-07-31
      // deferred (2/5 cases beat baseline).
      // brand-voice / brand-guidelines graduated 2026-10-19: they are in the
      // public list above now.
    ] as const;

    for (const lang of ["en", "es"] as const) {
      const { body } = await callCatalog(lang);

      for (const slug of hiddenSlugs) {
        expect(
          body.skills.find((skill) => skill.slug === slug),
          `${lang}/${slug} should not be in the public catalog response`,
        ).toBeUndefined();
      }
    }
  });

  it("requiresEnvSecrets is a boolean on every connector item", async () => {
    const { body } = await callCatalog("es");
    for (const item of body.connectors) {
      expect(
        typeof item.requiresEnvSecrets,
        `${item.slug} has non-boolean requiresEnvSecrets`,
      ).toBe("boolean");
    }
  });

  it("exposes the connector AI-installability contract without inventing defaults", async () => {
    const { body } = await callCatalog("en");
    const firecrawl = body.connectors.find((c) => c.slug === "firecrawl");
    const monday = body.connectors.find((c) => c.slug === "monday");
    const gmail = body.connectors.find((c) => c.slug === "gmail");
    const memory = body.connectors.find((c) => c.slug === "memory");

    expect(firecrawl).toMatchObject({
      installableForAi: true,
      installableForAiReason: "ok",
      aiToolsCount: 27,
      aiReadOnlyTools: 16,
    });
    expect(firecrawl).not.toHaveProperty("verifiedWithoutKey");
    expect(firecrawl).not.toHaveProperty("firstParty");
    expect(monday).toMatchObject({
      installableForAi: true,
      installableForAiReason: "unverified-needs-key",
      verifiedWithoutKey: false,
    });
    expect(gmail).toMatchObject({
      installableForAi: false,
      installableForAiReason: "needs-oauth",
    });
    expect(memory).toMatchObject({ firstParty: true });
    expect(memory).not.toHaveProperty("installableForAi");
  });

  it("keeps installableForAi boolean or absent for every connector", async () => {
    const { body } = await callCatalog("es");
    for (const item of body.connectors) {
      expect(
        item.installableForAi === undefined ||
          typeof item.installableForAi === "boolean",
        `${item.slug} has a non-boolean installableForAi`,
      ).toBe(true);
    }
  });

  it("derives installability for plugins and kits from their connectors", async () => {
    const { body } = await callCatalog("en");
    const seo = body.plugins.find((p) => p.slug === "seo-audit");
    expect(seo).toMatchObject({ installableForAi: true });

    const gmailPlugin = body.plugins.find((p) => p.slug === "gmail");
    expect(gmailPlugin).toMatchObject({
      installableForAi: false,
      installableForAiReason: "contains-uninstallable",
    });

    // Ideogram and Higgsfield are remote (mcp-remote) connectors: the app logs
    // the person in once on install, so the kit is installable.
    const creativeKit = body.bundles.find(
      (b) => b.slug === "social-ad-creative-studio",
    );
    expect(creativeKit).toMatchObject({ installableForAi: true });
  });

  it("normalizes connector logos to absolute terminalsync.ai URLs backed by committed assets", async () => {
    // Desktop Lab renders the catalog inside a local WebView. A root-relative
    // `/connectors/<slug>.svg` would resolve against the app origin and 404,
    // so file-based connector logos must leave the API as absolute web URLs.
    const { body } = await callCatalog("es");
    const missing: string[] = [];

    for (const item of body.connectors) {
      expect(
        item.logo.startsWith("https://terminalsync.ai/connectors/"),
        `${item.slug} logo should be an absolute terminalsync.ai connector asset`,
      ).toBe(true);
      const pathname = publicAssetPathFromCatalogUrl(item.logo);
      if (!pathname || !existsSync(join(process.cwd(), "public", pathname))) {
        missing.push(`${item.slug}: ${item.logo}`);
      }
    }

    expect(missing).toEqual([]);
  });

  it("requiresEnvSecrets is `false` on every skill (skills don't have secrets)", async () => {
    const { body } = await callCatalog("es");
    for (const item of body.skills) {
      expect(
        item.requiresEnvSecrets,
        `${item.slug} unexpectedly reports requiresEnvSecrets=true`,
      ).toBe(false);
    }
  });

  it("exposes description (markdown body) and tokenHelpUrl on the catalog connector entries", async () => {
    // 2026-06-24: the desktop Lab's detail panel was rendering a near-
    // empty card because the catalog only exposed `tagline` (a 1-liner).
    // Two new fields fix that:
    //   - `description`: the markdown body's "simple" half (before
    //     `--- dev ---`), so the panel can render a rich explanation.
    //   - `tokenHelpUrl`: direct link to "where you generate the token"
    //     so users with `requiresEnvSecrets:true` can find it.
    //
    // Sentry is the molde-de-oro for this contract — pinned here so a
    // regression that drops either field surfaces immediately.
    const { body } = await callCatalog("es");
    const sentry = body.connectors.find((c) => c.slug === "sentry");
    expect(sentry, "sentry should be in the catalog").toBeDefined();
    expect(typeof sentry!.description).toBe("string");
    expect(sentry!.description!.length).toBeGreaterThan(40);
    expect(sentry!.tokenHelpUrl).toBe(
      "https://sentry.io/settings/account/api/auth-tokens/",
    );
  });

  it("requiresEnvSecrets matches !!authCommand on CLI tools", async () => {
    const { body } = await callCatalog("es");
    for (const item of body.cliTools) {
      expect(
        item.requiresEnvSecrets,
        `${item.slug} authCommand=${item.authCommand} requiresEnvSecrets=${item.requiresEnvSecrets}`,
      ).toBe(Boolean(item.authCommand));
    }
  });

  it("bundles expose an href pointing at /<lang>/stacks/<slug>", async () => {
    // Bundles need an `href` so the desktop's Explorar UI can render the
    // "Ver detalles" CTA without inventing the URL structure. The route
    // is `/[lang]/stacks/[slug]` — `/stacks/` not `/bundles/` because
    // "Stack Pack" is the consumer-facing brand. See terminalsync-web#73.
    //
    // In test env Supabase isn't configured so `bundles` is typically
    // []. When there ARE bundles (only with a Supabase env wired in),
    // they must include `href`. The for-loop is a no-op in CI; the
    // type assertion below pins the contract so the field can't be
    // removed without breaking compilation.
    const { body } = await callCatalog("es");
    for (const b of body.bundles) {
      expect(typeof b.href, `${b.slug} href`).toBe("string");
      expect(b.href).toBe(`/es/stacks/${b.slug}`);
    }
    const sample: Partial<CatalogResponse["bundles"][number]> = { href: "/x" };
    expect(sample.href).toBe("/x");
  });

  it("hydrates DB-only connector items in a bundle with install fields (terminalsync-web#72/#74)", async () => {
    // End-to-end coverage of the catalog-side fix: a bundle whose
    // items reference DB-only connectors used to get back items with
    // `hasManifest:false` and no install fields, breaking Phase 2
    // install in the desktop. The route now batches a query to
    // `connector_versions` and hydrates the resolved items.
    //
    // We mock the Supabase admin client so the route exercises the
    // full integration path (bundles → bundle_listings → connector
    // batch manifest → resolver) without a real database.
    const SUPABASE_MOCK = await import("@/lib/supabaseAdmin");
    const sbStub = makeSupabaseStubForBundleHydration();
    const spy = vi
      .spyOn(SUPABASE_MOCK, "getSupabaseAdmin")
      .mockReturnValue(sbStub);
    try {
      const { body } = await callCatalog("es");
      // Find the bundle the mock returned.
      const stack = body.bundles.find((b) => b.slug === "sales-stack");
      expect(stack, "bundle should be returned").toBeDefined();
      expect(stack!.items.length).toBeGreaterThan(0);

      // The DB-only item that got hydrated from connector_versions.
      const hydrated = stack!.items.find((i) => i.slug === "salesforcecli-mcp");
      expect(hydrated, "DB-only item should be in the bundle").toBeDefined();
      expect(hydrated!.hasManifest).toBe(true);
      expect(hydrated!.installMethod).toBe("npm");
      expect(hydrated!.installSpec).toBe("@salesforce/mcp-server-salesforce");
      // Manifest contains `${SECRET:SALESFORCE_TOKEN}` → flag must flip.
      expect(hydrated!.requiresEnvSecrets).toBe(true);
      expect(hydrated!.installEnv).toEqual({
        SALESFORCE_TOKEN: "SALESFORCE_TOKEN",
      });
    } finally {
      spy.mockRestore();
    }
  });

  it("fails loudly when a Supabase bundle duplicates a file-based kit slug", async () => {
    const SUPABASE_MOCK = await import("@/lib/supabaseAdmin");
    const spy = vi
      .spyOn(SUPABASE_MOCK, "getSupabaseAdmin")
      .mockReturnValue(makeSupabaseStubForDuplicateBundleSlug());
    try {
      await expect(callCatalog("es")).rejects.toThrow(
        /Duplicate bundle\/kit slugs.*marketing-campaign-seo/,
      );
    } finally {
      spy.mockRestore();
    }
  });

  it("declares a 10-minute revalidate window for Vercel's edge cache", async () => {
    // Asserts the route segment config — NOT the local response header.
    //
    // History: an earlier version of this test checked
    // `res.headers.get("Cache-Control")` against the literal string
    // we set on `NextResponse.json({ headers: { ... } })`. That test
    // passed locally and gave us false confidence — in production the
    // edge stripped everything except `public`, so the catalog was
    // effectively uncached, but the test never noticed because the
    // edge layer doesn't run in the unit suite.
    //
    // What governs production caching is the `revalidate` route
    // segment export, which Vercel reads to emit s-maxage at the
    // edge. That's what this test pins. If anyone bumps it or
    // removes it, the assertion fires.
    const mod = await import("./route");
    expect((mod as { revalidate?: number }).revalidate).toBe(600);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Build a minimal Supabase admin stub that the route's bundle path can
 * traverse:
 *
 *   1. `from("bundles").select(...).eq("status", "active").order(...)`
 *       → one fake bundle row.
 *   2. `from("bundle_listings").select(...).in("bundle_id", [bid])`
 *       → one connector item (DB-only slug).
 *   3. `from("connector_listings").select("slug, connector_versions(...)").in("slug", [...]).eq("status", "approved")`
 *       → manifest pre-fetch (new code path).
 *   4. `from("connector_listings").select("slug, name, tagline, logo_url, ...").eq("slug", X).eq("status", "approved").maybeSingle()`
 *       → resolveConnector's row lookup (existing).
 *
 * The stub distinguishes calls by the table name and (for
 * `connector_listings`) by which terminator gets invoked. PostgREST
 * builders are chainable — we model only the methods our code uses.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

function makeSupabaseStubForBundleHydration(): SupabaseClient {
  const BUNDLE_ID = "bundle-uuid-1";
  const SALESFORCE_MANIFEST = {
    mcpServers: {
      salesforce: {
        command: "npx",
        args: ["-y", "@salesforce/mcp-server-salesforce"],
        env: { SALESFORCE_TOKEN: "${SECRET:SALESFORCE_TOKEN}" },
      },
    },
  };

  return {
    from(table: string) {
      // Per-table dispatch. Each builder records calls so the terminator
      // can decide what to return based on the chain it received.
      const state: {
        filters: Array<[string, unknown]>;
        inFilter: { col: string; values: readonly unknown[] } | null;
      } = { filters: [], inFilter: null };

      // The Supabase admin client is also consumed by `listMarketplaceConnectors`
      // and other code paths during the same `GET` call. We only need to
      // hand back bespoke responses for the 4 bundle-related queries; any
      // other chain (any unknown table, any `.is()` / `.not()` / `.limit()`
      // call) gets the safe default of an empty array. Chainable methods
      // therefore have to be permissive — return the same builder for
      // anything the call site might throw at us.
      const builder: Record<string, unknown> = {
        select(_cols: string) {
          return builder;
        },
        eq(col: string, val: unknown) {
          state.filters.push([col, val]);
          return builder;
        },
        in(col: string, values: readonly unknown[]) {
          state.inFilter = { col, values };
          return builder;
        },
        is(_col: string, _val: unknown) {
          return builder;
        },
        not(_col: string, _op: string, _val: unknown) {
          return builder;
        },
        gte(_col: string, _val: unknown) {
          return builder;
        },
        lte(_col: string, _val: unknown) {
          return builder;
        },
        limit(_n: number) {
          return builder;
        },
        range(_a: number, _b: number) {
          return builder;
        },
        order(_col: string, _opts: unknown) {
          return builder;
        },
        then(resolve: (v: { data: unknown; error: null }) => unknown) {
          // Terminator for awaited builders (no `.maybeSingle()` called).
          // Returns the table-appropriate dataset.
          if (table === "bundles") {
            return resolve({
              data: [
                {
                  id: BUNDLE_ID,
                  slug: "sales-stack",
                  name: "Sales Stack",
                  tagline: "CRM + email + agenda",
                  hero_image_url: null,
                  price_cents: 1900,
                  currency: "usd",
                  purchase_count: 0,
                  sort_order: 0,
                  description_md: null,
                  is_exclusive_ts: false,
                },
              ],
              error: null,
            });
          }
          if (table === "bundle_listings") {
            return resolve({
              data: [
                {
                  bundle_id: BUNDLE_ID,
                  kind: "connector",
                  item_slug: "salesforcecli-mcp",
                  sort_order: 0,
                },
              ],
              error: null,
            });
          }
          if (table === "connector_listings") {
            // The batched manifest pre-fetch — uses `.in("slug", [...])`.
            return resolve({
              data: [
                {
                  slug: "salesforcecli-mcp",
                  connector_versions: [
                    {
                      manifest_json: SALESFORCE_MANIFEST,
                      created_at: "2026-06-21T00:00:00Z",
                    },
                  ],
                },
              ],
              error: null,
            });
          }
          return resolve({ data: [], error: null });
        },
        async maybeSingle() {
          // Terminator for the resolveConnector single-row lookup.
          if (table === "connector_listings") {
            return {
              data: {
                slug: "salesforcecli-mcp",
                name: "Salesforce MCP",
                tagline: "CRM in the agent",
                logo_url: null,
                cta_url: null,
                repo_url: "https://github.com/salesforcecli/mcp",
                source_url: null,
              },
              error: null,
            };
          }
          return { data: null, error: null };
        },
      };
      return builder;
    },
  } as unknown as SupabaseClient;
}

function makeSupabaseStubForDuplicateBundleSlug(): SupabaseClient {
  const BUNDLE_ID = "bundle-duplicate-uuid";

  return {
    from(table: string) {
      const builder: Record<string, unknown> = {
        select(_cols: string) {
          return builder;
        },
        eq(_col: string, _val: unknown) {
          return builder;
        },
        in(_col: string, _values: readonly unknown[]) {
          return builder;
        },
        is(_col: string, _val: unknown) {
          return builder;
        },
        not(_col: string, _op: string, _val: unknown) {
          return builder;
        },
        gte(_col: string, _val: unknown) {
          return builder;
        },
        lte(_col: string, _val: unknown) {
          return builder;
        },
        limit(_n: number) {
          return builder;
        },
        range(_a: number, _b: number) {
          return builder;
        },
        order(_col: string, _opts: unknown) {
          return builder;
        },
        then(resolve: (v: { data: unknown; error: null }) => unknown) {
          if (table === "bundles") {
            return resolve({
              data: [
                {
                  id: BUNDLE_ID,
                  slug: "marketing-campaign-seo",
                  name: "Duplicate Marketing Kit",
                  tagline: "Should fail before returning the catalog",
                  hero_image_url: null,
                  price_cents: 1900,
                  currency: "usd",
                  purchase_count: 0,
                  sort_order: 10,
                  description_md: null,
                  is_exclusive_ts: false,
                },
              ],
              error: null,
            });
          }
          if (table === "bundle_listings" || table === "connector_listings") {
            return resolve({ data: [], error: null });
          }
          return resolve({ data: [], error: null });
        },
        async maybeSingle() {
          return { data: null, error: null };
        },
      };
      return builder;
    },
  } as unknown as SupabaseClient;
}

describe("catalog connectors expose markets", () => {
  it("every first-party connector carries a non-empty markets array (en and es)", async () => {
    for (const lang of ["en", "es"]) {
      const { body } = await callCatalog(lang);
      const missing = body.connectors.filter((c) => !c.markets?.length).map((c) => c.slug);
      expect(missing, `connectors without markets (${lang})`).toEqual([]);
    }
  });
});
