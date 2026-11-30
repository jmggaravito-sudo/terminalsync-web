"use client";

import Link from "next/link";
import type { Dict, Locale } from "@/content";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";

interface Props {
  dict: Dict;
  lang: Locale;
}

export function HeaderB({ dict, lang, standalone = false }: Props & { standalone?: boolean }) {
  const c = dict.landingB?.header;
  return (
    <header
      className={standalone
        ? "sticky top-0 z-30 backdrop-blur-md bg-[var(--color-bg)]/90 border-b border-[var(--color-border)]"
        : "sticky top-0 z-30 backdrop-blur-md bg-[var(--color-bg)]/80 border-b border-[var(--color-border)]"}
    >
      <div className="mx-auto max-w-6xl px-5 md:px-6 h-14 flex items-center justify-between gap-4">
        <Link href={`/${lang}`} className="flex items-center gap-2 shrink-0">
          <Logo size={28} />
          <span className="text-[15px] font-semibold tracking-tight text-[var(--color-fg-strong)]">
            TS
          </span>
        </Link>

        <nav
          aria-label={lang === "es" ? "Navegación principal" : "Main navigation"}
          className="ml-8 mr-auto hidden items-center gap-5 text-[13px] font-medium text-[var(--color-fg-muted)] lg:flex"
        >
          <Link className="transition-colors hover:text-[var(--color-accent)]" href={`/${lang}#capacidades`}>
            {lang === "es" ? "Explora los demos" : "Explore demos"}
          </Link>
          <Link className="transition-colors hover:text-[var(--color-accent)]" href={`/${lang}#meta`}>
            Meta Ads
          </Link>
          <Link className="transition-colors hover:text-[var(--color-accent)]" href={`/${lang}/casos-de-uso`}>
            {lang === "es" ? "Casos de uso" : "Use cases"}
          </Link>
          <Link className="transition-colors hover:text-[var(--color-accent)]" href={`/${lang}#precios`}>
            {lang === "es" ? "Precios" : "Pricing"}
          </Link>
        </nav>

        <div className="flex items-center gap-3 ml-auto">
          <ThemeToggle labels={dict.theme} />
          <LanguageSwitcher current={lang} />
          <a
            href="mailto:hola@terminalsync.ai"
            className="hidden sm:inline-flex items-center h-8 px-3.5 rounded-full border border-[var(--color-border)] text-[13px] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg-strong)] transition-colors"
          >
            {c?.talk ?? "Hablar con nosotros"}
          </a>
          <a
            href="/api/download"
            data-cta="header-b-download"
            className="inline-flex items-center h-8 px-3.5 rounded-full bg-[#6a48e8] hover:bg-[#5a37d6] text-white text-[12.5px] font-semibold transition-all shadow-[0_6px_20px_-8px_rgba(106,72,232,0.35)]"
          >
            {c?.download ?? "Descargar"}
          </a>
        </div>
      </div>
    </header>
  );
}
