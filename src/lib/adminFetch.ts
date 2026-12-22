"use client";

import { getSupabaseBrowser } from "@/lib/supabase/browser";

/** fetch() for admin APIs: attaches the signed-in user's Supabase token. */
export async function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const sb = getSupabaseBrowser();
  const token = sb ? (await sb.auth.getSession()).data.session?.access_token : null;
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(input, { ...init, headers, cache: "no-store" });
}
