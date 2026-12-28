"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/content";
import { HeaderB } from "@/components/landing-b/HeaderB";
import { LANDING_B } from "@/lib/launchFlags";

/** El header de la landing oficial, en todas las páginas públicas del sitio. */
export function Nav({ lang }: { lang: Locale }) {
  const pathname = usePathname();

  // The admin and the login page render their own header.
  if (pathname && /^\/(es|en)\/(admin|login)(\/|$)/.test(pathname)) return null;

  // The static landing already ships this same header.
  if (LANDING_B && (pathname === `/${lang}` || pathname === `/${lang}/`)) return null;

  return <HeaderB lang={lang} />;
}
