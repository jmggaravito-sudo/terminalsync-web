"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ExternalLink, Menu, X } from "lucide-react";
import type { Dict, Locale } from "@/content";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { authedFetch, getSupabaseBrowser } from "@/lib/supabase/browser";
import { ADMIN_NAV, activeAdminSlug } from "./adminNav";

type Access = "checking" | "ok" | "anon" | "forbidden" | "error";

/** authedFetch sends the stored token as is, even if it expired. On a 401, let
 *  Supabase renew the session and ask once more before showing the sign-in. */
async function checkAccess(): Promise<Response> {
  const ask = () => authedFetch("/api/admin/me", { cache: "no-store" });
  const res = await ask();
  const sb = getSupabaseBrowser();
  if (res.status !== 401 || !sb) return res;
  // getSession() can hang in long-lived profiles, so do not wait forever.
  const renewed = await Promise.race([
    sb.auth.getSession().then(({ data }) => Boolean(data.session)),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 5000)),
  ]);
  return renewed ? ask() : res;
}

/** Chrome for every /[lang]/admin page: its own top bar and sidebar instead of
 *  the public site header, and one session check before any section renders.
 *  The APIs enforce access themselves; this only decides what to show. */
export function AdminShell({ lang, theme, children }: { lang: Locale; theme: Dict["theme"]; children: React.ReactNode }) {
  const isEs = lang === "es";
  const pathname = usePathname() ?? "";
  const active = activeAdminSlug(pathname);
  const [access, setAccess] = useState<Access>("checking");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    checkAccess()
      .then((res) => {
        if (alive) setAccess(res.ok ? "ok" : res.status === 401 ? "anon" : res.status === 403 ? "forbidden" : "error");
      })
      .catch(() => alive && setAccess("error"));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <nav aria-label={isEs ? "Secciones del admin" : "Admin sections"} className="space-y-6">
      {ADMIN_NAV.map((group) => (
        <div key={group.es}>
          <p className="px-3 text-[12px] font-medium text-[var(--color-fg-muted)]">{isEs ? group.es : group.en}</p>
          <ul className="mt-1.5 space-y-0.5">
            {group.links.map((link) => (
              <li key={link.slug}>
                {link.url ? (
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[14px] text-[var(--color-fg)] transition-colors hover:bg-[var(--color-panel-2)]">
                    {isEs ? link.es : link.en}
                    <ExternalLink size={12} aria-hidden />
                    <span className="sr-only">{isEs ? "(abre otra pestaña)" : "(opens a new tab)"}</span>
                  </a>
                ) : (
                <Link
                  href={`/${lang}/admin/${link.slug}`}
                  aria-current={active === link.slug ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2 text-[14px] transition-colors ${
                    active === link.slug
                      ? "bg-[var(--color-accent-glow)] font-semibold text-[var(--color-accent-soft)]"
                      : "text-[var(--color-fg)] hover:bg-[var(--color-panel-2)]"
                  }`}
                >
                  {isEs ? link.es : link.en}
                </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="landing-b-theme admin-shell min-h-screen">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-panel)]">
        <div className="flex h-14 items-center gap-3 px-4 lg:px-6">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={isEs ? "Menú del admin" : "Admin menu"}
            className="-ml-1 rounded-lg p-2 hover:bg-[var(--color-panel-2)] lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <Link href={`/${lang}/admin`} className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <Logo size={26} />
            <span>TS Admin</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:block">
              <ThemeToggle labels={theme} />
            </div>
            <LanguageSwitcher current={lang} />
            <a
              href={`/${lang}`}
              className="hidden h-8 items-center gap-1.5 rounded-full border border-[var(--color-border-strong)] px-3.5 text-[13px] font-medium hover:border-[var(--color-accent)] sm:inline-flex"
            >
              {isEs ? "Ver el sitio" : "View site"} <ExternalLink size={12} />
            </a>
          </div>
        </div>
        {open && <div className="max-h-[75vh] overflow-y-auto border-t border-[var(--color-border)] px-3 py-5 lg:hidden">{nav}</div>}
      </header>

      <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-[var(--color-border)] bg-[var(--color-panel)] px-3 py-6 lg:block">
          {nav}
        </aside>
        <div className="min-w-0">
          {access === "ok" ? children : <AccessNotice access={access} isEs={isEs} loginHref={`/${lang}/login?next=${encodeURIComponent(pathname)}`} />}
        </div>
      </div>
    </div>
  );
}

function AccessNotice({ access, isEs, loginHref }: { access: Access; isEs: boolean; loginHref: string }) {
  if (access === "checking") {
    return (
      <p role="status" className="px-6 py-16 text-[14px] text-[var(--color-fg-muted)]">
        {isEs ? "Comprobando tu acceso…" : "Checking your access…"}
      </p>
    );
  }
  const text = {
    anon: isEs ? "Inicia sesión para entrar al admin." : "Sign in to open the admin.",
    forbidden: isEs ? "Esta cuenta no tiene acceso de administrador. Entra con otra." : "This account has no admin access. Use another one.",
    error: isEs ? "No se pudo comprobar tu acceso. Recarga la página." : "Could not check your access. Reload the page.",
  }[access as "anon" | "forbidden" | "error"];
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <p className="text-[18px] font-semibold">{text}</p>
      {access !== "error" && (
        <a href={loginHref} className="mt-5 inline-flex h-10 items-center rounded-full bg-[var(--color-accent-solid)] px-5 text-[14px] font-semibold text-white hover:bg-[var(--color-accent-solid-hover)]">
          {isEs ? "Iniciar sesión" : "Sign in"}
        </a>
      )}
    </div>
  );
}
