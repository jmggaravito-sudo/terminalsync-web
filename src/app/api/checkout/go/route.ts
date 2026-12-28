import { NextResponse, type NextRequest } from "next/server";
import { attributeUser, isRefCode, readCheckoutToken, REF_COOKIE } from "@/lib/affiliates/attribution";
import { siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET ?t= — last stop before Stripe. Links the buyer to the affiliate in the
 *  cookie and moves on. The destination comes signed, so this cannot be used
 *  to redirect anywhere else, and a failure here never stops the payment. */
export async function GET(req: NextRequest) {
  const checkout = readCheckoutToken(req.nextUrl.searchParams.get("t"));
  if (!checkout) return NextResponse.redirect(`${siteUrl().replace(/\/+$/, "")}/es/checkout/cancel`, 303);

  const code = req.cookies.get(REF_COOKIE)?.value;
  if (isRefCode(code)) {
    try {
      await attributeUser(checkout.userId, code);
    } catch (err) {
      console.error("[affiliates] buyer not linked", err instanceof Error ? err.message : err);
    }
  }
  const res = NextResponse.redirect(checkout.to, 303);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
