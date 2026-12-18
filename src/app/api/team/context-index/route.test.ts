import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getSupabaseAdmin, teamMetadataRpc } = vi.hoisted(() => ({
  getSupabaseAdmin: vi.fn(),
  teamMetadataRpc: vi.fn(),
}));

vi.mock("@/lib/supabaseAdmin", () => ({ getSupabaseAdmin }));
vi.mock("@/lib/teamMetadata", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/teamMetadata")>(),
  teamMetadataRpc,
}));

import { GET, PUT } from "./route";

const userId = "00000000-0000-4000-8000-000000000001";
const spaceId = "00000000-0000-4000-8000-000000000003";
const auth = () => new Request("https://x.test/api/team/context-index", {
  headers: { authorization: "Bearer ok" },
});
const authGet = (spaceIdValue: string) => new Request(
  `https://x.test/api/team/context-index?spaceId=${spaceIdValue}`,
  { headers: { authorization: "Bearer ok" } },
);
const putJson = (body: unknown) => new Request("https://x.test/api/team/context-index", {
  method: "PUT",
  headers: { authorization: "Bearer ok", "content-type": "application/json" },
  body: JSON.stringify(body),
});

const VALID_ITEM = {
  category: "documents",
  title: "Contrato marco 2026",
  item_updated_at: "2026-12-16T10:00:00.000Z",
  hidden: false,
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("TEAM_FEATURE_ENABLED", "1");
  vi.stubEnv("TEAM_SMOKE_ALLOWLIST_USER_IDS", "00000000-0000-4000-8000-000000000001,00000000-0000-4000-8000-000000000002");
  getSupabaseAdmin.mockReturnValue({
    auth: {
      getUser: vi.fn(async (token: string) => token === "ok"
        ? { data: { user: { id: userId } }, error: null }
        : { data: { user: null }, error: Object.assign(new Error(), { status: 401 }) }),
    },
  });
  teamMetadataRpc.mockResolvedValue([]);
});

afterEach(() => vi.unstubAllEnvs());

describe("Team shared context index API (metadata only)", () => {
  it("lists the index for the authenticated caller", async () => {
    const rows = [
      { category: "documents", title: "Contrato marco 2026", item_updated_at: "2026-12-16T10:00:00Z", hidden: false },
    ];
    teamMetadataRpc.mockResolvedValueOnce(rows);
    const response = await GET(authGet(spaceId));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ items: rows, nextCursor: null });
    expect(teamMetadataRpc).toHaveBeenCalledWith(
      "list_team_space_context_index_v1",
      { p_user_id: userId, p_space_id: spaceId },
    );
  });

  it("rejects a missing or malformed spaceId without touching the RPC", async () => {
    for (const bad of ["", "not-a-uuid", "drop; --"]) {
      const response = await GET(authGet(bad));
      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({ error: "Invalid context index" });
    }
    expect(teamMetadataRpc).not.toHaveBeenCalled();
  });

  it("returns 401 without a bearer", async () => {
    const response = await GET(new Request("https://x.test/api/team/context-index"));
    expect(response.status).toBe(401);
  });

  it("maps RPC outages to the 503 fallback", async () => {
    const { TeamMetadataError } = await import("@/lib/teamMetadata");
    teamMetadataRpc.mockRejectedValueOnce(new TeamMetadataError("down"));
    const response = await GET(authGet(spaceId));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({ error: "Could not list the context index" });
  });

  it("accepts the owner full-replace PUT with validated items", async () => {
    const response = await PUT(putJson({
      spaceId,
      items: [
        VALID_ITEM,
        { category: "notes", title: "Reglas de cobro", item_updated_at: "2026-12-16T09:00:00.000Z", hidden: true },
      ],
    }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, count: 2 });
    expect(teamMetadataRpc).toHaveBeenCalledWith(
      "set_team_space_context_index_v1",
      {
        p_user_id: userId,
        p_space_id: spaceId,
        p_items: [
          { category: "documents", title: "Contrato marco 2026", item_updated_at: "2026-12-16T10:00:00.000Z", hidden: false },
          { category: "notes", title: "Reglas de cobro", item_updated_at: "2026-12-16T09:00:00.000Z", hidden: true },
        ],
      },
    );
  });

  it("rejects unknown keys, bad categories, oversized/blank titles and bad flags before the RPC", async () => {
    const base = { spaceId, items: [VALID_ITEM] };
    for (const body of [
      { ...base, memo: "extra" },
      { ...base, items: [...base.items, { category: "secrets", title: "x" }] },
      { ...base, items: [{ ...VALID_ITEM, title: "x".repeat(241) }] },
      { ...base, items: [{ ...VALID_ITEM, title: "   " }] },
      { ...base, items: [{ ...VALID_ITEM, category: 7 }] },
      { ...base, items: [{ ...VALID_ITEM, hidden: "no" }] },
      { ...base, items: [{ ...VALID_ITEM, item_updated_at: "never" }] },
      { ...base, items: [{ ...VALID_ITEM, stolen: "field" }] },
      { ...base, items: Array.from({ length: 201 }, () => VALID_ITEM) },
      { ...base, items: "not-an-array" },
      { ...base, spaceId: "not-a-uuid" },
    ]) {
      const response = await PUT(putJson(body));
      expect([400, 500]).toContain(response.status);
      await expect(response.json()).resolves.toHaveProperty("error");
    }
    expect(teamMetadataRpc).not.toHaveBeenCalled();
  });

  it("returns 401 on PUT without a bearer", async () => {
    const response = await PUT(new Request("https://x.test/api/team/context-index", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ spaceId, items: [] }),
    }));
    expect(response.status).toBe(401);
  });
});
