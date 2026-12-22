import { NextResponse } from "next/server";
import { authenticate, isAdmin } from "@/lib/marketplace/auth";

const headers = { "Cache-Control": "private, no-store" };

/** Gate for admin route handlers. Returns the error response to send back, or
 *  null when the caller is signed in and on the ADMIN_EMAILS allowlist. */
export async function denyUnlessAdmin(req: Request): Promise<NextResponse | null> {
  const user = await authenticate(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers });
  if (!isAdmin(user)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
  return null;
}
