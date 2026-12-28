import { NextResponse } from "next/server";
import { findActiveAffiliate, isRefCode, REF_COOKIE, REF_COOKIE_MAX_AGE } from "@/lib/affiliates/attribution";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST { ref } — remembers which affiliate link was opened. The browser calls
 *  it only with affiliate consent. It is set here, not in the page, because
 *  Safari deletes cookies written by JavaScript after 7 days.
 *  { ref: null } forgets it, for someone who withdraws consent. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { ref?: unknown } | null;
  const res = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  const cookie = { path: "/", httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production" };
  if (body?.ref === null) {
    res.cookies.set(REF_COOKIE, "", { ...cookie, maxAge: 0 });
    return res;
  }
  if (!isRefCode(body?.ref)) return res;
  try {
    if (await findActiveAffiliate(body.ref)) res.cookies.set(REF_COOKIE, body.ref, { ...cookie, maxAge: REF_COOKIE_MAX_AGE });
  } catch (err) {
    console.error("[affiliates] click not saved", err instanceof Error ? err.message : err);
  }
  return res;
}
