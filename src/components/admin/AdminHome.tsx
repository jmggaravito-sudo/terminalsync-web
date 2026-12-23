"use client";

import Link from "next/link";
import type { ProspectsSummary } from "@/lib/prospects/summary";
import { useAdminData } from "./AdminData";
import { ADMIN_NAV } from "./adminNav";

const DESCRIPTIONS: Record<string, { es: string; en: string }> = {
  "ops/redes": { es: "Los perfiles desde los que escribes a los prospectos.", en: "The profiles you write to prospects from." },
  crm: { es: "Frappe: el seguimiento de quienes ya respondieron.", en: "Frappe: follow-up of those who already replied." },
  "ops/filtros": { es: "Qué busca Treg cada día, qué guarda y qué descarta.", en: "What Treg searches every day, what it keeps and what it drops." },
  "launch-metrics": { es: "Registros, suscripciones y qué IA conecta la gente.", en: "Sign-ups, subscriptions and which AI people connect." },
  soporte: { es: "Conversaciones del asistente y sus correcciones.", en: "Assistant conversations and corrections." },
  "ops/feedback": { es: "Lo que piden y reportan los usuarios.", en: "What users ask for and report." },
  comp: { es: "Dar o quitar planes gratis.", en: "Grant or revoke free plans." },
  mercadopago: { es: "Planes de cobro en pesos colombianos.", en: "Billing plans in Colombian pesos." },
  integraciones: { es: "Pedir, revisar y supervisar conectores.", en: "Request, review and supervise connectors." },
  "integraciones/por-pais": { es: "Qué conectores sirven en cada país.", en: "Which connectors work in each country." },
  "ai-center": { es: "Proveedores, modelos y dónde se publican.", en: "Providers, models and where they are published." },
  automatizaciones: { es: "Estado de los flujos de n8n y arreglos propuestos.", en: "n8n flow status and proposed fixes." },
  "ops/reports": { es: "Resumen diario del uso de la app.", en: "Daily summary of app usage." },
};

export function AdminHome({ lang }: { lang: string }) {
  const isEs = lang === "es";
  const { data, error } = useAdminData<ProspectsSummary>("/api/admin/prospects/summary", isEs);
  const base = `/${lang}/admin`;
  const boards = [
    { key: "creadores" as const, label: isEs ? "Creadores nuevos hoy" : "New creators today" },
    { key: "empresas" as const, label: isEs ? "Empresas nuevas hoy" : "New companies today" },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-[26px] font-semibold tracking-tight">{isEs ? "Hoy" : "Today"}</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {boards.map(({ key, label }) => {
          const today = data?.[key].days.find((d) => d.day === data.today);
          return (
            <Link
              key={key}
              href={`${base}/ops?tab=${key}${today ? `&day=${data!.today}` : ""}`}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5 transition-colors hover:border-[var(--color-accent)]"
            >
              <p className="text-[14px] text-[var(--color-fg-muted)]">{label}</p>
              <p className="mt-1 text-[36px] font-semibold leading-tight tracking-tight">{data ? (today?.count ?? 0) : "…"}</p>
              <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
                {data && `${data[key].waiting.toLocaleString(isEs ? "es-CO" : "en-US")} ${isEs ? "por contactar en total" : "to contact in total"}`}
              </p>
            </Link>
          );
        })}
      </div>
      {error && <p role="alert" className="mt-3 text-[13px] text-red-300">{error}</p>}

      {ADMIN_NAV.map((group) => (
        <div key={group.es} className="mt-10">
          <h2 className="text-[16px] font-semibold">{isEs ? group.es : group.en}</h2>
          <ul className="mt-3 divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]">
            {group.links.filter((link) => link.slug in DESCRIPTIONS).map((link) => (
              <li key={link.slug}>
                <Link href={link.url ?? `${base}/${link.slug}`} {...(link.url ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex flex-col gap-0.5 px-5 py-3.5 hover:bg-[var(--color-panel-2)] sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="shrink-0 text-[14px] font-semibold sm:w-52">{isEs ? link.es : link.en}</span>
                  <span className="text-[13px] text-[var(--color-fg-muted)]">{isEs ? DESCRIPTIONS[link.slug].es : DESCRIPTIONS[link.slug].en}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
