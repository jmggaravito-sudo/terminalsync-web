import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/adminGuard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Tells the admin shell whether the current session may see the admin. */
export async function GET(req: Request) {
  const denied = await denyUnlessAdmin(req);
  if (denied) return denied;
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
