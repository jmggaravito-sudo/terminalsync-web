"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Download, Search } from "lucide-react";
import type { Locale } from "@/content";
import { LandingBFooter } from "@/components/landing-b/LandingBFooter";

export interface LandingCase {
  id: string;
  categoryId: string;
  title: string;
  outcome: string;
  prompt: string;
}

export interface LandingCasesData {
  categories: { id: string; title: string }[];
  cases: LandingCase[];
  jobCategories: { id: string; label: string }[];
  jobs: { id: string; cat: string; t: string; d: string; cad: string; rep: string; steps: string[] }[];
}

type Tab = "cases" | "workflows";

export function LiveSearchCasesPage({ lang, data }: { lang: Locale; data: LandingCasesData }) {
  const isEs = lang === "es";
  const [tab, setTab] = useState<Tab>("cases");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const search = query.trim().toLocaleLowerCase(lang);

  const cases = useMemo(() => data.cases.filter((item) => {
    return (category === "all" || item.categoryId === category) &&
      (!search || `${item.title} ${item.outcome} ${item.prompt}`.toLocaleLowerCase(lang).includes(search));
  }), [category, data.cases, lang, search]);
  const jobs = useMemo(() => data.jobs.filter((item) => {
    return (category === "all" || item.cat === category) &&
      (!search || `${item.t} ${item.d} ${item.steps.join(" ")} ${item.rep}`.toLocaleLowerCase(lang).includes(search));
  }), [category, data.jobs, lang, search]);
  const filters = tab === "cases"
    ? data.categories.map((entry) => ({ id: entry.id, label: entry.title }))
    : data.jobCategories;
  const count = tab === "cases" ? cases.length : jobs.length;

  function setTabAndClear(next: Tab) {
    setTab(next);
    setCategory("all");
    setOpenId(null);
  }

  return (
    <div className="landing-b-theme min-h-screen">
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-10 md:px-8 md:pt-14">
        <Link href={`/${lang}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-accent)] hover:text-[var(--color-accent-soft)]">
          <span aria-hidden="true">←</span>{isEs ? "Volver al inicio" : "Back to home"}
        </Link>

        <header className="mb-8 mt-8 grid items-center gap-7 md:mb-10 md:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)] lg:gap-10">
          <div>
            <span className="inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-accent)]/12 px-3 py-1 text-xs font-semibold text-[var(--color-accent)]">
              {data.cases.length} {isEs ? "casos" : "use cases"} · {data.categories.length} {isEs ? "categorías" : "categories"}
            </span>
            <h1 className="mt-5 max-w-[17ch] text-balance text-left text-3xl font-semibold leading-[1.08] tracking-[-0.04em] md:text-5xl">
              {isEs ? "Ideas prácticas para hacer crecer tu negocio" : "Practical ideas to move your business forward"}
            </h1>
            <p className="mt-4 max-w-2xl text-left text-base leading-7 text-[var(--color-fg-muted)] md:text-lg">
              {isEs
                ? `Explora los ${data.cases.length} casos del catálogo de TerminalSync en ${data.categories.length} categorías de negocio. Abre un ejemplo y descarga TS para ponerlo en práctica.`
                : `Explore ${data.cases.length} TerminalSync use cases across ${data.categories.length} business categories. Open an example and download TS to put it to work.`}
            </p>
          </div>
          <div className="overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-panel)] p-1.5 shadow-[0_24px_60px_-36px_rgba(34,24,78,0.34)]">
            <Image
              src={isEs
                ? "/landing-b/assets/dashboard-workspaces-video-poster-es.png"
                : "/landing-b/assets/dashboard-workspaces-video-poster-en.png"}
              alt={isEs
                ? "Panel de TerminalSync con espacios de trabajo separados por cliente, proyecto y departamento."
                : "TerminalSync dashboard with workspaces separated by client, project and department."}
              width={1600}
              height={1273}
              priority
              sizes="(max-width: 1024px) 100vw, 44vw"
              className="aspect-[1.25] w-full rounded-[20px] object-cover"
            />
          </div>
        </header>

        <div className="mb-6 flex justify-center" role="tablist" aria-label={isEs ? "Tipo de contenido" : "Content type"}>
          <button type="button" role="tab" aria-selected={tab === "cases"} onClick={() => setTabAndClear("cases")}
            className={`min-h-11 rounded-l-full border px-5 text-sm font-semibold ${tab === "cases" ? "border-[var(--color-accent-solid)] bg-[var(--color-accent-solid)] text-white" : "border-[var(--color-border)] bg-[var(--color-panel)] text-[var(--color-accent)] hover:bg-[var(--color-panel-2)]"}`}>
            {isEs ? "Casos de uso" : "Use cases"} ({data.cases.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === "workflows"} onClick={() => setTabAndClear("workflows")}
            className={`min-h-11 rounded-r-full border border-l-0 px-5 text-sm font-semibold ${tab === "workflows" ? "border-[var(--color-accent-solid)] bg-[var(--color-accent-solid)] text-white" : "border-[var(--color-border)] bg-[var(--color-panel)] text-[var(--color-accent)] hover:bg-[var(--color-panel-2)]"}`}>
            {isEs ? "Flujos de trabajo" : "Workflows"} ({data.jobs.length})
          </button>
        </div>

        <section className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5 shadow-[0_8px_24px_-20px_rgba(22,24,29,.35)]" aria-label={isEs ? "Filtros" : "Filters"}>
          <label className="relative block">
            <span className="sr-only">{isEs ? "Buscar por palabra" : "Search by keyword"}</span>
            <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-fg-dim)]" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isEs ? "Busca un caso o resultado…" : "Search use cases or outcomes…"}
              className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] pl-10 pr-4 text-sm outline-none placeholder:text-[var(--color-fg-dim)] focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent-glow)]" />
          </label>
          <div className="mt-4 flex flex-wrap gap-2" aria-label={isEs ? "Categorías de negocio" : "Business categories"}>
            {filters.map((item) => <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => setCategory((current) => current === item.id ? "all" : item.id)}
              className={`rounded-full px-3.5 py-2 text-sm font-semibold ${category === item.id ? "bg-[var(--color-accent)]/12 text-[var(--color-accent)]" : "border border-[var(--color-border)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)]"}`}>
              {item.label}
            </button>)}
          </div>
        </section>

        <div className="mb-4 flex items-center justify-between gap-3 px-1">
          <p aria-live="polite" className="text-sm text-[var(--color-fg-muted)]">{count} {tab === "cases" ? (isEs ? "casos" : "cases") : (isEs ? "flujos" : "workflows")}</p>
          {tab === "cases" && <p className="text-right text-xs text-[var(--color-fg-muted)]">{isEs ? "Los casos de Búsqueda en vivo dependen de las herramientas activas en tu espacio de TS." : "Live Search cases depend on the tools enabled in your TS workspace."}</p>}
        </div>

        {tab === "cases" ? (
          cases.length ? <section className="grid gap-4 md:grid-cols-2" aria-label={isEs ? "Casos de uso para tu negocio" : "Business use cases"}>
            {cases.map((item, index) => {
              const group = data.categories.find((entry) => entry.id === item.categoryId);
              const open = openId === item.id;
              const panelId = `case-${item.id}`;
              return <article key={item.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5 shadow-[0_10px_28px_-24px_rgba(22,24,29,.42)] transition hover:border-[var(--color-accent)] md:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)]/12 font-mono text-sm font-semibold text-[var(--color-accent)]">{String(index + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <span className="inline-flex rounded-full bg-[var(--color-panel-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-accent)]">{group?.title}</span>
                    <h2 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em]">{item.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--color-fg-muted)]">{item.outcome}</p>
                  </div>
                </div>
                <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpenId(open ? null : item.id)}
                  className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-accent)] hover:bg-[var(--color-panel-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]">
                  {open ? (isEs ? "Ocultar ejemplo" : "Hide example") : (isEs ? "Ver ejemplo" : "See example")}<ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && <div id={panelId} className="mt-4 border-t border-[var(--color-border)] pt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-fg-muted)]">{isEs ? "Texto listo para usar" : "Ready-to-use text"}</p>
                  <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-[var(--color-border)] bg-[var(--color-panel-2)] p-4 text-[13px] leading-6 text-[var(--color-fg)]">{item.prompt}</pre>
                  <Link href="/api/download" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--color-accent-solid)] px-5 text-sm font-semibold text-white hover:bg-[var(--color-accent-solid-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]">
                    <Download size={16} />{isEs ? "Usar este caso · Descargar TS" : "Use this case · Download TS"}
                  </Link>
                </div>}
              </article>;
            })}
          </section> : <EmptyState lang={lang} />
        ) : (
          jobs.length ? <section className="grid gap-4 md:grid-cols-2" aria-label={isEs ? "Flujos de trabajo" : "Workflows"}>
            {jobs.map((item) => {
              const copy = item;
              const group = data.jobCategories.find((entry) => entry.id === item.cat);
              const open = openId === item.id;
              const panelId = `workflow-${item.id}`;
              return <article key={item.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5 shadow-[0_10px_28px_-24px_rgba(22,24,29,.42)] transition hover:border-[var(--color-accent)] md:p-6">
                <div className="flex items-start gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)]/12 font-mono text-sm font-semibold text-[var(--color-accent)]" aria-hidden="true">↻</span><div className="min-w-0"><span className="inline-flex rounded-full bg-[var(--color-panel-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-accent)]">{group?.label}</span><h2 className="mt-2 text-lg font-semibold leading-snug">{copy.t}</h2><p className="mt-2 text-sm leading-6 text-[var(--color-fg-muted)]">{copy.d}</p></div></div>
                <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpenId(open ? null : item.id)} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-accent)] hover:bg-[var(--color-panel-2)]">{open ? (isEs ? "Ocultar detalles" : "Hide details") : (isEs ? "Ver detalles" : "See details")}<ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} /></button>
                {open && <div id={panelId} className="mt-4 border-t border-[var(--color-border)] pt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-fg-muted)]">{isEs ? "Qué hace" : "What it does"}</p><ol className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-panel-2)] p-4">{copy.steps.map((step, i) => <li key={i} className="flex gap-3 text-sm leading-6 text-[var(--color-fg-muted)]"><span className="font-mono text-xs font-semibold text-[var(--color-accent)]">{i + 1}.</span>{step}</li>)}</ol><div className="mt-3 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-[var(--color-border)] p-3"><p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-fg-dim)]">{isEs ? "Frecuencia" : "Schedule"}</p><p className="mt-1 text-sm font-medium">{copy.cad}</p></div><div className="rounded-xl border border-[var(--color-border)] p-3"><p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-fg-dim)]">{isEs ? "Resultado" : "Outcome"}</p><p className="mt-1 text-sm leading-5 text-[var(--color-fg-muted)]">{copy.rep}</p></div></div></div>}
              </article>;
            })}
          </section> : <EmptyState lang={lang} />
        )}

        <section aria-label={isEs ? "Descargar TerminalSync" : "Download TerminalSync"} className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-6 text-center shadow-[0_8px_24px_-20px_rgba(22,24,29,.35)] sm:flex-row sm:text-left">
          <div><p className="font-semibold">{isEs ? "Llévalo a tu espacio de trabajo" : "Use it in your workspace"}</p><p className="mt-1 text-sm text-[var(--color-fg-muted)]">{isEs ? "Descarga TS para organizar tus proyectos." : "Download TS to organize your projects."}</p></div>
          <Link href="/api/download" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-accent-solid)] px-5 text-sm font-semibold text-white hover:bg-[var(--color-accent-solid-hover)]"><Download size={16} />{isEs ? "Descargar TS" : "Download TS"}</Link>
        </section>
      </div>
      <LandingBFooter lang={lang} />
    </div>
  );
}

function EmptyState({ lang }: { lang: Locale }) {
  return <p className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-10 text-center text-[var(--color-fg-muted)]">{lang === "es" ? "No encontramos resultados con esos filtros." : "No results match those filters."}</p>;
}
