import type { Metadata, Viewport } from "next";
import { defaultLocale } from "@/content";
import { RewardfulLoader } from "@/components/RewardfulLoader";
import { HideOnStandalone } from "@/components/consent/HideOnStandalone";
import { ConsentGate } from "@/components/consent/ConsentGate";
import { CookieBanner } from "@/components/consent/CookieBanner";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://terminalsync.ai"),
  title: {
    default: "TS — espacios de trabajo con IA para tu empresa",
    // Plain "%s" without "· TS" — the per-page title already
    // includes the brand. The previous template doubled it (e.g.
    // "TS — Lleva ... · TS"), pushing past Google's
    // 60-char SERP truncation.
    template: "%s",
  },
  description:
    "Organiza cada cliente, proyecto o departamento en su propio espacio. TS recuerda el contexto y trae IA incluida, sin pagar otra suscripción de IA.",
  authors: [{ name: "TS" }],
  // Explicit image + social tags — Next auto-detects opengraph-image.tsx but
  // spelling them out avoids any ambiguity for scrapers that don't follow the
  // convention. The referenced /opengraph-image route is the edge-generated PNG.
  openGraph: {
    type: "website",
    siteName: "TS",
    url: "https://terminalsync.ai",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "TS — espacios de trabajo con IA incluida para tu empresa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
    creator: "@terminalsync",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/logo-square.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: "/brand/logo-square.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#08090b" },
  ],
};

// Inline pre-paint script:
//  1. Sets <html lang> from the URL path so screen readers + search crawlers
//     (that execute JS) see the right language before hydration. SSG-safe.
//  2. Sets theme (light/dark) to avoid a flash of the wrong mode.
const bootScript = `
(function(){
  try {
    var p = location.pathname;
    var lang = p.indexOf('/en') === 0 ? 'en' : 'es';
    document.documentElement.setAttribute('lang', lang);

    var s = localStorage.getItem('terminalsync:theme');
    if (s !== 'light' && s !== 'dark' && s !== 'system') {
      var legacy = localStorage.getItem('ts-theme');
      if (legacy === 'light' || legacy === 'dark' || legacy === 'system') s = legacy;
    }
    var prefersDark = window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = s === 'light' || s === 'dark' ? s : (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.style.colorScheme = theme;
  } catch(e){}
})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The static default covers /es (middleware redirects / to /es by default)
  // and the inline script rewrites it for /en pages before first paint.
  return (
    <html lang={defaultLocale} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {/* Rewardful is now loaded by RewardfulLoader in <body>, gated on
            cookie consent. Without consent the affiliate cookie is never
            set — keeps the privacy-first claims of the landing honest. */}
      </head>
      <body>
        {children}
        {/* Standalone business landings (/voice-studio) render without the
            app's consent/analytics layer — they set no cookies and carry no
            links back to the app. */}
        <HideOnStandalone>
          <RewardfulLoader />
          {/* Analítica, medición de clics y Sentry: solo tras consentimiento. */}
          <ConsentGate />
          <CookieBanner />
        </HideOnStandalone>
      </body>
    </html>
  );
}
