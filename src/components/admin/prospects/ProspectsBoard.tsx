"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { BusinessLead, BusinessLeadStatus } from "@/lib/businessLeads/types";
import type { Lead, OpStatus, ReviewStatus } from "@/lib/outreach/types";
import { bogotaDay, PAGE_SIZE, PROSPECT_SOURCES, toProspectTab, type ProspectTab } from "@/lib/prospects/query";
import type { ProspectsSummary } from "@/lib/prospects/summary";
import { authedFetch } from "@/lib/supabase/browser";
import { CompanyDetail } from "./CompanyDetail";
import { CreatorDetail } from "./CreatorDetail";
import { buttonCls, inputCls, Tag } from "./ui";

type Prospect = Lead | BusinessLead;

interface ListResponse {
  items: Prospect[];
  total: number;
  counts: Record<string, number>;
  lead: Prospect | null;
}

const STATUS_LABELS: Record<string, { es: string; en: string }> = {
  pendiente: { es: "Pendientes", en: "Pending" },
  enviado: { es: "Enviados", en: "Sent" },
  respondio: { es: "Respondieron", en: "Replied" },
  nuevo: { es: "Nuevas", en: "New" },
  contactado: { es: "Contactadas", en: "Contacted" },
  agendado: { es: "Agendadas", en: "Booked" },
  cliente: { es: "Clientes", en: "Customers" },
  descartado: { es: "Descartados", en: "Discarded" },
};

function dayLabel(day: string, today: string, isEs: boolean): string {
  if (day === today) return isEs ? "Hoy" : "Today";
  if (day === bogotaDay(new Date(`${today}T12:00:00-05:00`).getTime() - 86400_000)) return isEs ? "Ayer" : "Yesterday";
  return new Date(`${day}T12:00:00-05:00`).toLocaleDateString(isEs ? "es-CO" : "en-US", { day: "numeric", month: "short", timeZone: "America/Bogota" });
}

