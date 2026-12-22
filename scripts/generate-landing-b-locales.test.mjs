import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { renderLandingLocale, sanitizeConnectorCatalog } from "./generate-landing-b-locales.mjs";

const sourceHtml = readFileSync(new URL("../public/landing-b/index.html", import.meta.url), "utf8");
const i18nSource = readFileSync(new URL("../public/landing-b/i18n.js", import.meta.url), "utf8");
const demoHtml = readFileSync(new URL("../public/landing-b/demos/demo-module.html", import.meta.url), "utf8");

function documentFor(locale) {
  return new JSDOM(renderLandingLocale(sourceHtml, i18nSource, locale)).window.document;
}

function runtimeLocale(locale, savedLocale) {
  const dom = new JSDOM(sourceHtml, {
    url: `https://terminalsync.ai/${locale}`,
    runScripts: "outside-only",
  });
  dom.window.HTMLMediaElement.prototype.load = function () {};
  dom.window.localStorage.setItem("ts_lang", savedLocale);
  dom.window.eval(i18nSource);
  dom.window.document.dispatchEvent(new dom.window.Event("DOMContentLoaded", { bubbles: true }));
  const result = {
    lang: dom.window.document.documentElement.lang,
    savedLocale: dom.window.localStorage.getItem("ts_lang"),
    heroLead: dom.window.document.querySelector("#heroHeadlineLead")?.textContent,
    heroSubtitle: dom.window.document.querySelector("#heroSubtitle")?.textContent,
  };
  dom.window.close();
  return result;
}

