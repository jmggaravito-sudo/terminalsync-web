import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getUser } = vi.hoisted(() => ({ getUser: vi.fn() }));
vi.mock("@/lib/supabaseAdmin", () => ({ getSupabaseAdmin: () => ({ auth: { getUser } }) }));

import { denyUnlessAdmin } from "./adminGuard";

const req = (token?: string) =>
  new Request("https://terminalsync.ai/api/admin/x", token ? { headers: { Authorization: `Bearer ${token}` } } : {});

describe("denyUnlessAdmin", () => {
  beforeEach(() => {
    vi.stubEnv("ADMIN_EMAILS", "admin@example.com");
    getUser.mockReset();
  });

  it("rejects a request with no session", async () => {
    expect((await denyUnlessAdmin(req()))?.status).toBe(401);
  });

  it("rejects a signed-in user who is not an admin", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "1", email: "other@example.com" } }, error: null });
    expect((await denyUnlessAdmin(req("t")))?.status).toBe(403);
  });

  it("lets an admin through", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "1", email: "admin@example.com" } }, error: null });
    expect(await denyUnlessAdmin(req("t"))).toBeNull();
  });
});

describe("every /api/admin handler checks the session", () => {
  const routes = (readdirSync("src/app/api/admin", { recursive: true }) as string[])
    .filter((file) => file.endsWith("route.ts"))
    .map((file) => join("src/app/api/admin", file));

  it.each(routes)("%s", (file) => {
    const handlers = readFileSync(file, "utf8").split(/export async function (?=(?:GET|POST|PUT|PATCH|DELETE)\()/).slice(1);
    expect(handlers.length).toBeGreaterThan(0);
    for (const handler of handlers) {
      expect(handler).toMatch(/await (?:denyUnlessAdmin|requireAdmin|authenticate|open)\(_?req\)/);
    }
  });
});