async function readJson<T>(res: Response): Promise<T> {
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`);
  return json;
}

/** /admin/ops: what the daily discovery found, one list for creators and one
 *  for companies, filtered by the day and the search that brought them. All
 *  filters live in the URL, so a view can be bookmarked or shared. */
export function ProspectsBoard({ isEs }: { isEs: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const tab = toProspectTab(search.get("tab"));
  const { statuses } = PROSPECT_SOURCES[tab];
  const requested = search.get("status");
  const status = requested && statuses.includes(requested) ? requested : statuses[0];
  const day = search.get("day") ?? "";
  const keyword = search.get("keyword") ?? "";
  const niche = search.get("niche") ?? "";
  const sort = search.get("sort") ?? "";
  const page = Math.max(0, Math.trunc(Number(search.get("page")) || 0));
  const leadId = search.get("lead") ?? "";

  const [summary, setSummary] = useState<ProspectsSummary | null>(null);
  const [list, setList] = useState<ListResponse | null>(null);
  const [selected, setSelected] = useState<Prospect | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const latest = useRef(0);

  const setParams = useCallback(
    (changes: Record<string, string>) => {
      const next = new URLSearchParams(search.toString());
      if (!("page" in changes)) next.delete("page");
      next.delete("lead");
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
    },
    [pathname, router, search],
  );

  const loadSummary = useCallback(() => {
    authedFetch("/api/admin/prospects/summary", { cache: "no-store" })
      .then((res) => readJson<ProspectsSummary>(res))
      .then(setSummary)
      .catch((e: Error) => setError(e.message));
  }, []);

  const loadList = useCallback(async () => {
    const request = ++latest.current;
    const params = new URLSearchParams({ tab, status, page: String(page) });
    for (const [key, value] of Object.entries({ day, keyword, niche, sort, lead: leadId })) if (value) params.set(key, value);
    try {
      const data = await readJson<ListResponse>(await authedFetch(`/api/admin/prospects?${params}`, { cache: "no-store" }));
      if (request !== latest.current) return;
      setList(data);
      setError(null);
      setSelected((current) => data.lead ?? data.items.find((item) => item.id === current?.id) ?? null);
    } catch (e) {
      if (request === latest.current) setError(e instanceof Error ? e.message : "Error");
    }
  }, [tab, status, page, day, keyword, niche, sort, leadId]);

  useEffect(loadSummary, [loadSummary]);
  useEffect(() => {
    setList(null);
    void loadList();
  }, [loadList]);

  async function save(url: string, body: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      const res = await readJson<{ replyBridge?: { status: string } }>(await authedFetch(url, { method: "POST", body: JSON.stringify(body) }));
      await loadList();
      if (res.replyBridge?.status === "not_configured") {
        setError(isEs ? "Quedó guardado aquí. No se avisó a GHL ni a Telegram porque falta configurar ese enlace." : "Saved here. GHL and Telegram were not notified because that link is not set up.");
      }
    } catch (e) {
      setError(`${isEs ? "No se pudo guardar" : "Could not save"}: ${e instanceof Error ? e.message : "Error"}`);
      await loadList();
    } finally {
      setSaving(false);
    }
  }

  const info = summary?.[tab];
  const run = info?.days.find((d) => d.day === day);
  const keywords = run?.keywords ?? [];
  const tabs: { key: ProspectTab; label: string; hint: string }[] = [
    { key: "creadores", label: isEs ? "Creadores" : "Creators", hint: "YouTube, Facebook, Reddit" },
    { key: "empresas", label: isEs ? "Empresas" : "Companies", hint: isEs ? "Buscan software o IA" : "Looking for software or AI" },
  ];
  const pages = list ? Math.ceil(list.total / PAGE_SIZE) : 0;

  return (
    <section className="px-4 py-8 lg:px-8">
      <h1 className="text-[26px] font-semibold tracking-tight">{isEs ? "Prospectos" : "Prospects"}</h1>
      <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
        {isEs ? "Lo que encuentra la búsqueda diaria de las 10:00. Revisa, ajusta el mensaje y contacta." : "What the daily 10:00 search finds. Review, adjust the message and reach out."}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:max-w-3xl">
        {tabs.map((item) => {
          const days = summary?.[item.key].days;
          const today = days?.find((d) => d.day === summary?.today)?.count ?? 0;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={tab === item.key}
              onClick={() => router.replace(`${pathname}?tab=${item.key}`, { scroll: false })}
              className={`rounded-2xl border bg-[var(--color-panel)] p-4 text-left transition-colors ${
                tab === item.key ? "border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]" : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
              }`}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-[16px] font-semibold">{item.label}</span>
                <span className="text-[13px] text-[var(--color-fg-muted)]">{item.hint}</span>
              </span>
              <span className="mt-2 block text-[13px] text-[var(--color-fg-muted)]">
                {summary ? (
                  <>
                    <strong className="text-[22px] font-semibold text-[var(--color-fg)]">{today}</strong> {isEs ? "hoy" : "today"} · {summary[item.key].waiting.toLocaleString(isEs ? "es-CO" : "en-US")} {isEs ? "por contactar" : "to contact"}
                  </>
                ) : (
                  "…"
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1" role="group" aria-label={isEs ? "Día de la búsqueda" : "Search day"}>
        <DayChip active={!day} onClick={() => setParams({ day: "", keyword: "" })}>{isEs ? "Todos los días" : "All days"}</DayChip>
        {info?.days.map((d) => (
          <DayChip key={d.day} active={day === d.day} onClick={() => setParams({ day: d.day, keyword: "" })}>
            {dayLabel(d.day, summary!.today, isEs)} <span className="opacity-70">{d.count}</span>
          </DayChip>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {day && (
          <select aria-label={isEs ? "Búsqueda" : "Search"} className={`${inputCls} max-w-full`} value={keyword} onChange={(e) => setParams({ keyword: e.target.value })}>
            <option value="">{isEs ? "Todas las búsquedas del día" : "Every search that day"}</option>
            {keywords.map((k) => (
              <option key={k.keyword} value={k.keyword}>{k.keyword} ({k.count})</option>
            ))}
          </select>
        )}
        <select aria-label={isEs ? "Nicho" : "Niche"} className={`${inputCls} max-w-full`} value={niche} onChange={(e) => setParams({ niche: e.target.value })}>
          <option value="">{isEs ? "Todos los nichos" : "All niches"}</option>
          {niche && !info?.niches.includes(niche) && <option value={niche}>{niche}</option>}
          {info?.niches.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        {tab === "creadores" && (
          <select aria-label={isEs ? "Orden" : "Order"} className={inputCls} value={sort} onChange={(e) => setParams({ sort: e.target.value })}>
            <option value="">{isEs ? "Más recientes primero" : "Newest first"}</option>
            <option value="audiencia">{isEs ? "Más seguidores primero" : "Most followers first"}</option>
          </select>
        )}
        {tab === "empresas" && (
          <MapsSearch
            isEs={isEs}
            onDone={() => {
              loadSummary();
              void loadList();
            }}
          />
        )}
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-[13px] text-red-300">{error}</p>}

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className={`overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] ${selected ? "hidden xl:block" : ""}`}>
          <div className="flex gap-1 overflow-x-auto border-b border-[var(--color-border)] px-2 pt-2">
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => setParams({ status: s })}
                className={`shrink-0 border-b-2 px-3 pb-2.5 pt-1.5 text-[13px] ${status === s ? "border-[var(--color-accent)] font-semibold" : "border-transparent text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"}`}
              >
                {isEs ? (tab === "empresas" && s === "descartado" ? "Descartadas" : STATUS_LABELS[s].es) : STATUS_LABELS[s].en} <span className="tabular-nums opacity-70">{list?.counts[s] ?? ""}</span>
              </button>
            ))}
          </div>

          {!list && !error && <p role="status" className="px-5 py-12 text-center text-[14px] text-[var(--color-fg-muted)]">{isEs ? "Cargando…" : "Loading…"}</p>}
          {list?.items.length === 0 && (
            <p className="px-5 py-12 text-center text-[14px] text-[var(--color-fg-muted)]">
              {isEs ? "No hay prospectos con estos filtros. Prueba otro día u otro nicho." : "No prospects match these filters. Try another day or niche."}
            </p>
          )}
          <ul>
            {list?.items.map((item) => (
              <li key={item.id} className="border-b border-[var(--color-border)] last:border-0">
                <button
                  type="button"
                  aria-pressed={selected?.id === item.id}
                  onClick={() => setSelected(item)}
                  className={`block w-full px-5 py-3.5 text-left transition-colors ${selected?.id === item.id ? "bg-[var(--color-accent-glow)]" : "hover:bg-[var(--color-panel-2)]"}`}
                >
                  <Row item={item} tab={tab} isEs={isEs} />
                </button>
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--color-border)] px-4 py-3 text-[13px] text-[var(--color-fg-muted)]">
              <button type="button" className={buttonCls()} disabled={page === 0} onClick={() => setParams({ page: page > 1 ? String(page - 1) : "" })}>{isEs ? "Anterior" : "Previous"}</button>
              <span>{isEs ? `Página ${page + 1} de ${pages}` : `Page ${page + 1} of ${pages}`}</span>
              <button type="button" className={buttonCls()} disabled={page + 1 >= pages} onClick={() => setParams({ page: String(page + 1) })}>{isEs ? "Siguiente" : "Next"}</button>
            </div>
          )}
        </div>

        <div className={`rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5 xl:sticky xl:top-[4.5rem] xl:max-h-[calc(100vh-5.5rem)] xl:overflow-y-auto ${selected ? "" : "hidden xl:block"}`}>
          {selected ? (
            <>
              <button type="button" className={`${buttonCls("quiet")} -ml-2 mb-2 xl:hidden`} onClick={() => setSelected(null)}>← {isEs ? "Volver a la lista" : "Back to the list"}</button>
              {tab === "creadores" ? (
                <CreatorDetail
                  key={selected.id}
                  lead={selected as Lead}
                  isEs={isEs}
                  saving={saving}
                  onReview={(review: ReviewStatus) => void save("/api/outreach/review", { id: selected.id, status: review })}
                  onStatus={(next: OpStatus, message) => void save("/api/outreach/update", { id: selected.id, op_status: next, op_last_message: message })}
                />
              ) : (
                <CompanyDetail
                  key={selected.id}
                  lead={selected as BusinessLead}
                  isEs={isEs}
                  saving={saving}
                  onSave={(next: BusinessLeadStatus, notes) => void save("/api/business-leads/update", { id: selected.id, status: next, notes })}
                />
              )}
            </>
          ) : (
            <p className="py-16 text-center text-[14px] text-[var(--color-fg-muted)]">{isEs ? "Elige un prospecto para ver sus datos y el mensaje." : "Pick a prospect to see its details and message."}</p>
          )}
        </div>
      </div>
    </section>
  );
}

function DayChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-9 shrink-0 rounded-full border px-3.5 text-[13px] tabular-nums transition-colors ${
        active ? "border-[var(--color-accent-solid)] bg-[var(--color-accent-solid)] font-semibold text-white" : "border-[var(--color-border-strong)] bg-[var(--color-panel)] hover:border-[var(--color-accent)]"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ item, tab, isEs }: { item: Prospect; tab: ProspectTab; isEs: boolean }) {
  const found = item.discovered_at
    ? new Date(item.discovered_at).toLocaleDateString(isEs ? "es-CO" : "en-US", { day: "numeric", month: "short", timeZone: "America/Bogota" })
    : "";
  const creator = tab === "creadores" ? (item as Lead) : null;
  const company = creator ? null : (item as BusinessLead);
  return (
    <>
      <span className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-[14px] font-semibold">{item.name || creator?.handle}</span>
        <span className="shrink-0 text-[12px] tabular-nums text-[var(--color-fg-muted)]">
          {creator ? [creator.platform, creator.subscribers != null && Intl.NumberFormat(isEs ? "es-CO" : "en-US", { notation: "compact" }).format(creator.subscribers)].filter(Boolean).join(" · ") : [company?.city, company?.country].filter(Boolean).join(", ")}
        </span>
      </span>
      {company?.notes && <span className="mt-1 line-clamp-2 block text-[13px] text-[var(--color-fg-muted)]">{company.notes.replace(/^\[[^\]]*\]\s*/, "")}</span>}
      <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {creator && creator.status !== "pending" && <Tag tone={creator.status === "qualified" ? "ok" : "no"}>{creator.status === "qualified" ? (isEs ? "Aprobado" : "Approved") : isEs ? "Rechazado" : "Rejected"}</Tag>}
        {item.niche && <Tag>{item.niche}</Tag>}
        {item.source_keyword && <Tag>{item.source_keyword}</Tag>}
        <span className="text-[12px] text-[var(--color-fg-muted)]">{found}</span>
      </span>
    </>
  );
}

function MapsSearch({ isEs, onDone }: { isEs: boolean; onDone: () => void }) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim() || busy) return;
    setBusy(true);
    setResult(null);
    try {
      const { ingest } = await readJson<{ ingest: { inserted?: number; skipped?: number } }>(
        await authedFetch("/api/business-leads/search", { method: "POST", body: JSON.stringify({ query: query.trim() }) }),
      );
      setResult(isEs ? `${ingest.inserted ?? 0} nuevas, ${ingest.skipped ?? 0} repetidas` : `${ingest.inserted ?? 0} new, ${ingest.skipped ?? 0} repeated`);
      setQuery("");
      onDone();
    } catch (err) {
      setResult(`${isEs ? "No se pudo buscar" : "Search failed"}: ${err instanceof Error ? err.message : "Error"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <input
        aria-label={isEs ? "Buscar negocios en Google Maps" : "Search businesses on Google Maps"}
        className={`${inputCls} w-72 max-w-full`}
        placeholder={isEs ? "Buscar en Maps: dentistas en Bogotá" : "Search Maps: dentists in Bogotá"}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" className={buttonCls()} disabled={busy || !query.trim()}>{busy ? (isEs ? "Buscando…" : "Searching…") : isEs ? "Buscar" : "Search"}</button>
      {result && <span role="status" className="text-[13px] text-[var(--color-fg-muted)]">{result}</span>}
    </form>
  );
}