describe("localized static Landing B artifacts", () => {
  it("pre-renders /en content, document language and SEO metadata in English", () => {
    const document = documentFor("en");
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("TS — your AI business suite");
    expect(document.querySelector('meta[name="description"]')?.content).toContain("An AI business suite with 800+ connectors");
    expect(document.querySelector("#heroHeadlineLead")?.textContent).toBe("Your AI business suite");
    expect(document.querySelector("#heroHeadlineAccent")?.textContent).toBe("in one place.");
    expect(document.querySelector("#heroSubtitle")?.textContent).toContain("with built-in AI under your approval.");
    expect(document.querySelector(".hero-copy .eyebrow")?.textContent).toBe("TS for Business · macOS");
    expect(document.querySelector(".hero-plat")?.textContent).toContain("Nothing is published, sent, or spent without your OK");
    expect(document.querySelector("#capacidades .eyebrow")?.textContent).toBe("More demos");
    expect(document.querySelector("#capacidades h2")?.textContent).toBe("You don't need to know AI. TS makes it easy.");
    expect(document.querySelector("#capacidades .sub")?.textContent).toContain("Ask for what you need in plain language");
    expect(document.querySelector(".final h2")?.textContent).toBe("You don't need to know AI to get started.");
    expect(document.querySelector(".final .wrap > p")?.textContent).toBe("Download TS, open your first space, and ask in plain words.");
    expect(document.querySelector('meta[property="og:site_name"]')?.content).toBe("TS");
    expect(document.body.textContent).not.toMatch(/TerminalSync|Terminal Sync/);
    expect(document.querySelector("#windows h2")?.textContent).toBe("Windows is in active development.");
    expect(document.querySelector("#prospeccion h2")?.textContent).toBe("Find your next customer before your competition does.");
    expect(document.querySelector("#contabilidad h2")?.textContent).toBe("Professional accounting, for your business or for all your clients.");
    expect(document.querySelector("#team")).toBeNull();
    expect(document.querySelector("#plan-team")?.textContent).toContain("Payment is by card through Stripe");
    expect(document.querySelector("#plan-team .for")?.textContent).toContain("Try it free for 7 days, no card.");
    expect(document.querySelector(".final .plat")?.textContent).toContain("Windows is in active development");
    expect(document.body.textContent).not.toMatch(/Activepieces|\bTreg\b|\bEgo(?: Lite)?\b/i);
    expect(document.querySelector('link[rel="canonical"]')?.href).toBe("https://terminalsync.ai/en");
    expect(document.querySelector('link[rel="alternate"][hreflang="en"]')?.href).toBe("https://terminalsync.ai/en");
    expect(document.querySelector('link[rel="alternate"][hreflang="es"]')?.href).toBe("https://terminalsync.ai/es");
    expect(document.querySelector('link[rel="alternate"][hreflang="x-default"]')?.href).toBe("https://terminalsync.ai/es");
    expect(document.querySelector('meta[property="og:url"]')?.content).toBe("https://terminalsync.ai/en");
    expect(document.querySelector('meta[name="twitter:title"]')?.content).toBe(document.title);
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
    expect(document.querySelector('.lang a[data-lang="en"]')?.getAttribute("href")).toBe("/en");
    expect(document.querySelector('[data-lhref="/casos-de-uso"]')?.getAttribute("href")).toBe("/en/casos-de-uso");
  });

  it("links to the standalone accounting demo and embeds it in the accounting section in both locales", () => {
    for (const locale of ["es", "en"]) {
      const document = documentFor(locale);
      const links = [...document.querySelectorAll("[data-accounting-demo-link]")];
      const frame = document.querySelector("#contabilidad iframe[data-accounting-demo-frame]");

      expect(links).toHaveLength(1);
      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        Array(1).fill(`/contabilidad/demo-contabilidad.html?lang=${locale}`),
      );
      expect(links.map((link) => link.textContent.trim())).toEqual(
        locale === "en" ? ["Open the full demo"] : ["Ver el demo completo ↗"],
      );
      expect(frame?.getAttribute("src")).toBe(`/contabilidad/demo-contabilidad.html?embed=1&lang=${locale}`);
      expect(frame?.getAttribute("title")).toBe(
        locale === "en" ? "Interactive accounting demo for Café Nativa" : "Demo interactivo de contabilidad de TS para Café Nativa",
      );
      expect(frame?.getAttribute("loading")).toBe("lazy");
      expect(frame?.getAttribute("style")).toContain("height:700px");
      expect(document.querySelector('#capacidades .dcard[href*="demo-contabilidad"]')).toBeNull();
      expect(document.querySelector(`#capacidades .dcard[href="/landing-b/demos/demo-contexto.html?lang=${locale}"]`)).not.toBeNull();
    }
  });

  it("places benefit-led accounting first, connectors after it and the demo grid near the end", () => {
    for (const locale of ["es", "en"]) {
      const document = documentFor(locale);
      const demos = document.querySelector("#capacidades");
      const accounting = document.querySelector("#contabilidad");
      const integrations = document.querySelector("#integraciones");
      const sectionLinks = [...document.querySelectorAll(".subnav-scroll a")].map((link) => link.getAttribute("href"));
      const styles = [...document.querySelectorAll("style")].map((style) => style.textContent).join("\n");
      const cardTitles = [...document.querySelectorAll("#contabilidad .accounting-cards > .card h3")].map((heading) => heading.textContent.trim());
      const accountingCopy = accounting?.textContent ?? "";

      expect(accounting?.compareDocumentPosition(demos) & document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
      expect(integrations?.compareDocumentPosition(demos) & document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
      expect(demos?.compareDocumentPosition(document.querySelector("#precios")) & document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
      expect(accounting?.compareDocumentPosition(integrations) & document.defaultView.Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
      expect(sectionLinks.indexOf("#contabilidad")).toBeLessThan(sectionLinks.indexOf("#firma"));
      expect(sectionLinks.indexOf("#integraciones")).toBeLessThan(sectionLinks.indexOf("#capacidades"));
      expect(sectionLinks.indexOf("#contabilidad")).toBeLessThan(sectionLinks.indexOf("#integraciones"));
      expect(document.querySelector('#capacidades .dcard[data-demo-module]')).toBeNull();
      expect(document.querySelector('#firma .feature-demo iframe')?.getAttribute("src")).toBe(`/landing-b/demos/demo-firma.html?lang=${locale}`);
      expect(document.querySelectorAll("#firma .feature-cards > .card")).toHaveLength(3);
      expect(document.querySelector('#capacidades .dcard[href*="demo-firma"]')).toBeNull();
      expect(document.querySelectorAll("#capacidades .dcard")).toHaveLength(5);
      for (const element of document.querySelectorAll('iframe[src^="/landing-b/demos/"], a[href^="/landing-b/demos/"]')) {
        const url = new URL(element.getAttribute(element.tagName === "IFRAME" ? "src" : "href"), "https://terminalsync.ai");
        expect(url.searchParams.get("lang")).toBe(locale);
      }
      expect(cardTitles).toEqual(locale === "en"
        ? ["Get started in 5 minutes, without starting from scratch", "Get paid faster and never run out of stock", "Reconcile your bank accounts in one click, not hours", "Multi-company, multi-currency, 100% yours"]
        : ["Arranca en 5 minutos, sin empezar de cero", "Cobra más rápido y nunca te quedes sin stock", "Concilia tus bancos en un clic, no en horas", "Multi-empresa, multimoneda y 100% tuya"]);
      expect(accountingCopy).not.toMatch(/QuickBooks|Alegra|Plaid|Prometeo/i);
      expect(styles).toContain(".accounting-section .head h2{white-space:normal;text-wrap:pretty;max-width:34ch}");
      expect(styles).toContain(".accounting-cards{grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-top:34px}");
      expect(styles).toContain("@media(max-width:1050px){.accounting-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}");
      expect(styles).toContain("@media(max-width:600px){.accounting-cards{grid-template-columns:1fr}.accounting-section .head h2{max-width:unset}}");
    }
  });

  it("renders continuous integration logo rows with reduced-motion and accessibility support", () => {
    for (const locale of ["es", "en"]) {
      const document = documentFor(locale);
      const marquee = document.querySelector("#integraciones #ap-fallback.logo-marquee");
      const tracks = [...(marquee?.querySelectorAll(".logo-track") ?? [])];
      const styles = [...document.querySelectorAll("style")].map((style) => style.textContent).join("\n");

      expect(tracks).toHaveLength(2);
      expect(tracks[0]?.classList.contains("logo-track--left")).toBe(true);
      expect(tracks[1]?.classList.contains("logo-track--right")).toBe(true);
      for (const track of tracks) {
        const rows = [...track.querySelectorAll(".tiles-row")];
        expect(rows).toHaveLength(2);
        expect(rows[0]?.querySelectorAll(".tile img")).toHaveLength(9);
        expect(rows[1]?.querySelectorAll('.tile img[alt=""]')).toHaveLength(9);
        expect(rows[1]?.getAttribute("aria-hidden")).toBe("true");
      }
      expect(styles).toContain(".logo-track--left{animation:logo-left 58s linear infinite}");
      expect(styles).toContain(".logo-track--right{animation:logo-right 58s linear infinite}");
      expect(styles).toContain(".logo-marquee:hover .logo-track,.logo-marquee:focus-within .logo-track{animation-play-state:paused}");
      expect(styles).toContain('@media (prefers-reduced-motion:reduce)');
      expect(styles).toContain('.logo-track .tiles-row[aria-hidden="true"]{display:none}');
    }
  });

  it("removes the Private Browser and Your Files sections while keeping the section bar horizontally scrollable", () => {
    for (const locale of ["es", "en"]) {
      const document = documentFor(locale);
      const styles = [...document.querySelectorAll("style")].map((style) => style.textContent).join("\n");

      expect(document.querySelector("#navegador")).toBeNull();
      expect(document.querySelector("#archivos")).toBeNull();
      expect(document.querySelector('.subnav-scroll a[href="#navegador"]')).toBeNull();
      expect(document.querySelector('.subnav-scroll a[href="#archivos"]')).toBeNull();
      expect(document.querySelector(".subnav-scroll")?.getAttribute("tabindex")).toBe("0");
      expect(document.querySelector(".subnav-scroll")?.getAttribute("aria-label")).toBe(locale === "en" ? "Page sections" : "Secciones de la página");
      expect(styles).toMatch(/\.subnav-scroll\{[^}]*flex-wrap:\s*nowrap[^}]*overflow-x:\s*auto/);
      expect(styles).toMatch(/\.subnav-scroll a\{[^}]*flex:\s*none/);
    }
  });

  it("shows all three pricing plans side by side on desktop and keeps the menu accessible on narrow screens", () => {
    const dom = new JSDOM(renderLandingLocale(sourceHtml, i18nSource, "en"), { runScripts: "outside-only" });
    const { document } = dom.window;
    const styles = [...document.querySelectorAll("style")].map((style) => style.textContent).join("\n");

    expect(document.querySelectorAll("#precios .prices > .price")).toHaveLength(3);
    expect(styles).toContain(".prices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;max-width:1180px");
    expect(styles).toContain("@media(max-width:1000px){.prices{grid-template-columns:repeat(2,minmax(0,1fr))}.price.team{grid-column:1/-1}}");
    expect(styles).toContain("@media(max-width:680px){.prices{grid-template-columns:1fr}.price.team{grid-column:auto}}");
    const compactHeaderCss = styles.match(/@media\s*\(max-width:\s*1040px\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(compactHeaderCss).toContain(".nav-right>a.btn-ghost{display:none}");

    const toggle = document.getElementById("navMenuToggle");
    expect(toggle?.getAttribute("aria-controls")).toBe("siteNavLinks");
    expect(toggle?.getAttribute("aria-label")).toBe("Open menu");
    const menuScript = [...document.querySelectorAll("script")].find((script) => script.textContent.includes("function setMenuOpen(open)"));
    expect(menuScript).toBeDefined();
    dom.window.eval(menuScript.textContent);
    toggle.click();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-label")).toBe("Close menu");
    document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Open menu");
    dom.window.close();
  });

  it("keeps three synchronized headline-and-subtitle messages in each language", () => {
    const dom = new JSDOM("<!doctype html><html lang=\"es\"><body></body></html>", { runScripts: "outside-only" });
    dom.window.eval(i18nSource);
    for (const locale of ["es", "en"]) {
      expect(dom.window.TS_HERO_ROTATOR[locale]).toHaveLength(3);
      for (const slide of dom.window.TS_HERO_ROTATOR[locale]) {
        expect(slide.lead).not.toBe("");
        expect(slide.accent).not.toBe("");
        expect(slide.subtitle).not.toBe("");
      }
    }
    dom.window.close();
  });

  it("lets the explicit /en or /es URL override a contradictory saved preference at runtime", () => {
    expect(runtimeLocale("en", "es")).toEqual({
      lang: "en",
      savedLocale: "en",
      heroLead: "Your AI business suite",
      heroSubtitle: "Accounting, marketing, sales, messaging, research, development, and integrations for your entire team — with built-in AI under your approval.",
    });
    expect(runtimeLocale("es", "en")).toEqual({
      lang: "es",
      savedLocale: "es",
      heroLead: "Tu suite empresarial con IA",
      heroSubtitle: "Contabilidad, marketing, ventas, mensajes, investigación, desarrollo e integraciones para todo tu equipo — con la IA ya incluida y bajo tu aprobación.",
    });
  });

  it("pre-renders /es as Spanish with its localized metadata", () => {
    const document = documentFor("es");
    expect(document.documentElement.lang).toBe("es");
    expect(document.title).toBe("TS — tu suite empresarial con IA");
    expect(document.querySelector("#heroHeadlineLead")?.textContent).toBe("Tu suite empresarial con IA");
    expect(document.querySelector("#windows h2")?.textContent).toBe("Windows está en desarrollo activo.");
    expect(document.querySelector(".hero-copy .eyebrow")?.textContent).toBe("TS para empresas · macOS");
    expect(document.querySelector("#capacidades .eyebrow")?.textContent).toBe("Más demos");
    expect(document.querySelector("#capacidades h2")?.textContent).toBe("No necesitas saber de IA. TS lo hace fácil.");
    expect(document.querySelector(".final h2")?.textContent).toBe("No necesitas saber de IA para empezar.");
    expect(document.querySelector(".final .wrap > p")?.textContent).toBe("Descarga TS, abre tu primer espacio y pídele algo en tus palabras.");
    expect(document.body.textContent).not.toMatch(/TerminalSync|Terminal Sync/);
    expect(document.querySelector('link[rel="canonical"]')?.href).toBe("https://terminalsync.ai/es");
    expect(document.querySelector('.lang a[data-lang="es"]')?.classList.contains("on")).toBe(true);
    expect(document.querySelector('.lang a[data-lang="en"]')?.getAttribute("href")).toBe("/en");
  });

  it("shares the dark-theme preference with Next pages and persists the static toggle", () => {
    const dom = new JSDOM(sourceHtml, {
      url: "https://terminalsync.ai/es",
      runScripts: "outside-only",
    });
    dom.window.matchMedia = (query) => ({ matches: false, media: query });
    dom.window.localStorage.setItem("terminalsync:theme", "dark");
    dom.window.localStorage.setItem("ts-theme", "light");

    const boot = [...dom.window.document.querySelectorAll("head script")]
      .find((script) => script.textContent.includes("var root=document.documentElement,sysDark"));
    expect(boot).toBeDefined();
    dom.window.eval(boot.textContent);
    expect(dom.window.document.documentElement.classList.contains("var-dark")).toBe(true);
    expect(dom.window.document.documentElement.getAttribute("data-theme")).toBe("dark");

    const themeScript = [...dom.window.document.querySelectorAll("script")]
      .find((script) => script.textContent.includes("document.getElementById('themeToggle').addEventListener"));
    expect(themeScript).toBeDefined();
    dom.window.eval(themeScript.textContent.split("if('scrollRestoration'")[0]);
    dom.window.document.getElementById("themeToggle").click();
    expect(dom.window.document.documentElement.classList.contains("var-light")).toBe(true);
    expect(dom.window.document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(dom.window.localStorage.getItem("terminalsync:theme")).toBe("light");
    expect(dom.window.localStorage.getItem("ts-theme")).toBe("light");
    dom.window.close();

    const legacyDom = new JSDOM(sourceHtml, {
      url: "https://terminalsync.ai/es",
      runScripts: "outside-only",
    });
    legacyDom.window.matchMedia = (query) => ({ matches: false, media: query });
    legacyDom.window.localStorage.setItem("ts-theme", "dark");
    const legacyBoot = [...legacyDom.window.document.querySelectorAll("head script")]
      .find((script) => script.textContent.includes("var root=document.documentElement,sysDark"));
    legacyDom.window.eval(legacyBoot.textContent);
    expect(legacyDom.window.document.documentElement.classList.contains("var-dark")).toBe(true);
    legacyDom.window.close();
  });

  it("renders and responds in both languages across all five interactive demos", () => {
    const modules = ["prospecting", "browser", "creative", "ads", "accounting"];
    for (const locale of ["es", "en"]) {
      for (const module of modules) {
        const dom = new JSDOM(demoHtml, {
          url: `https://terminalsync.ai/landing-b/demos/demo-module.html?module=${module}&lang=${locale}`,
          runScripts: "dangerously",
          pretendToBeVisual: true,
        });
        const document = dom.window.document;
        expect(document.documentElement.lang).toBe(locale);
        expect(document.querySelector("#title")?.textContent.trim()).not.toBe("");
        expect(document.querySelector(".workspace")?.getAttribute("aria-label")).toBe(
          locale === "en" ? "Product demo" : "Demostración de producto",
        );
        if (locale === "en" && module === "accounting") {
          expect(document.querySelector(".shell")?.textContent).toContain("Vendor invoice");
          expect(document.querySelector(".shell")?.textContent).not.toMatch(/Factura de proveedor|Inventario recibido|Asiento balanceado/);
        }
        document.querySelector(".button")?.click();
        expect(document.querySelector(".message")?.classList.contains("show")).toBe(true);
        dom.window.close();
      }
    }
  }, 30000);

  it("publishes a categorized connector catalog without provider metadata or internal engine names", () => {
    const catalog = sanitizeConnectorCatalog({
      total: 3,
      pieces: [
        {
          name: "Slack",
          pkg: "@internal-provider/piece-slack",
          logo: "https://internal-provider.example/slack.png",
          description: { es: "Mensajería para equipos", en: "Team messaging" },
          source: "internal-provider",
        },
        {
          name: "Activepieces Platform",
          pkg: "@internal-provider/piece-platform",
          description: { es: "Automatización", en: "Automation" },
        },
        {
          name: "Private tool",
          pkg: "@internal-provider/piece-private",
          description: { es: "Motor Treg para el navegador Ego Lite", en: "Internal engine" },
        },
      ],
    });
    expect(catalog.total).toBe(1);
    expect(catalog.pieces[0]).toMatchObject({ name: "Slack", pkg: "slack", category: "communication" });
    expect(JSON.stringify(catalog)).not.toMatch(/internal-provider|Activepieces|Treg|Ego Lite/i);
  });
});
