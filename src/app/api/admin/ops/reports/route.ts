import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/adminGuard";
import { fetchOpsReports } from "@/lib/ops/reports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await denyUnlessAdmin(req);
  if (denied) return denied;

  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "es";
  return NextResponse.json(await fetchOpsReports(lang), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
