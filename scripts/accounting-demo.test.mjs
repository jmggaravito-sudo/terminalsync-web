import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

const demoHtml = readFileSync(new URL("../public/contabilidad/demo-contabilidad.html", import.meta.url), "utf8");
const demoUrl = "https://terminalsync.ai/contabilidad/demo-contabilidad.html";

function mountDemo(query = "?lang=en", referrer = "") {
  const options = {
    url: `${demoUrl}${query}`,
    runScripts: "dangerously",
    pretendToBeVisual: true,
  };
  if (referrer) options.referrer = referrer;
  return new JSDOM(demoHtml, options);
}

function click(dom, selector) {
  const element = dom.window.document.querySelector(selector);
  if (!element) throw new Error(`Expected demo control ${selector} to exist`);
  element.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe("standalone accounting demo", () => {
  it("renders English copy, preserves the legal notice and keeps dollar figures/tokens", () => {
    const dom = mountDemo("?lang=en");
    const { document } = dom.window;

    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("TS · Accounting demo");
    expect(document.querySelector("h1")?.textContent).toBe("A month of accounting, no accountant needed.");
    expect(document.querySelector("#main h2")?.textContent).toBe("Invoices");
    expect(document.querySelector("#rail")?.textContent).toContain("Your ledger");
    expect(document.querySelector("#rail")?.textContent).toContain("Money & inventory");
    expect(document.querySelector(".intro-note")?.textContent).toContain("U.S. dollars (US$)");
    expect(document.querySelector(".disclaimer")?.textContent).toContain("Illustrative demo with fictional data");
    expect(document.querySelector(".disclaimer")?.textContent).toContain("double-entry accounting");
    expect(document.querySelector(".q")?.getAttribute("title")).toContain("What your customers still owe you");
    expect(document.querySelector("#temaBtn")?.getAttribute("aria-label")).toBe("Switch between light and dark mode");
    expect(demoHtml).toContain("--bg:#f4f5f8");
    expect(demoHtml).toContain("--fg:#0b1733");
    expect(demoHtml).toContain("--accent:#10b981");
    expect(document.querySelector(".lead")?.textContent).toContain("Nothing is recorded automatically");
    dom.window.close();
  });

  it("translates all six steps, approval prompts, toasts and ledger answers", async () => {
    const dom = mountDemo("?lang=en");
    const { document } = dom.window;

    click(dom, '[data-act="nueva-factura"]');
    expect(document.querySelector(".form-note")?.textContent).toContain("Double-entry accounting");
    click(dom, '[data-act="registrar-factura"]');
    expect(document.querySelector("#toast")?.textContent).toContain("Invoice FV-1042 recorded");

    click(dom, '[data-act="paso"][data-step="1"]');
    expect(document.querySelector("#main h2")?.textContent).toBe("Accounts receivable");
    expect(document.querySelector(".footbar")?.textContent).toContain("Next: Bank");
    click(dom, '[data-act="recordar"]');
    expect(document.querySelector("#toast")?.textContent).toContain("Reminder prepared");
    click(dom, '[data-act="cobrar"]');
    expect(document.querySelector("#toast")?.textContent).toContain("Payment from Clínica del Parque recorded");

    click(dom, '[data-act="paso"][data-step="2"]');
    expect(document.querySelector("#main h2")?.textContent).toBe("Bank feed");
    expect(document.querySelector("#main .q")?.getAttribute("title")).toContain("ledger");
    click(dom, '[data-act="aprobar"]');
    click(dom, '[data-act="aprobar"]');
    click(dom, '[data-act="aprobar"]');
    expect(document.querySelector("#toast")?.textContent).toContain("You approved all three lines");
    expect(document.querySelector('[data-act="explicar"]')?.textContent).toBe("Explain difference");
    click(dom, '[data-act="explicar"]');
    expect(document.querySelector(".panel.explain")?.textContent).toContain("Where the difference comes from");
    expect(document.querySelector(".panel.explain")?.textContent).toContain("Nothing is reconciled automatically");
    click(dom, '[data-act="anotar-explicacion"]');
    expect(document.querySelector("#toast")?.textContent).toContain("Difference explained and recorded");

    click(dom, '[data-act="paso"][data-step="3"]');
    expect(document.querySelector("#main h2")?.textContent).toBe("Stock count");
    click(dom, '[data-act="menos"]');
    expect(document.querySelector("#main .banner")?.textContent).toContain("5 bags are missing");
    click(dom, '[data-act="conteo"]');
    expect(document.querySelector("#toast")?.textContent).toContain("Count recorded");

    click(dom, '[data-act="paso"][data-step="4"]');
    expect(document.querySelector("#main h2")?.textContent).toBe("Account balances");
    expect(document.querySelector("#main")?.textContent).toContain("Month-end close");
    click(dom, '[data-act="paso"][data-step="5"]');
    expect(document.querySelector("#main h2")?.textContent).toBe("Ask your ledger");
    click(dom, '[data-act="preguntar"][data-q="gane"]');
    await wait(550);
    expect(document.querySelector(".bubble.ai")?.textContent).toContain("In November, you earned");
    expect(document.querySelector(".bubble.ai .src")?.textContent).toBe("From your ledger · November 2026");
    dom.window.close();
  }, 10000);

  it("keeps the embed limited to the app, and lets an explicit Spanish URL override an English referrer", () => {
    const embedded = mountDemo("?embed=1&lang=en");
    const document = embedded.window.document;
    expect(document.body.classList.contains("embed")).toBe(true);
    expect(document.querySelector(".frame")).not.toBeNull();
    expect(document.querySelector("video")?.getAttribute("preload")).toBe("none");
    expect(document.querySelector("video source")?.getAttribute("src")).toBe("/contabilidad/demo-contabilidad.mp4");
    expect([...document.querySelectorAll("style")].map((style) => style.textContent).join("\n"))
      .toContain("body.embed header,body.embed .disclaimer,body.embed .video-overview{display:none}");
    embedded.window.close();

    const spanish = mountDemo("?lang=es", "https://terminalsync.ai/en");
    expect(spanish.window.document.documentElement.lang).toBe("es");
    expect(spanish.window.document.querySelector("#main h2")?.textContent).toBe("Facturas");
    expect(spanish.window.document.querySelector(".disclaimer")?.textContent).toContain("Demostración ilustrativa");
    spanish.window.close();

    const inferred = mountDemo("", "https://terminalsync.ai/en");
    expect(inferred.window.document.documentElement.lang).toBe("en");
    expect(inferred.window.document.querySelector("#main h2")?.textContent).toBe("Invoices");
    inferred.window.close();
  });
});
