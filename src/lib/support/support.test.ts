import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/agent/route";
import { tooManyMessages } from "./chatLimits";
import { PRODUCT_KNOWLEDGE } from "./productKnowledge.generated";

let ip = 0;
const ask = (body: unknown) =>
  POST(new NextRequest("https://terminalsync.ai/api/agent", { method: "POST", body: JSON.stringify(body), headers: { "x-forwarded-for": `10.0.0.${++ip}` } }));

afterEach(() => vi.unstubAllGlobals());

describe("support chat", () => {
  it("sends the bot the same knowledge as the app", async () => {
    const upstream = vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({ response: " Hola ", escalated: false })));
    vi.stubGlobal("fetch", upstream);
    const res = await ask({ message: "precio", sessionId: "web-abcdef1", userLocale: "es" });
    expect(await res.json()).toMatchObject({ ok: true, response: "Hola", sessionId: "web-abcdef1" });
    const sent = JSON.parse(String(upstream.mock.calls[0][1].body));
    expect(sent).toMatchObject({ channel: "web", message: "precio", context: { product_knowledge: PRODUCT_KNOWLEDGE } });
  });

  it("treats an empty answer as a failure, not as a reply", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const body of ["", '{"response":""}']) {
      vi.stubGlobal("fetch", async () => new Response(body));
      const res = await ask({ message: "hola" });
      expect(res.status).toBe(502);
      expect((await res.json()).error).toBe("upstream_empty");
    }
  });

  it("refuses empty, long and repeated messages", async () => {
    expect((await ask({ message: " " })).status).toBe(400);
    expect((await ask({ message: "a".repeat(2001) })).status).toBe(400);
    for (let i = 0; i < 20; i++) expect(tooManyMessages("x", 0)).toBe(false);
    expect(tooManyMessages("x", 0)).toBe(true);
    expect(tooManyMessages("x", 11 * 60_000)).toBe(false);
  });

  it("knows today's plans and is on the landing", () => {
    expect(PRODUCT_KNOWLEDGE).toMatch(/Pro: \$34\/mo/);
    expect(PRODUCT_KNOWLEDGE).toMatch(/Max: \$54\/mo/);
    expect(readFileSync("public/landing-b/index.html", "utf8")).toContain('src="/support-chat.js"');
  });
});
