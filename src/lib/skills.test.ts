import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { getSkill, listSkillSlugs, listSkills } from "./skills";

// Molded skills that are live in the public catalog.
const MOLDED_PUBLIC_SKILLS = [
  { slug: "code-reviewer", source: "terminalsync" },
  { slug: "meta-ads-creator", source: "terminalsync" },
  { slug: "seo-auditor", source: "terminalsync" },
  { slug: "mcp-builder", source: "anthropic" },
  { slug: "doc-coauthoring", source: "anthropic" },
  { slug: "internal-comms", source: "anthropic" },
  { slug: "skill-creator", source: "anthropic" },
] as const;

// Molded content that is hidden from the catalog (dependency-bound) but must
// stay intact on disk for when the external tooling is guaranteed.
const MOLDED_HIDDEN_SKILLS = ["deep-research", "slack-summarizer"] as const;

// Native document skills: they ship WITH Claude (included: true), so Terminal
// Sync never installs them and they are Claude-only — no Codex/Gemini
// delivery path to claim, and no fixture to evaluate (see
// scripts/skills-eval/fixtures-coverage.test.mjs's NATIVE set). See
// content/skills/RULES.md's docx/pdf/pptx/xlsx backlog note.
const MOLDED_NATIVE_DOCUMENT_SKILLS = ["docx", "pdf", "pptx", "xlsx"] as const;

const readRawSkill = (lang: string, slug: string): string =>
  fs.readFileSync(
    path.join(process.cwd(), "content", "skills", lang, `${slug}.md`),
    "utf8",
  );

