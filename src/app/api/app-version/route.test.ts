import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authenticate: vi.fn(),
  upsert: vi.fn(),
  from: vi.fn(),
}));
vi.mock("@/lib/marketplace/auth", () => ({ authenticate: mocks.authenticate }));
vi.mock("@/lib/supabaseAdmin", () => ({ getSupabaseAdmin: () => ({ from: mocks.from }) }));

import { POST } from "./route";

const installId = "00000000-0000-4000-8000-000000000001";
const post = (body: unknown) =>
  POST(
    new Request("https://terminalsync.ai/api/app-version", {
      method: "POST",
      headers: { origin: "tauri://localhost" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  mocks.authenticate.mockResolvedValue({ id: "user-1", email: "a@b.co" });
  mocks.upsert.mockResolvedValue({ error: null });
  mocks.from.mockReturnValue({ upsert: mocks.upsert });
});

describe("POST /api/app-version", () => {
  it("saves the version for the token's user, ignoring any user in the body", async () => {
    const res = await post({ installId, version: "0.3.18", platform: "macos", user_id: "other" });
    expect(res.status).toBe(200);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("tauri://localhost");
    expect(mocks.from).toHaveBeenCalledWith("app_installs");
    expect(mocks.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: "user-1", install_id: installId, app_version: "0.3.18", platform: "macos" }),
      { onConflict: "user_id,install_id" },
    );
  });

  it("rejects callers without a session", async () => {
    mocks.authenticate.mockResolvedValue(null);
    expect((await post({ installId, version: "0.3.18" })).status).toBe(401);
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it.each([null, {}, { installId: "x", version: "0.3.18" }, { installId, version: "<b>" }])(
    "rejects invalid payload %j",
    async (body) => {
      expect((await post(body)).status).toBe(400);
      expect(mocks.upsert).not.toHaveBeenCalled();
    },
  );
});
