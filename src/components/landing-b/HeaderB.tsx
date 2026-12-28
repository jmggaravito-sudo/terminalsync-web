"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content";

/**
 * Header oficial del sitio: réplica del `<header class="nav">` de la landing
 * estática (`public/landing-b/index.html`). Si cambia uno, cambia el otro.
 * Los estilos viven en globals.css bajo `.site-nav`.
 *
 * Los enlaces a la portada son `<a>` y no `<Link>`: `/es` y `/en` los sirve el
 * middleware como HTML estático, fuera del router de Next.
 */
const COPY = {
  es: {
    nav: "Navegación principal",
    demos: "Explora los demos",
    cases: "Casos de uso",
    pricing: "Precios",
    theme: "Cambiar tema",
    menu: "Menú",
    open: "Abrir menú",
    close: "Cerrar menú",
    langs: "Selector de idioma",
    talk: "Hablar con nosotros",
    download: "Descargar",
  },
  en: {
    nav: "Main navigation",
    demos: "Explore the demos",
    cases: "Use cases",
    pricing: "Pricing",
    theme: "Change theme",
    menu: "Menu",
    open: "Open menu",
    close: "Close menu",
    langs: "Language switcher",
    talk: "Talk to us",
    download: "Download",
  },
} as const;

function applyTheme(theme: "light" | "dark") {
  const root = document.documentElement;
  if (theme === "dark") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
  root.style.colorScheme = theme;
}

function savedTheme(): string | null {
  try {
    return localStorage.getItem("terminalsync:theme") ?? localStorage.getItem("ts-theme");
  } catch {
    return null;
  }
}

export function HeaderB({ lang }: { lang: Locale }) {
  const t = COPY[lang];
  const pathname = usePathname() ?? `/${lang}`;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // Sin elección guardada, el tema sigue al del sistema.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const saved = savedTheme();
      if (saved !== "light" && saved !== "dark") applyTheme(mq.matches ? "dark" : "light");
    };
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("terminalsync:theme", next);
      localStorage.setItem("ts-theme", next);
    } catch {
      // Sin almacenamiento el cambio dura lo que dure la página.
    }
  }

  const close = () => setOpen(false);

  return (
    <header ref={ref} className={`site-nav${open ? " menu-open" : ""}`}>
      <div className="site-nav-in">
        <a href={`/${lang}`} className="site-logo" aria-label="TS">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing-b/assets/logo.png" alt="" width={22} height={22} />
          <span aria-hidden="true">
            <span className="site-logo-t">T</span>S
          </span>
        </a>

        <nav id="siteNavLinks" className="site-nav-links" aria-label={t.nav}>
          <a href={`/${lang}#capacidades`} onClick={close}>{t.demos}</a>
          <a href={`/${lang}#meta`} onClick={close}>Meta Ads</a>
          <Link href={`/${lang}/casos-de-uso`} onClick={close}>{t.cases}</Link>
          <a href={`/${lang}#precios`} onClick={close}>{t.pricing}</a>
        </nav>

        <div className="site-nav-right">
          <button type="button" className="site-theme" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
            <svg className="ic-sun" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="5" /><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></svg>
            <svg className="ic-moon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
          </button>
          <button
            type="button"
            className="site-menu-toggle"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="siteNavLinks"
            aria-label={open ? t.close : t.open}
          >
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            <span>{t.menu}</span>
          </button>
          <div className="site-lang" role="group" aria-label={t.langs}>
            {(["es", "en"] as const).map((code) => (
              <Link
                key={code}
                href={pathname.replace(/^\/(es|en)(?=\/|$)/, `/${code}`)}
                className={code === lang ? "on" : undefined}
                aria-current={code === lang ? "true" : undefined}
              >
                {code.toUpperCase()}
              </Link>
            ))}
          </div>
          <Link href={`/${lang}/contact`} className="site-btn site-btn-ghost">{t.talk}</Link>
          <a href="/api/download" data-cta="header-b-download" className="site-btn site-btn-primary">{t.download}</a>
        </div>
      </div>
    </header>
  );
}
