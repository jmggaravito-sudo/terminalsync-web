"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { BusinessLead, BusinessLeadStatus } from "@/lib/businessLeads/types";
import type { AffiliateProgress } from "@/lib/affiliates/invite";
import type { Lead, OpStatus } from "@/lib/outreach/types";
import { bogotaDay, FOLLOWUP_VIEW, PAGE_SIZE, PROSPECT_SOURCES, QUEUE_VIEW, toProspectTab, type ProspectTab } from "@/lib/prospects/query";
import type { Sender, SenderAccount } from "@/lib/prospects/accounts";
import { isPostUrl, type Channel, type ProspectContact } from "@/lib/prospects/contacts";
import { draftChannel, needsMessage, type ProspectDraft } from "@/lib/prospects/drafts";
import { FOLLOWUP_DAYS, followUpDue, MAX_FOLLOWUPS, messageDue } from "@/lib/prospects/followUps";
import { parseTregNote } from "@/lib/prospects/tregNote";
import type { ProspectsSummary } from "@/lib/prospects/summary";
import { authedFetch } from "@/lib/supabase/browser";
import { CrmLine } from "./CrmLine";
import { Composer, type ComposerActions } from "./Composer";
import { contactSummary, type RecordContact } from "./ContactLog";
import { CompanyDetail } from "./CompanyDetail";
import { CreatorDetail } from "./CreatorDetail";
import { buttonCls, inputCls, SafeLink, Tag } from "./ui";

type Prospect = Lead | BusinessLead;

interface CrmState {
  prospect_id: string;
  url: string | null;
  synced_until: string | null;
}

interface ListResponse {
  items: Prospect[];
  contacts: ProspectContact[];
  drafts: ProspectDraft[];
  /** null when the CRM is not connected. */
  crm: CrmState[] | null;
  affiliates: AffiliateProgress[];
  total: number;
  counts: Record<string, number>;
  lead: Prospect | null;
}