describe("skills content mold", () => {
  it("molded skills expose RULES.md-required frontmatter", async () => {
    const skills = await listSkills("es");

    for (const { slug, source } of MOLDED_PUBLIC_SKILLS) {
      const skill = skills.find((item) => item.slug === slug);
      expect(skill, `${slug} should be listed`).toBeDefined();
      expect(skill).toMatchObject({ marketplaceSource: source });

      // Claude y Codex son la base de toda skill moldeada. Gemini es
      // por-skill: solo lo declara la que aprobó sus evals ahí
      // (docs/skills-evals/<slug>.md). Ver RULES.md → "Cross-provider
      // coverage": la promesa exige entrega real Y evidencia, y la evidencia
      // es por skill, no global. Que una skill declare gemini sin su reporte
      // lo caza `skills.gemini-evidence.test.ts`.
      expect(skill?.compatibleWith, `${slug} base providers`).toEqual(
        expect.arrayContaining(["claude", "codex"]),
      );
      for (const v of skill?.compatibleWith ?? []) {
        expect(["claude", "codex", "gemini"], `${slug} declara ${v}`).toContain(v);
      }
    }
  });

  it("molded native document skills expose RULES.md-required frontmatter", async () => {
    const skills = await listSkills("es");

    for (const slug of MOLDED_NATIVE_DOCUMENT_SKILLS) {
      const skill = skills.find((item) => item.slug === slug);
      expect(skill, `${slug} should be listed`).toBeDefined();
      expect(skill).toMatchObject({
        marketplaceSource: "anthropic",
        included: true,
        license: "proprietary",
        // Claude-only: they ship natively with Claude, not Codex/Gemini — no
        // delivery path or eval on those providers to back a wider claim.
        compatibleWith: ["claude"],
      });
      expect(skill?.licenseUrl, `${slug} needs a licenseUrl`).toMatch(
        /^https:\/\/github\.com\/anthropics\/skills\//,
      );
      expect(skill?.description?.length, `${slug} needs a real description`).toBeGreaterThan(0);
    }
  });

  it("molded native document skills use localized RULES.md headings, no stray dev-block artifact", async () => {
    for (const lang of ["en", "es"] as const) {
      for (const slug of MOLDED_NATIVE_DOCUMENT_SKILLS) {
        const doc = await getSkill(lang, slug);
        expect(doc, `${lang}/${slug} should render`).not.toBeNull();
        if (lang === "es") {
          expect(doc?.bodyHtml).toContain("Cuándo usarlo");
          expect(doc?.bodyHtml).toContain("Qué hace");
          expect(doc?.bodyHtml).toContain("Cómo usarlo");
          expect(doc?.bodyHtml).toContain("Ideal para");
        } else {
          expect(doc?.bodyHtml).toContain("When to use");
          expect(doc?.bodyHtml).toContain("What it does");
          expect(doc?.bodyHtml).toContain("How to use");
          expect(doc?.bodyHtml).toContain("Best for");
        }
        expect(
          readRawSkill(lang, slug),
          `${lang}/${slug} should not carry the stray "--- dev ---" artifact`,
        ).not.toContain("--- dev ---");
      }
    }
  });

  it("keeps only the launch-ready skills in the public catalog", async () => {
    // 15 molded skills (7 general + 6 CRM/retention + 2 empresario skills,
    // published live with no catalogReady:false) + the 4 native document
    // skills (included: true) which ship with Claude Code and are surfaced
    // as "Included", not installable.
    const publicSlugs = [
      "code-reviewer",
      "doc-coauthoring",
      "internal-comms",
      "mcp-builder",
      "meta-ads-creator",
      "seo-auditor",
      "skill-creator",
      // CRM / retention skills — live in the public catalog (referenced by the
      // role kits; see the CRM skills publish).
      "carrito-abandonado",
      "cotizaciones",
      "contenido-social",
      "ltv-cohortes",
      "pedir-resenas",
      "promos-cupones",
      "rfm-segmentacion",
      "winback-dormidos",
      "docx",
      "pdf",
      "pptx",
      "xlsx",
      // Skills Loop 2026-07-31 (higgsfield/zapier/notebooklm/ideogram focus) —
      // beat baseline clearly (see docs/skills-evals/<slug>.md).
      "higgsfield-video-director",
      "ideogram-creative-director",
      "zapier-automation-blueprint",
      // Tax skills for entrepreneurs — finance category, eval evidence in
      // docs/skills-evals/<slug>.md (see the Skills Loop tax-entrepreneurs run).
      "tax-prep-checklist",
      "1099-w9-organizer",
      "quarterly-tax-estimate-prep",
      // Skills Loop 2026-10-12 — cash-flow skills for entrepreneurs, finance
      // category, GLM eval evidence in docs/skills-evals/<slug>.md.
      "cobros-vencidos",
      "fijacion-de-precios",
      // Skills Loop 2026-10-19 — brand skills promoted from catalogReady:false
      // (design/marketing, empresario-first) with GLM eval evidence in
      // docs/skills-evals/<slug>.md.
      "brand-guidelines",
      "brand-voice",
      // Skills Loop 2026-12-28 — copywriter / email-drafter reworked to the
      // gold mold (GLM-only vendors, honest limits, neutral ES) and promoted
      // from hidden with GLM eval evidence (docs/skills-evals/<slug>.md).
      "copywriter",
      "email-drafter",
    ] as const;
    const sorted = [...publicSlugs].sort();

    for (const lang of ["en", "es"] as const) {
      const skills = await listSkills(lang);
      // Set-based comparison — robust to display-name sort order.
      expect(skills.map((skill) => skill.slug).sort()).toEqual(sorted);
    }

    await expect(listSkillSlugs().then((s) => s.sort())).resolves.toEqual(sorted);
  });

  it("hides retired skills from public catalog and detail pages without deleting content", async () => {
    const hiddenSlugs = [
      // Product decision: borderline/generic assistants stay reversible.
      // copywriter / email-drafter graduated 2026-12-28: reworked and promoted
      // (see the public list above + docs/skills-evals/<slug>.md).
      "learn",
      // Product decision: external dependencies are not guaranteed yet.
      "deep-research",
      "slack-summarizer",
    ] as const;

    for (const lang of ["en", "es"] as const) {
      const skills = await listSkills(lang);

      for (const slug of hiddenSlugs) {
        expect(
          skills.find((skill) => skill.slug === slug),
          `${lang}/${slug} should be hidden from the public catalog`,
        ).toBeUndefined();

        await expect(getSkill(lang, slug)).resolves.toBeNull();

        expect(
          readRawSkill(lang, slug).length,
          `${lang}/${slug} content file must stay on disk (reversible)`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("parks pending skills as catalogReady:false — pending evaluation, distinct from hidden", async () => {
    const pendingSlugs = [
      // Skills Loop 2026-07-31 — deferred: only 2/5 cases clearly beat the
      // generic baseline (docs/skills-evals/notebooklm-source-architect.md).
      "notebooklm-source-architect",
    ] as const;

    for (const lang of ["en", "es"] as const) {
      const skills = await listSkills(lang);

      for (const slug of pendingSlugs) {
        expect(
          skills.find((skill) => skill.slug === slug),
          `${lang}/${slug} should not be publicly listed while pending evaluation`,
        ).toBeUndefined();

        await expect(getSkill(lang, slug)).resolves.toBeNull();

        const raw = readRawSkill(lang, slug);
        expect(
          raw,
          `${lang}/${slug} should carry the catalogReady:false marker`,
        ).toContain("catalogReady: false");
        expect(
          raw,
          `${lang}/${slug} is pending evaluation, NOT retired — no hidden flag`,
        ).not.toContain("hidden: true");
      }
    }
  });

  it("molded Spanish skill pages use localized RULES.md headings", async () => {
    for (const { slug } of MOLDED_PUBLIC_SKILLS) {
      const doc = await getSkill("es", slug);
      expect(doc?.bodyHtml, `${slug} should render`).toContain("Cuándo usarlo");
      expect(doc?.bodyHtml, `${slug} should render`).toContain("Cómo usarlo");
      expect(doc?.bodyHtml, `${slug} should render`).toContain("Ideal para");
    }

    // Hidden molded content keeps the localized mold on disk even though the
    // public detail page is suppressed.
    for (const slug of MOLDED_HIDDEN_SKILLS) {
      const raw = readRawSkill("es", slug);
      expect(raw, `${slug} raw content keeps the mold`).toContain("Cuándo usarlo");
      expect(raw, `${slug} raw content keeps the mold`).toContain("Qué hace");
    }
  });

  it("keeps dependency-bound skills out of the catalog until their external tools are guaranteed", async () => {
    const skills = await listSkills("es");

    // Dependency-bound skills are fully hidden (see the retired-skills test);
    // they must not resurface as "soon" placeholders.
    for (const slug of MOLDED_HIDDEN_SKILLS) {
      expect(skills.find((item) => item.slug === slug)).toBeUndefined();
    }

    for (const { slug } of MOLDED_PUBLIC_SKILLS) {
      expect(skills.find((item) => item.slug === slug)?.status).toBe(
        "available",
      );
    }
  });

  it("borderline claims are caveated in the molded assistant content", async () => {
    const metaAds = await getSkill("es", "meta-ads-creator");
    expect(metaAds?.bodyHtml).toContain("prometer resultados");
    expect(metaAds?.bodyHtml).toContain("ROAS");

    const seoAuditor = await getSkill("es", "seo-auditor");
    expect(seoAuditor?.bodyHtml).toContain("URL");
    expect(seoAuditor?.bodyHtml).toContain("garantías de ranking");

    const mcpBuilder = await getSkill("es", "mcp-builder");
    expect(mcpBuilder?.bodyHtml).toContain("production-ready");
    expect(mcpBuilder?.bodyHtml).toContain("tests pasando");
  });

  it("sensitive or dependency-bound skills declare their limits", async () => {
    const docCoauthoring = await getSkill("es", "doc-coauthoring");
    expect(docCoauthoring?.bodyHtml).toContain("contratos legalmente vinculantes");
    expect(docCoauthoring?.bodyHtml).toContain("abogado");

    const internalComms = await getSkill("es", "internal-comms");
    expect(internalComms?.bodyHtml).toContain("layoffs");
    expect(internalComms?.bodyHtml).toContain("HR/legal/compliance");

    const skillCreator = await getSkill("es", "skill-creator");
    // skill-creator is self-contained (the mold is inlined, not referenced by
    // a repo path the installed user won't have). Its declared boundary is
    // that it does not self-approve: human review decides publication.
    expect(skillCreator?.bodyHtml).toContain("revisión humana");
    expect(skillCreator?.bodyHtml).toContain("baseline");

    // Hidden dependency-bound skills: limits live in the raw content since
    // their public detail pages are suppressed.
    const deepResearch = readRawSkill("es", "deep-research");
    expect(deepResearch).toContain("search/fetch");
    expect(deepResearch).toContain("citas falsas");

    const slackSummarizer = readRawSkill("es", "slack-summarizer");
    expect(slackSummarizer).toContain("conector Slack");
    expect(slackSummarizer).toContain("inventar un resumen");
  });
});
