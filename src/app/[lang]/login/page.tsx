import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { isLocale } from "@/content";
import { LoginForm } from "./LoginForm";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "es" ? "Iniciar sesión · TS" : "Sign in · TS",
    robots: { index: false },
  };
}

export default async function LoginPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const isEs = lang === "es";
  return (
    <div className="landing-b-theme flex min-h-screen flex-col">
      <header className="flex h-16 items-center justify-between px-5 sm:px-8">
        <Link href={`/${lang}`} className="flex items-center gap-2 text-[16px] font-semibold tracking-tight">
          <Logo size={28} />
          <span>TS</span>
        </Link>
        <LanguageSwitcher current={lang} />
      </header>
      <section className="flex flex-1 items-start justify-center px-5 pb-20 pt-[10vh]">
        <div className="w-full max-w-[420px] rounded-3xl border border-[var(--color-border)] bg-[var(--color-panel)] p-7 sm:p-9">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight">{isEs ? "Inicia sesión" : "Sign in"}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
            {isEs ? "Entra con Google o recibe un enlace en tu correo. No necesitas contraseña." : "Use Google or get a link by email. No password needed."}
          </p>
          <div className="mt-7">
            <Suspense fallback={null}>
              <LoginForm lang={lang} />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}