const STATUS_LABELS: Record<string, { es: string; en: string }> = {
  por_enviar: { es: "Por enviar", en: "To send" },
  seguimiento: { es: "Toca hacer seguimiento", en: "Follow up" },
  pendiente: { es: "Pendientes", en: "Pending" },
  enviado: { es: "Enviados", en: "Sent" },
  respondio: { es: "Respondieron", en: "Replied" },
  nuevo: { es: "Nuevas", en: "New" },
  contactado: { es: "Contactadas", en: "Contacted" },
  agendado: { es: "Agendadas", en: "Booked" },
  cliente: { es: "Clientes", en: "Customers" },
  espera_windows: { es: "Esperan Windows", en: "Waiting for Windows" },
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
  const views = [statuses[0], QUEUE_VIEW, FOLLOWUP_VIEW, ...statuses.slice(1)];
  const status = requested && views.includes(requested) ? requested : statuses[0];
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
  const [notice, setNotice] = useState<string | null>(null);
  const [writing, setWriting] = useState<string[]>([]);
  const [accounts, setAccounts] = useState<SenderAccount[] | null>(null);
  const [accountsError, setAccountsError] = useState<string | null>(null);
  const latest = useRef(0);
  const asked = useRef(new Set<string>());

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
    authedFetch("/api/admin/prospects/accounts", { cache: "no-store" })
      .then((res) => readJson<{ accounts: SenderAccount[] }>(res))
      .then((data) => setAccounts(data.accounts))
      .catch((e: Error) => setAccountsError(e.message));
  }, []);
  useEffect(() => {
    setList(null);
    void loadList();
  }, [loadList]);

  async function save(url: string, body: Record<string, unknown>) {
    setSaving(true);
    setError(null);
    try {
      const res = await readJson<{ status?: string }>(await authedFetch(url, { method: "POST", body: JSON.stringify(body) }));
      // A new contact can move the prospect to another tab: follow it there.
      if (res.status && res.status !== status) setParams({ status: res.status, lead: String(body.id) });
      else await loadList();
      loadSummary();
    } catch (e) {
      const reason = e instanceof Error ? e.message : "Error";
      await loadList();
      setError(
        reason === "already_recorded"
          ? isEs ? "Ese mismo mensaje ya está registrado para este prospecto." : "That same message is already recorded for this prospect."
          : `${isEs ? "No se pudo guardar" : "Could not save"}: ${reason}`,
      );
    } finally {
      setSaving(false);
    }
  }

  const contactsOf = (id: Prospect["id"]) => list?.contacts.filter((c) => c.prospect_id === String(id)) ?? [];
  const draftOf = (id: Prospect["id"]) => list?.drafts.find((d) => d.prospect_id === String(id)) ?? null;
  const record: RecordContact = (contact) => selected && void save("/api/admin/prospects/contacts", { tab, id: selected.id, ...contact });

  const statusOf = (item: Prospect) => (tab === "creadores" ? (item as Lead).op_status : (item as BusinessLead).status);

  /** Which follow-up this prospect is due, unless they are already an affiliate. */
  const followUpOf = (item: Prospect) => (list?.affiliates.some((a) => a.prospect_id === String(item.id)) ? null : followUpDue(statusOf(item), contactsOf(item.id), Date.now()));

  const putDrafts = useCallback((drafts: ProspectDraft[]) => {
    const ids = new Set(drafts.map((d) => d.prospect_id));
    setList((current) => current && { ...current, drafts: [...current.drafts.filter((d) => !ids.has(d.prospect_id)), ...drafts] });
  }, []);

  const write = useCallback(
    async (ids: string[], rewrite?: { channel: Channel; sender: Sender }) => {
      setWriting((current) => [...current, ...ids]);
      try {
        const res = await authedFetch("/api/admin/prospects/drafts", { method: "POST", body: JSON.stringify({ tab, ids, ...(rewrite ? { rewrite: true, ...rewrite } : {}) }) });
        const { drafts, failed } = await readJson<{ drafts: ProspectDraft[]; failed: number }>(res);
        putDrafts(drafts);
        if (failed > 0) setError(isEs ? `La IA no pudo escribir ${failed} de las respuestas. Usa "Sugerir con IA" para intentarlo otra vez.` : `The AI could not write ${failed} of the replies. Use "Suggest with AI" to try again.`);
        return true;
      } catch (e) {
        setError(`${isEs ? "La IA no pudo escribir las respuestas" : "The AI could not write the replies"}: ${e instanceof Error ? e.message : "Error"}`);
        return false;
      } finally {
        setWriting((current) => current.filter((id) => !ids.includes(id)));
      }
    },
    [tab, isEs, putDrafts],
  );

  // Every prospect on screen that needs a message gets one, five at a time.
  // Each is asked for once: a failure waits for JM to press the button.
  useEffect(() => {
    if (!list || writing.length > 0) return;
    const next = list.items
      .filter((item) => {
        const id = String(item.id);
        const history = list.contacts.filter((c) => c.prospect_id === id);
        const state = tab === "creadores" ? (item as Lead).op_status : (item as BusinessLead).status;
        return !asked.current.has(`${tab}:${id}:${history.length}`) && !list.drafts.some((d) => d.prospect_id === id) && messageDue(state, history, Date.now()) && !(history.length > 0 && history[0].direction === "enviado" && list.affiliates.some((a) => a.prospect_id === id));
      })
      .slice(0, 5);
    if (next.length === 0) return;
    for (const item of next) asked.current.add(`${tab}:${item.id}:${list.contacts.filter((c) => c.prospect_id === String(item.id)).length}`);
    void write(next.map((item) => String(item.id)));
  }, [list, tab, write, writing]);

  async function saveDraft(id: string, draft: Parameters<ComposerActions["save"]>[0]) {
    setSaving(true);
    try {
      const res = await authedFetch("/api/admin/prospects/drafts", { method: "PUT", body: JSON.stringify({ tab, id, ...draft }) });
      const saved = await readJson<{ draft: ProspectDraft }>(res);
      putDrafts([saved.draft]);
      setError(null);
      setNotice(draft.state === "por_enviar" ? (isEs ? "Aprobado. El mensaje quedó en Por enviar." : "Approved. The message is in To send.") : null);
      // Approving or taking back a message moves it between views.
      if (draft.state === "por_enviar" || status === QUEUE_VIEW) await loadList();
    } catch (e) {
      setError(`${isEs ? "No se pudo guardar" : "Could not save"}: ${e instanceof Error ? e.message : "Error"}`);
    } finally {
      setSaving(false);
    }
  }

  const composerActions = (id: string): ComposerActions => ({
    save: (draft) => void saveDraft(id, draft),
    rewrite: (as) => void write([id], as),
    sent: (contact) => void save("/api/admin/prospects/contacts", { tab, id, direction: "enviado", ...contact }),
  });

  const info = summary?.[tab];
  const run = info?.days.find((d) => d.day === day);
  const keywords = run?.keywords ?? [];
  const tabs: { key: ProspectTab; label: string; hint: string }[] = [
    { key: "creadores", label: isEs ? "Creadores" : "Creators", hint: "YouTube" },
    { key: "empresas", label: isEs ? "Empresas" : "Companies", hint: isEs ? "Buscan software o IA" : "Looking for software or AI" },
  ];
  const pages = list ? Math.ceil(list.total / PAGE_SIZE) : 0;

  return (
    <section className="px-4 py-8 lg:px-8">
      <h1 className="text-[26px] font-semibold tracking-tight">{isEs ? "Prospectos" : "Prospects"}</h1>
      <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
        {isEs ? "Lo que encuentra Treg en la búsqueda diaria de las 10:00. La IA escribe la respuesta, tú la ajustas y la envías." : "What Treg finds in the daily 10:00 search. The AI writes the reply, you adjust it and send it."}
      </p>
      <CrmLine isEs={isEs} contacts={list?.contacts ?? null} />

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
      </div>

      {notice && (
        <p role="status" className="mt-4 rounded-xl bg-emerald-500/15 px-4 py-3 text-[13px] text-emerald-300">
          {notice}
        </p>
      )}
      {accountsError && <p role="alert" className="mt-4 text-[13px] text-red-300">{isEs ? "No se pudieron cargar tus redes" : "Could not load your networks"}: {accountsError}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-[13px] text-red-300">{error}</p>}

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className={`overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] ${selected ? "hidden xl:block" : ""}`}>
          <div className="flex gap-1 overflow-x-auto border-b border-[var(--color-border)] px-2 pt-2">
            {views.map((s) => (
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
              {status === QUEUE_VIEW ? (isEs ? "No hay mensajes por enviar. Los que apruebes con el botón Enviar aparecen aquí." : "Nothing to send. Messages you approve with Send show up here.") : status === FOLLOWUP_VIEW ? (isEs ? "Nadie necesita seguimiento hoy." : "Nobody needs a follow-up today.") : isEs ? "No hay prospectos con estos filtros. Prueba otro día u otro nicho." : "No prospects match these filters. Try another day or niche."}
            </p>
          )}
          {status === QUEUE_VIEW && list && list.items.length > 0 && (
            <p className="border-b border-[var(--color-border)] bg-[var(--color-panel-2)] px-5 py-3 text-[13px]">
              {isEs ? "Tú ya aprobaste estos mensajes. Pídele a Claude en tu Chrome que los envíe, o envíalos tú con \"Copiar y abrir el post\"." : "You approved these messages. Ask Claude in your Chrome to send them, or do it yourself with \"Copy and open the post\"."}
            </p>
          )}
          {status === FOLLOWUP_VIEW && (
            <p className="border-b border-[var(--color-border)] bg-[var(--color-panel-2)] px-5 py-3 text-[13px]">
              {isEs ? `Llevan ${FOLLOWUP_DAYS} días o más sin responder a un mensaje privado. Cada uno recibe máximo ${MAX_FOLLOWUPS} seguimientos. Los comentarios públicos no entran.` : `They have not answered a private message in ${FOLLOWUP_DAYS} days or more. Each one gets at most ${MAX_FOLLOWUPS} follow-ups. Public comments are left out.`}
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
                  <Row item={item} tab={tab} isEs={isEs} contacts={contactsOf(item.id)} />
                </button>
                <Origin item={item} tab={tab} isEs={isEs} />
                {(needsMessage(statusOf(item), contactsOf(item.id)) || followUpOf(item) !== null || draftOf(item.id)?.state === "por_enviar") && (
                  <div className="px-5 pb-5">
                    {followUpOf(item) !== null && (
                      <p className="mt-1 text-[13px] font-medium">{isEs ? `Seguimiento ${followUpOf(item)} de ${MAX_FOLLOWUPS}` : `Follow-up ${followUpOf(item)} of ${MAX_FOLLOWUPS}`}</p>
                    )}
                    <Composer
                      draft={draftOf(item.id)}
                      fallbackChannel={draftChannel(tab, item, contactsOf(item.id))}
                      url={tab === "creadores" ? ((item as Lead).source_url ?? (item as Lead).profile_url) : (item as BusinessLead).google_maps_url}
                      accounts={accounts}
                      writing={writing.includes(String(item.id))}
                      saving={saving}
                      isEs={isEs}
                      actions={composerActions(String(item.id))}
                    />
                  </div>
                )}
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
                  affiliate={list?.affiliates.find((a) => a.prospect_id === String(selected.id)) ?? null}
                  onStatus={(next: OpStatus) => void save("/api/outreach/update", { id: selected.id, op_status: next })}
                  contacts={contactsOf(selected.id)}
                  onRecord={record}
                />
              ) : (
                <CompanyDetail
                  key={selected.id}
                  lead={selected as BusinessLead}
                  isEs={isEs}
                  saving={saving}
                  onSave={(next: BusinessLeadStatus, notes) => void save("/api/business-leads/update", { id: selected.id, status: next, notes })}
                  contacts={contactsOf(selected.id)}
                  onRecord={record}
                />
              )}
              {list?.crm && (
                <CrmStatus
                  contacts={contactsOf(selected.id)}
                  state={list.crm.find((c) => c.prospect_id === String(selected.id)) ?? null}
                  isEs={isEs}
                  saving={saving}
                  onRetry={() => void save("/api/admin/prospects/crm", { tab, id: selected.id })}
                />
              )}
            </>
          ) : (
            <p className="py-16 text-center text-[14px] text-[var(--color-fg-muted)]">{isEs ? "Elige un prospecto para ver sus datos y el historial." : "Pick a prospect to see its details and history."}</p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Whether someone who replied is in the CRM with the whole conversation. */
function CrmStatus({ contacts, state, isEs, saving, onRetry }: { contacts: ProspectContact[]; state: CrmState | null; isEs: boolean; saving: boolean; onRetry: () => void }) {
  if (!contacts.some((c) => c.direction === "respuesta")) return null;
  const done = Boolean(state?.synced_until) && new Date(state!.synced_until!) >= new Date(contacts[0].happened_at);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-3 text-[13px]">
      <Tag tone={done ? "ok" : "wait"}>{done ? (isEs ? "En el CRM" : "In the CRM") : isEs ? "Falta pasarlo al CRM" : "Not in the CRM yet"}</Tag>
      {state?.url && <SafeLink href={state.url}>{isEs ? "Abrir en el CRM" : "Open in the CRM"}</SafeLink>}
      {!done && (
        <button type="button" className={buttonCls()} disabled={saving} onClick={onRetry}>{isEs ? "Pasar ahora" : "Send now"}</button>
      )}
    </div>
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

/** Outside the row's button: a link cannot live inside a button. */
function Origin({ item, tab, isEs }: { item: Prospect; tab: ProspectTab; isEs: boolean }) {
  const lead = item as Lead;
  const url = tab === "creadores" ? (lead.profile_url ?? lead.source_url) : (item as BusinessLead).google_maps_url;
  if (!url || !/^https?:\/\//i.test(url)) return null;
  const label = tab === "creadores" ? (isEs ? "Ver perfil" : "View profile") : isPostUrl(url) ? (isEs ? "Ver post original" : "View original post") : isEs ? "Ver origen" : "View source";
  return <p className="px-5 pb-3 pt-1 text-[13px]"><SafeLink href={url}>{label} ↗</SafeLink></p>;
}

function Row({ item, tab, isEs, contacts }: { item: Prospect; tab: ProspectTab; isEs: boolean; contacts: ProspectContact[] }) {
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
      {company?.notes && <span className="mt-1 line-clamp-2 text-[13px] text-[var(--color-fg-muted)]">{parseTregNote(company.notes).signal}</span>}
      <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {creator && creator.status !== "pending" && <Tag tone={creator.status === "qualified" ? "ok" : "no"}>{creator.status === "qualified" ? (isEs ? "Aprobado" : "Approved") : isEs ? "Rechazado" : "Rejected"}</Tag>}
        {item.niche && <Tag>{item.niche}</Tag>}
        {item.source_keyword && <Tag>{item.source_keyword}</Tag>}
        <span className="text-[12px] text-[var(--color-fg-muted)]">{found}</span>
      </span>
      <span className={`mt-1.5 block text-[12px] ${contacts[0]?.direction === "respuesta" ? "font-semibold text-emerald-400" : "text-[var(--color-fg-muted)]"}`}>{contactSummary(contacts, isEs)}</span>
    </>
  );
}
