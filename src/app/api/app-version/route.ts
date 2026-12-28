import { NextResponse } from "next/server";
import { corsHeaders, preflight } from "@/lib/cors";
import { authenticate } from "@/lib/marketplace/auth";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

/**
 * POST /api/app-version — the desktop app reports which version it runs.
 * Body: { installId: uuid, version: "0.3.18", platform: "macos"|"windows"|"linux" }
 * The user always comes from the Bearer token, never from the body.
 */
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const VERSION = /^\d+\.\d+\.\d+[0-9A-Za-z.+-]*$/;
const PLATFORMS = ["macos", "windows", "linux"];

export async function OPTIONS(req: Request) {
  return preflight(req);
}

export async function POST(req: Request) {
  const headers = corsHeaders(req.headers.get("origin"));
  const json = (data: unknown, status: number) =>
    NextResponse.json(data, { status, headers });

  const user = await authenticate(req);
  if (!user) return json({ error: "unauthorized" }, 401);
  const sb = getSupabaseAdmin();
  if (!sb) return json({ error: "supabase admin not configured" }, 503);

  let body: { installId?: unknown; version?: unknown; platform?: unknown } | null;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }
  const { installId, version, platform } = body ?? {};
  if (typeof installId !== "string" || !UUID.test(installId)) {
    return json({ error: "installId must be a uuid" }, 400);
  }
  if (typeof version !== "string" || version.length > 32 || !VERSION.test(version)) {
    return json({ error: "invalid version" }, 400);
  }

  const { error } = await sb.from("app_installs").upsert(
    {
      user_id: user.id,
      install_id: installId,
      app_version: version,
      platform: PLATFORMS.includes(platform as string) ? platform : "unknown",
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "user_id,install_id" },
  );
  if (error) return json({ error: "could not save version" }, 500);
  return json({ ok: true }, 200);
}
