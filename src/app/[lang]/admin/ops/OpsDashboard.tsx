"use client";

import { authedFetch } from "@/lib/supabase/browser";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Pause,
  ExternalLink,
  Inbox,
  ChevronDown,
  Loader2,
  AlertTriangle,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { EmailTemplatesPanel } from "./EmailTemplatesPanel";
import { AutoRepairPanel } from "./AutoRepairPanel";

type OpsContactKind = "email" | "instagram" | "twitter" | "linkedin" | "tiktok" | "biolink";

interface OpsContact {
  kind: OpsContactKind;
  value: string;
  href: string;
}

interface OpsResultItem {
  id?: string;
  title: string;
  subtitle?: string;
  url?: string;
  timestamp: string;
  badge?: string;
  /** DM-first contact chips for the agency outreach pivot. */
  contacts?: OpsContact[];
}

interface OpsResults {
  label: string;
  unit: string;
  total: number;
  last24h: number;
  last7d: number;
  items: OpsResultItem[];
}

interface OpsWorkflow {
  id: string;
  name: string;
  active: boolean;
  archived: boolean;
  project: string;
  description: string | null;
  cadence: string | null;
  /** Where this workflow's accumulated output lives (admin page, sheet,
   *  CRM pipeline). Null for event-driven bots whose only "result" is
   *  the conversation itself. */
  resultUrl: string | null;
  resultLabel: string | null;
  operatorActions: { label: string; href?: string; note?: string }[];
  updatedAt: string | null;
  todayCount: number;
  todaySuccess: number;
  todayError: number;
  lastExec: {
    id: string;
    status: string;
    startedAt: string;
    durationMs: number | null;
  } | null;
  recent: { id: string; status: string; startedAt: string }[];
  /** Live Supabase-backed snapshot of what the workflow produced. Null
   *  for flows without a known results table (event bots, webhooks). */
  results: OpsResults | null;
  /** Reason the last execution failed, surfaced inline on the card. */
  lastError: { node: string | null; message: string; description: string | null } | null;
}

interface OpsResponse {
  items: OpsWorkflow[];
  projects: { name: string; total: number; active: number; runs24h: number; errors24h: number }[];
  totals: { workflows: number; active: number; runs24h: number; errors24h: number };
  n8nUrl: string;
}

const PROJECT_LABEL: Record<string, string> = {
  MTC: "MueveTuCarro",
  NexFlowAI: "NexFlowAI",
  Kelaya: "Kelaya",
  Selva: "Selva",
  TerminalSync: "TerminalSync",
  Other: "Otros",
};

const PROJECT_EMOJI: Record<string, string> = {
  MTC: "🚗",
  NexFlowAI: "⚡",
  Kelaya: "💆",
  Selva: "👗",
  TerminalSync: "💻",
  Other: "📦",
};

const PROJECT_ORDER = ["TerminalSync", "NexFlowAI", "MTC", "Kelaya", "Selva", "Other"];

export function OpsDashboard({ lang }: { lang: string }) {
  const isEs = lang === "es";
  const [data, setData] = useState<OpsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>("TerminalSync");
  /** Optimistic name overrides keyed by workflow id. Survives until the
   *  next page reload — the server is the source of truth, the rename
   *  endpoint just confirms the write. */
  const [renames, setRenames] = useState<Record<string, string>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "repair") {
      setSelectedProject("_repair");
    }
  }, []);

  function selectProject(next: string) {
    setSelectedProject(next);
    const url = new URL(window.location.href);
    if (next === "_repair") {
      url.searchParams.set("tab", "repair");
    } else {
      url.searchParams.delete("tab");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  useEffect(() => {
    authedFetch("/api/admin/ops")
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error ?? "Error");
        setData(d);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-6 text-center text-[var(--color-fg-muted)]">
        {isEs ? "Cargando…" : "Loading…"}
      </div>
    );

  if (error)
    return (
      <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-red-400 text-[13px]">
        {error}
      </div>
    );

  if (!data) return null;

  // Apply local-only optimistic name overrides for workflows the user
  // just renamed inline. Lives in state (not localStorage) because the
  // server is the source of truth on the next refetch.
  if (renames) {
    data.items = data.items.map((it) =>
      renames[it.id] ? { ...it, name: renames[it.id]! } : it,
    );
  }

  // Group items by project, in fixed order
  const grouped = new Map<string, OpsWorkflow[]>();
  for (const it of data.items) {
    if (it.archived) continue;
    const arr = grouped.get(it.project) ?? [];
    arr.push(it);
    grouped.set(it.project, arr);
  }
  // Sort each group: errors first, then active, then by name
  for (const arr of grouped.values()) {
    arr.sort((a, b) => {
      if (a.todayError !== b.todayError) return b.todayError - a.todayError;
      if (a.active !== b.active) return a.active ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }
  const orderedProjects = PROJECT_ORDER.filter((p) => grouped.has(p));

  const hasErrors = data.totals.errors24h > 0;

  return (
    <div className="space-y-8">
      {/* Top summary — at-a-glance */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <BigStat
          label={isEs ? "Trabajando" : "Working"}
          value={data.totals.active}
          subtext={`${isEs ? "de" : "of"} ${data.totals.workflows}`}
          tone="emerald"
        />
        <BigStat
          label={isEs ? "Mensajes hoy" : "Runs today"}
          value={data.totals.runs24h}
          subtext={isEs ? "últimas 24h" : "last 24h"}
          tone="sky"
        />
        <BigStat
          label={isEs ? "Con problemas" : "Errors"}
          value={data.totals.errors24h}
          subtext={isEs ? "últimas 24h" : "last 24h"}
          tone={hasErrors ? "red" : "muted"}
        />
        <BigStat
          label={isEs ? "Pausados" : "Paused"}
          value={data.totals.workflows - data.totals.active}
          subtext={isEs ? "no se usan" : "inactive"}
          tone="muted"
        />
      </section>

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/70 p-4 text-[13px] leading-relaxed text-[var(--color-fg-muted)]">
        <strong className="text-[var(--color-fg-strong)]">
          {isEs ? "Vista limpia:" : "Clean view:"}
        </strong>{" "}
        {isEs
          ? "mostrando solo los flujos que sirven para TerminalSync ahora: capturar influencers, enriquecerlos, preparar outreach, replies, radar de oportunidades, bienvenida, feedback y alertas. Los flujos viejos, tests y proyectos externos siguen en n8n, pero ya no ensucian esta landing."
          : "showing only the workflows that matter for TerminalSync now: influencer capture, enrichment, outreach prep, replies, opportunity radar, welcome, feedback, and alerts. Old flows, tests, and external projects still exist in n8n but no longer clutter this landing."}
      </div>

      {/* Project menu — horizontal tabs. TerminalSync first, Auto-
          Repair is its own tab at the end so JM can jump straight to
          pending Claude-proposed fixes. */}
      <nav className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-1">
        {orderedProjects.map((proj) => {
          const pStats = data.projects.find((p) => p.name === proj);
          const isActive = selectedProject === proj;
          const errorCount = pStats?.errors24h ?? 0;
          return (
            <button
              key={proj}
              onClick={() => selectProject(proj)}
              className={`group inline-flex items-center gap-2 rounded-t-xl rounded-b-none border border-b-0 px-4 py-2.5 text-[13px] font-semibold transition-all ${
                isActive
                  ? "bg-[var(--color-panel)] border-[var(--color-border)] text-[var(--color-fg-strong)] -mb-px relative z-10"
                  : "bg-[var(--color-panel-2)]/40 border-transparent text-[var(--color-fg-muted)] hover:bg-[var(--color-panel-2)]/70 hover:text-[var(--color-fg)]"
              }`}
            >
              <span className="text-[16px]">{PROJECT_EMOJI[proj] ?? "📦"}</span>
              <span>{PROJECT_LABEL[proj] ?? proj}</span>
              {pStats && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                    errorCount > 0
                      ? "bg-red-500/20 text-red-300"
                      : isActive
                      ? "bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                      : "bg-[var(--color-panel-2)]/80 text-[var(--color-fg-dim)]"
                  }`}
                >
                  {pStats.active}/{pStats.total}
                </span>
              )}
              {errorCount > 0 && (
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              )}
            </button>
          );
        })}
        <button
          onClick={() => selectProject("_repair")}
          className={`group inline-flex items-center gap-2 rounded-t-xl rounded-b-none border border-b-0 px-4 py-2.5 text-[13px] font-semibold transition-all ${
            selectedProject === "_repair"
              ? "bg-[var(--color-panel)] border-[var(--color-border)] text-[var(--color-fg-strong)] -mb-px relative z-10"
              : "bg-[var(--color-panel-2)]/40 border-transparent text-[var(--color-fg-muted)] hover:bg-[var(--color-panel-2)]/70 hover:text-[var(--color-fg)]"
          }`}
        >
          <span className="text-[16px]">🛠️</span>
          <span>{isEs ? "Auto-Reparación" : "Auto-Repair"}</span>
        </button>
      </nav>

      {/* Auto-Repair tab — separate render path. Falls through to the
          per-project workflow listing for every other tab. */}
      {selectedProject === "_repair" ? (
        <AutoRepairPanel isEs={isEs} n8nUrl={data.n8nUrl} />
      ) : null}

      {/* Selected project's workflows */}
      {selectedProject !== "_repair" && (() => {
        const arr = grouped.get(selectedProject) ?? [];
        const pStats = data.projects.find((p) => p.name === selectedProject);
        if (arr.length === 0) {
          return (
            <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-panel)] p-8 text-center text-[var(--color-fg-muted)]">
              <Inbox className="mx-auto h-6 w-6 opacity-60" />
              <p className="mt-2 text-[13px]">
                {isEs
                  ? "No hay flujos en este proyecto"
                  : "No flows in this project"}
              </p>
            </div>
          );
        }
        return (
          <section>
            <header className="flex items-baseline justify-between mb-4">
              <h2 className="text-[20px] font-semibold tracking-tight flex items-center gap-2">
                <span className="text-[24px]">
                  {PROJECT_EMOJI[selectedProject] ?? "📦"}
                </span>
                {PROJECT_LABEL[selectedProject] ?? selectedProject}
              </h2>
              {pStats && (
                <span className="text-[12px] font-mono text-[var(--color-fg-dim)]">
                  {pStats.active}/{pStats.total}{" "}
                  {isEs ? "activos" : "active"} · {pStats.runs24h}{" "}
                  {isEs ? "runs hoy" : "runs today"}
                  {pStats.errors24h > 0 && (
                    <span className="ml-1 text-red-400">
                      · {pStats.errors24h} {isEs ? "errores" : "errors"}
                    </span>
                  )}
                </span>
              )}
            </header>
            <ul className="space-y-2">
              {arr.map((wf) => (
                <WorkflowCard
                  key={wf.id}
                  wf={wf}
                  n8nUrl={data.n8nUrl}
                  isEs={isEs}
                  lang={lang}
                  compact={selectedProject !== "TerminalSync"}
                  onRenamed={(newName) =>
                    setRenames((cur) => ({ ...cur, [wf.id]: newName }))
                  }
                />
              ))}
            </ul>
          </section>
        );
      })()}
    </div>
  );
}


function BigStat({
  label,
  value,
  subtext,
  tone,
}: {
  label: string;
  value: number;
  subtext: string;
  tone: "emerald" | "sky" | "red" | "muted";
}) {
  const colors: Record<string, string> = {
    emerald: "text-emerald-400 border-emerald-500/30 bg-emerald-500/8",
    sky: "text-sky-400 border-sky-500/30 bg-sky-500/8",
    red: "text-red-400 border-red-500/40 bg-red-500/12",
    muted: "text-[var(--color-fg-muted)] border-[var(--color-border)] bg-[var(--color-panel)]",
  };
  return (
    <div className={`rounded-2xl border p-4 ${colors[tone]}`}>
      <p className="text-[11px] font-mono uppercase tracking-[0.12em] opacity-80">{label}</p>
      <p className="mt-1 text-[28px] font-semibold leading-none">{value}</p>
      <p className="mt-1 text-[11px] opacity-70">{subtext}</p>
    </div>
  );
}

function WorkflowCard({
  wf,
  n8nUrl,
  isEs,
  lang,
  compact = false,
  onRenamed,
}: {
  wf: OpsWorkflow;
  n8nUrl: string;
  isEs: boolean;
  lang: string;
  /** Compact mode = "is this working today?" view for non-TerminalSync
   *  projects. Hides sparkline, run chips, results panel, and email
   *  templates panel so the operator can scan health at a glance
   *  without scrolling. */
  compact?: boolean;
  /** Called after the rename API confirms; lets the parent apply the
   *  new name optimistically until the next dashboard refresh. */
  onRenamed: (newName: string) => void;
}) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(wf.name);
  const [renaming, setRenaming] = useState(false);
  const [renameErr, setRenameErr] = useState<string | null>(null);

  async function commitRename() {
    const next = draftName.trim();
    if (!next || next === wf.name) {
      setEditingName(false);
      setDraftName(wf.name);
      return;
    }
    setRenaming(true);
    setRenameErr(null);
    try {
      const r = await authedFetch(`/api/admin/ops/workflows/${wf.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: next }),
      });
      const j = (await r.json()) as { name?: string; error?: string };
      if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      onRenamed(j.name ?? next);
      setEditingName(false);
    } catch (e) {
      setRenameErr(e instanceof Error ? e.message : "Error");
    } finally {
      setRenaming(false);
    }
  }

  const editorUrl = `${n8nUrl}/workflow/${wf.id}`;
  // Internal admin routes need the [lang] prefix; absolute URLs (Sheets,
  // GHL, etc.) pass through untouched. Outreach is auth-gated, so send
  // JM through login with a `next` deep link instead of landing on a
  // confusing "Verificando sesión…" screen.
  const makeHref = (href: string) => {
    if (href === "/admin/ops/outreach") {
      const next = `/${lang}${href}`;
      return `/${lang}/login?next=${encodeURIComponent(next)}`;
    }
    return href.startsWith("/") ? `/${lang}${href}` : href;
  };
  const resultHref = wf.resultUrl ? makeHref(wf.resultUrl) : null;
  const resultIsExternal = !!wf.resultUrl && !wf.resultUrl.startsWith("/");

  // Decide overall mood from the latest run, not from any older error in
  // the last 24h. If a workflow failed earlier but recovered later, the card
  // should read as working and only mention the old error in the run history.
  const latestFailed = wf.lastExec?.status === "error";
  const mood: "ok" | "warn" | "err" | "off" =
    !wf.active
      ? "off"
      : latestFailed
      ? "err"
      : wf.todayCount > 0
      ? "ok"
      : "warn";

  const moodMap = {
    ok: { ring: "border-l-emerald-500", chip: "bg-emerald-500/15 text-emerald-400", icon: <CheckCircle2 size={13} /> },
    warn: { ring: "border-l-amber-500/70", chip: "bg-amber-500/15 text-amber-400", icon: <Clock size={13} /> },
    err: { ring: "border-l-red-500", chip: "bg-red-500/15 text-red-400", icon: <XCircle size={13} /> },
    off: { ring: "border-l-[var(--color-border)]", chip: "bg-[var(--color-panel-2)]/60 text-[var(--color-fg-dim)]", icon: <Pause size={13} /> },
  } as const;

  const moodLabel = {
    ok: isEs ? "trabajando" : "working",
    warn: isEs ? "sin actividad hoy" : "idle today",
    err: isEs ? "con error" : "errors",
    off: isEs ? "pausado" : "paused",
  } as const;

  return (
    <li
      className={`rounded-xl border border-[var(--color-border)] border-l-[3px] ${moodMap[mood].ring} bg-[var(--color-panel)] ${compact ? "p-3" : "p-4"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {editingName ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                <input
                  autoFocus
                  value={draftName}
                  disabled={renaming}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitRename();
                    if (e.key === "Escape") {
                      setEditingName(false);
                      setDraftName(wf.name);
                    }
                  }}
                  className="rounded-md border border-[var(--color-accent)]/40 bg-[var(--color-bg)] px-2 py-1 text-[14px] font-semibold text-[var(--color-fg-strong)] min-w-[260px]"
                />
                <button
                  type="button"
                  onClick={commitRename}
                  disabled={renaming}
                  className="rounded-md border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-1.5 py-1 text-emerald-300 disabled:opacity-50"
                  title={isEs ? "Guardar" : "Save"}
                >
                  {renaming ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingName(false);
                    setDraftName(wf.name);
                    setRenameErr(null);
                  }}
                  disabled={renaming}
                  className="rounded-md border border-[var(--color-border)] bg-[var(--color-panel-2)]/60 hover:bg-[var(--color-panel-2)] px-1.5 py-1 text-[var(--color-fg-muted)] disabled:opacity-50"
                  title={isEs ? "Cancelar" : "Cancel"}
                >
                  <X size={12} />
                </button>
                {renameErr && (
                  <span className="text-[10.5px] font-mono text-red-400">{renameErr}</span>
                )}
              </div>
            ) : (
              <>
                <h3 className="text-[14px] font-semibold tracking-tight text-[var(--color-fg-strong)] truncate">
                  {wf.name}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(wf.name);
                    setEditingName(true);
                  }}
                  className="rounded p-0.5 text-[var(--color-fg-dim)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10 transition-colors"
                  title={isEs ? "Renombrar en n8n" : "Rename in n8n"}
                >
                  <Pencil size={11} />
                </button>
              </>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.08em] ${moodMap[mood].chip}`}
            >
              {moodMap[mood].icon}
              {moodLabel[mood]}
            </span>
          </div>
          {wf.description && (
            <p className="mt-1.5 text-[12.5px] text-[var(--color-fg-muted)] leading-relaxed">
              {wf.description}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-mono text-[var(--color-fg-dim)]">
            {wf.cadence && (
              <span className="inline-flex items-center gap-1">
                <Clock size={11} />
                {wf.cadence}
              </span>
            )}
            <span>
              {isEs ? "Hoy:" : "Today:"}{" "}
              <span className="text-[var(--color-fg)]">{wf.todayCount} {isEs ? "veces" : "runs"}</span>
              {wf.todayCount > 0 && (
                <>
                  {" "}
                  ·{" "}
                  <span className="text-emerald-400">✓ {wf.todaySuccess}</span>
                  {wf.todayError > 0 && (
                    <>
                      {" "}
                      · <span className="admin-ops-error-count text-red-400">✗ {wf.todayError}</span>
                      {!latestFailed && (
                        <span className="admin-ops-recovered-note ml-1">
                          {isEs ? "(recuperado)" : "(recovered)"}
                        </span>
                      )}
                    </>
                  )}
                </>
              )}
            </span>
            {wf.lastExec && (
              <span title={new Date(wf.lastExec.startedAt).toLocaleString()}>
                {isEs ? "Última actividad:" : "Last activity:"}{" "}
                <span className="text-[var(--color-fg)]">
                  {formatDateTime(wf.lastExec.startedAt, isEs)}
                </span>
                {" · "}
                <span className="text-[var(--color-fg-dim)]">
                  {isEs ? "hace" : ""} {timeAgo(wf.lastExec.startedAt, isEs)}
                </span>
              </span>
            )}
          </div>
          {/* Last error — shown for every flow whose most recent exec
              failed, regardless of compact mode, so JM knows WHY a card
              is red without clicking into n8n. */}
          {wf.lastError && <ErrorBanner err={wf.lastError} isEs={isEs} />}
          {!compact && wf.operatorActions.length > 0 && (
            <OperatorActionsPanel
              actions={wf.operatorActions}
              lang={lang}
              isEs={isEs}
            />
          )}
          {/* Live business results — only on the detailed (TerminalSync)
              view. Non-TS projects collapse to a health-only card. */}
          {!compact && isInfluencerCrmWorkflow(wf.id) && (
            <InfluencerCrmBlueprint isEs={isEs} />
          )}
          {!compact && isReplyTrackerWorkflow(wf.id) && (
            <ReplyTrackerBlueprint isEs={isEs} />
          )}
          {!compact && isSenderWorkflow(wf.id) && (
            <SenderBlueprint isEs={isEs} />
          )}
          {!compact && isNoDevProspectsWorkflow(wf.id) && (
            <NoDevProspectsBlueprint isEs={isEs} />
          )}
          {!compact && isTrendSignalsWorkflow(wf.id) && (
            <TrendSignalsBlueprint isEs={isEs} />
          )}
          {!compact && isMarketplaceDiscoveryWorkflow(wf.id) && (
            <MarketplaceDiscoveryBlueprint isEs={isEs} />
          )}
          {!compact && isBundleCuratorWorkflow(wf.id) && (
            <BundleCuratorBlueprint isEs={isEs} />
          )}
          {!compact && wf.results && (
            <ResultsPanel results={wf.results} workflowId={wf.id} isEs={isEs} />
          )}
          {!compact && wf.recent.length > 0 && (
            <RecentRunsPanel runs={wf.recent} n8nUrl={n8nUrl} isEs={isEs} />
          )}
          {!compact && <EmailTemplatesPanel workflowId={wf.id} isEs={isEs} />}
        </div>
        <div className="shrink-0 flex flex-col gap-1.5">
          {resultHref && (
            <a
              href={resultHref}
              target={resultIsExternal ? "_blank" : undefined}
              rel={resultIsExternal ? "noopener noreferrer" : undefined}
              className="admin-ops-action-button inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors"
              title={isEs ? "Ver resultados acumulados" : "View accumulated results"}
            >
              <ExternalLink size={11} />
              {wf.resultLabel ?? (isEs ? "Ver resultados" : "View results")}
            </a>
          )}
          <a
            href={editorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="admin-ops-action-button inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors"
            title={isEs ? "Abrir en n8n" : "Open in n8n"}
          >
            <ExternalLink size={11} />
            n8n
          </a>
        </div>
      </div>
    </li>
  );
}

/**
 * Inline error banner: shows the actual reason a flow is red (n8n error
 * message + node) so the operator doesn't need to log into n8n. Picks
 * up workflow.lastError, which is enriched server-side from n8n's
 * resultData.error.
 */
function ErrorBanner({
  err,
  isEs,
}: {
  err: { node: string | null; message: string; description: string | null };
  isEs: boolean;
}) {
  return (
    <div className="mt-3 rounded-lg border border-red-500/40 bg-red-500/8 p-2.5">
      <div className="flex items-start gap-2 text-[12px] text-red-200">
        <AlertTriangle size={13} className="shrink-0 mt-0.5 text-red-400" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-snug">
            {err.node ? (
              <>
                <span className="font-mono text-[11px] text-red-300">
                  {err.node}
                </span>
                {" — "}
              </>
            ) : null}
            {err.message}
          </p>
          {err.description && (
            <p className="mt-1 text-[11px] text-red-300/80 leading-snug">
              {err.description}
            </p>
          )}
          <p className="mt-1.5 text-[10.5px] font-mono uppercase tracking-[0.08em] text-red-300/60">
            {isEs ? "última corrida falló" : "last run failed"}
          </p>
        </div>
      </div>
    </div>
  );
}

function OperatorActionsPanel({
  actions,
  lang,
  isEs,
}: {
  actions: { label: string; href?: string; note?: string }[];
  lang: string;
  isEs: boolean;
}) {
  const toHref = (href: string) => {
    if (href === "/admin/ops/outreach") {
      const next = `/${lang}${href}`;
      return `/${lang}/login?next=${encodeURIComponent(next)}`;
    }
    return href.startsWith("/") ? `/${lang}${href}` : href;
  };

  return (
    <div className="mt-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-3">
      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--color-fg-muted)]">
        {isEs ? "Acciones manuales / para decidir" : "Manual actions / decisions"}
      </p>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        {actions.map((action, idx) => {
          const content = (
            <>
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black text-[10px] font-bold text-white">
                {idx + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[12px] font-semibold text-[var(--color-fg-strong)]">
                  {action.label}
                </span>
                {action.note && (
                  <span className="mt-0.5 block text-[11px] leading-snug text-[var(--color-fg-muted)]">
                    {action.note}
                  </span>
                )}
              </span>
              {action.href && (
                <ExternalLink
                  size={12}
                  className="ml-auto shrink-0 text-[var(--color-fg-muted)]"
                />
              )}
            </>
          );

          const className =
            "flex min-h-[52px] items-start gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-2 text-left transition-colors hover:border-[var(--color-fg-muted)]";

          return action.href ? (
            <a
              key={`${action.label}-${idx}`}
              href={toHref(action.href)}
              className={className}
            >
              {content}
            </a>
          ) : (
            <div key={`${action.label}-${idx}`} className={className}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Inline business-result snapshot for workflows that write to a known
 * Supabase table. Shows totals (24h/7d/all-time) + the 5 most recent
 * rows with title, source, date, status badge. The whole point of this
 * panel is "JM doesn't need to log in or click through to see what the
 * flow did" — it's the dashboard view rendered inline.
 */
function ResultsPanel({
  results,
  workflowId,
  isEs,
}: {
  results: OpsResults;
  workflowId: string;
  isEs: boolean;
}) {
  const lang = isEs ? "es" : "en";
  const outreachLoginHref = (leadId?: string) => {
    const next = `/${lang}/admin/ops/outreach${leadId ? `?lead=${encodeURIComponent(leadId)}` : ""}`;
    return `/${lang}/login?next=${encodeURIComponent(next)}`;
  };
  const hasItems = results.items.length > 0;
  const contactCounts = countVisibleContacts(results.items);
  const contactTotal = Object.values(contactCounts).reduce((sum, n) => sum + n, 0);
  const isInfluencerOutreach = isInfluencerCrmWorkflow(workflowId);
  return (
    <div className="mt-3 rounded-lg border border-[var(--color-accent)]/25 bg-[var(--color-accent)]/5 p-3">
      <header className="flex items-baseline justify-between gap-3 flex-wrap">
        <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--color-accent)]">
          {results.label}
        </p>
        <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--color-fg-dim)]">
          <span className="text-[var(--color-fg-strong)] text-[14px] font-semibold leading-none">
            {results.total.toLocaleString(isEs ? "es-CO" : "en-US")}
          </span>
          <span>{isEs ? "total" : "total"}</span>
          <span className="text-[var(--color-border)]">·</span>
          <span>
            <span className="text-emerald-400">+{results.last24h}</span>{" "}
            {isEs ? "hoy" : "today"}
          </span>
          <span className="text-[var(--color-border)]">·</span>
          <span>
            <span className="text-[var(--color-fg)]">+{results.last7d}</span>{" "}
            {isEs ? "7d" : "7d"}
          </span>
        </div>
      </header>

      {isInfluencerOutreach && hasItems && (
        <div className="mt-2.5 space-y-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-2.5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-emerald-300">
              {isEs ? "Contactos listos para outreach" : "Contacts ready for outreach"}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-mono">
              <ContactCount label="Email" value={contactCounts.email ?? 0} />
              <ContactCount label="IG" value={contactCounts.instagram ?? 0} />
              <ContactCount label="X" value={contactCounts.twitter ?? 0} />
              <ContactCount label="LinkedIn" value={contactCounts.linkedin ?? 0} />
              <ContactCount label="TikTok" value={contactCounts.tiktok ?? 0} />
              <ContactCount label="Bio link" value={contactCounts.biolink ?? 0} />
            </div>
            <p className="mt-1.5 text-[11.5px] text-[var(--color-fg-muted)]">
              {isEs
                ? `Mostrando ${results.items.length} leads accionables de ${results.total.toLocaleString("es-CO")}. Estrategia: DM-first; los emails son una parte, no todo el outreach.`
                : `Showing ${results.items.length} actionable leads out of ${results.total.toLocaleString("en-US")}. Strategy: DM-first; emails are only one part of outreach.`}
              {contactTotal > 0 ? ` ${isEs ? "Contactos visibles:" : "Visible contacts:"} ${contactTotal}.` : ""}
            </p>
          </div>
          <div className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">
            <strong className="text-amber-300">{isEs ? "Importante:" : "Important:"}</strong>{" "}
            {isEs
              ? "esta tarjeta es la base de seguimiento. El envío vive en el Sender pausado; las respuestas deben entrar por el Tracker de replies hacia GHL + Telegram + IA."
              : "this card is the tracking base. Sending lives in the paused Sender; replies should flow through the Replies tracker into GHL + Telegram + AI."}
          </div>
        </div>
      )}

      {hasItems ? (
        <ul className="mt-2.5 space-y-1.5">
          {results.items.map((item, idx) => (
            <li
              key={`${item.timestamp}-${idx}`}
              className="rounded-md border border-[var(--color-border)]/70 bg-[var(--color-panel-2)]/40 px-2.5 py-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-medium text-[var(--color-fg-strong)] truncate">
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--color-accent)] underline-offset-2 hover:underline"
                      >
                        {item.title}
                      </a>
                    ) : (
                      item.title
                    )}
                  </p>
                  {item.subtitle && (
                    <p className="mt-0.5 text-[11.5px] text-[var(--color-fg-muted)] truncate">
                      {item.subtitle}
                    </p>
                  )}
                  {item.contacts && item.contacts.length > 0 && (
                    <ContactChips contacts={item.contacts} />
                  )}
                  {isInfluencerOutreach && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <a
                        href={outreachLoginHref(item.id)}
                        role="button"
                        className="admin-ops-action-button inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-semibold hover:opacity-85"
                        title={isEs ? "Abrir cola para aprobar/editar este lead" : "Open queue to approve/edit this lead"}
                      >
                        {item.badge === "Aprobado" ? (isEs ? "Editar mensaje" : "Edit message") : (isEs ? "Aprobar lead" : "Approve lead")}
                      </a>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          role="button"
                          className="admin-ops-action-button inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-semibold hover:border-[var(--color-fg-muted)]"
                        >
                          {isEs ? "Abrir perfil" : "Open profile"}
                        </a>
                      )}
                    </div>
                  )}
                </div>
                <div className="shrink-0 flex items-center gap-1.5">
                  {item.badge && (
                    <span className={badgeClasses(item.badge)}>{item.badge}</span>
                  )}
                  <span
                    className="text-[10.5px] font-mono text-[var(--color-fg-dim)] whitespace-nowrap"
                    title={new Date(item.timestamp).toLocaleString(
                      isEs ? "es-CO" : "en-US",
                    )}
                  >
                    {timeAgo(item.timestamp, isEs)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2.5 text-[11.5px] text-[var(--color-fg-dim)] italic">
          {isEs
            ? "Sin items todavía. Cuando el flujo corra y guarde, aparecerán acá."
            : "No items yet. When the flow runs and writes, they'll show up here."}
        </p>
      )}
    </div>
  );
}

function isInfluencerCrmWorkflow(workflowId: string) {
  return workflowId === "7ooGFm2XvT8SLdde";
}

function isReplyTrackerWorkflow(workflowId: string) {
  return workflowId === "jINNqL72z9yNcKx6";
}

function isSenderWorkflow(workflowId: string) {
  return workflowId === "21DqwyeruJlFNqgW";
}

function isNoDevProspectsWorkflow(workflowId: string) {
  return workflowId === "lmbQv6R17dqY8pvO";
}

function isTrendSignalsWorkflow(workflowId: string) {
  return workflowId === "2gbpZFPPlYMo6k3f";
}

function isMarketplaceDiscoveryWorkflow(workflowId: string) {
  return workflowId === "6LuNDI8Hs90WyiUO" || workflowId === "kOrTycM21z6YxsmG";
}

function isBundleCuratorWorkflow(workflowId: string) {
  return workflowId === "KpqQvgr6H1C2O4Oa";
}

function MarketplaceDiscoveryBlueprint({ isEs }: { isEs: boolean }) {
  const rows = isEs
    ? [
        ["Para qué servía", "Descubrir herramientas/conectores para alimentar el catálogo/marketplace."],
        ["Por qué no ahora", "Tu foco cambió a empresarios/agencias; esto trae productos técnicos, no compradores."],
        ["Decisión", "Mantener archivado. No usarlo para outreach ni seguimiento."],
      ]
    : [
        ["What it did", "Discovered tools/connectors to feed the catalog/marketplace."],
        ["Why not now", "Focus moved to business owners/agencies; this finds technical products, not buyers."],
        ["Decision", "Keep archived. Do not use for outreach or follow-up."],
      ];
  return <DecisionBlueprint tone="red" title={isEs ? "No necesario para el nicho actual" : "Not needed for current niche"} rows={rows} />;
}

function BundleCuratorBlueprint({ isEs }: { isEs: boolean }) {
  const rows = isEs
    ? [
        ["Para qué sirve", "Convertir dolores/personas en paquetes/ofertas que puedas vender más fácil."],
        ["Cómo aprovecharlo", "Sacar ideas de bundles para landing, contenido, demos y mensajes de venta."],
        ["Qué NO es", "No es CRM, no manda mensajes y no captura leads."],
      ]
    : [
        ["What it does", "Turns pain points/personas into offer packages that are easier to sell."],
        ["How to use it", "Extract bundle ideas for landing, content, demos and sales messaging."],
        ["What it is not", "Not CRM, not sending, and not lead capture."],
      ];
  return <DecisionBlueprint tone="emerald" title={isEs ? "Research de oferta" : "Offer research"} rows={rows} />;
}

function DecisionBlueprint({
  title,
  rows,
  tone,
}: {
  title: string;
  rows: string[][];
  tone: "red" | "emerald";
}) {
  const toneClass =
    tone === "red"
      ? "border-red-500/35 bg-red-500/10 text-red-300"
      : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300";
  return (
    <div className={`mt-3 rounded-lg border p-3 ${toneClass}`}>
      <p className="text-[11px] font-mono uppercase tracking-[0.12em]">{title}</p>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {rows.map(([rowTitle, body]) => (
          <div key={rowTitle} className="rounded-md border border-[var(--color-border)] bg-[var(--color-panel)] px-2.5 py-2">
            <p className="text-[12px] font-semibold text-[var(--color-fg-strong)]">{rowTitle}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrendSignalsBlueprint({ isEs }: { isEs: boolean }) {
  const rows = isEs
    ? [
        ["Para qué sirve", "Encontrar temas calientes de agencias, IA, automatización y empresarios para vender mejor."],
        ["Qué hacer con esto", "Convertir señales en hooks de contenido, emails, ángulos de venta y mejoras de oferta."],
        ["Qué NO es", "No es la cola de influencers ni el CRM; es radar de mercado y mensajes."],
      ]
    : [
        ["What it does", "Finds hot topics around agencies, AI, automation and business owners to improve selling."],
        ["What to do", "Turn signals into content hooks, emails, sales angles and offer improvements."],
        ["What it is not", "Not the influencer queue or CRM; it is market/message radar."],
      ];
  return (
    <div className="mt-3 rounded-lg border border-cyan-500/35 bg-cyan-500/10 p-3">
      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-cyan-300">
        {isEs ? "Radar de mensajes y oportunidades" : "Message + opportunity radar"}
      </p>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {rows.map(([title, body]) => (
          <div key={title} className="rounded-md border border-[var(--color-border)] bg-[var(--color-panel)] px-2.5 py-2">
            <p className="text-[12px] font-semibold text-[var(--color-fg-strong)]">{title}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">
        {isEs
          ? "Mi recomendación: mantenerlo. Úsalo para saber qué está comprando/preguntando el mercado y para alimentar mejores mensajes de outreach."
          : "Recommendation: keep it. Use it to see what the market is buying/asking and to feed better outreach messages."}
      </p>
    </div>
  );
}

function NoDevProspectsBlueprint({ isEs }: { isEs: boolean }) {
  const rows = isEs
    ? [
        ["Para qué sirve", "Research de mercado: encontrar dolores/frases de empresarios y usuarios no técnicos."],
        ["Para qué NO sirve hoy", "No es el flujo ganador de outreach si no entrega prospects accionables."],
        ["Decisión recomendada", "Mantenerlo como radar de mensajes; si sigue en 0, pausar o rediseñar fuentes."],
      ]
    : [
        ["What it does", "Market research: finds pain points/phrasing from business owners and non-technical users."],
        ["What it is not", "Not the winning outreach flow if it does not produce actionable prospects."],
        ["Recommendation", "Keep as messaging radar; if it stays at 0, pause or redesign sources."],
      ];
  return (
    <div className="mt-3 rounded-lg border border-slate-500/35 bg-slate-500/10 p-3">
      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-slate-300">
        {isEs ? "Research, no outreach principal" : "Research, not main outreach"}
      </p>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {rows.map(([title, body]) => (
          <div key={title} className="rounded-md border border-[var(--color-border)] bg-[var(--color-panel)] px-2.5 py-2">
            <p className="text-[12px] font-semibold text-[var(--color-fg-strong)]">{title}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReplyTrackerBlueprint({ isEs }: { isEs: boolean }) {
  const rows = isEs
    ? [
        ["Para qué sirve", "Que ninguna respuesta de influencer se pierda: clasifica interés, te avisa y manda el lead al pipeline."],
        ["Dónde debe terminar", "GHL como pipeline comercial + Telegram como alerta rápida + IA como ayuda para responder."],
        ["Estado real", "La web ya manda el evento cuando marcás Respondió; si falta OUTREACH_REPLY_WEBHOOK_URL, GHL/Telegram queda pendiente."],
      ]
    : [
        ["What it does", "Prevents influencer replies from getting lost: classifies interest, alerts you, and pushes the lead to pipeline."],
        ["Where it should land", "GHL as the sales pipeline + Telegram as the quick alert + AI as response helper."],
        ["Real status", "The web emits the Responded event; if OUTREACH_REPLY_WEBHOOK_URL is missing, GHL/Telegram is still pending."],
      ];
  return (
    <div className="mt-3 rounded-lg border border-purple-500/35 bg-purple-500/10 p-3">
      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-purple-300">
        {isEs ? "Pieza clave de seguimiento" : "Key follow-up piece"}
      </p>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {rows.map(([title, body]) => (
          <div key={title} className="rounded-md border border-[var(--color-border)] bg-[var(--color-panel)] px-2.5 py-2">
            <p className="text-[12px] font-semibold text-[var(--color-fg-strong)]">{title}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">
        {isEs
          ? "Mi recomendación: mantenerlo. Es el que convierte una respuesta en una oportunidad real; sin este, el CRM captura leads pero vos seguís haciendo seguimiento a mano."
          : "Recommendation: keep it. It turns a reply into a real opportunity; without it the CRM captures leads but follow-up stays manual."}
      </p>
    </div>
  );
}

function SenderBlueprint({ isEs }: { isEs: boolean }) {
  const rows = isEs
    ? [
        ["Para qué sirve", "Enviar emails/DMs desde los leads aprobados, usando plantillas editables."],
        ["Por qué está pausado", "Para no disparar outreach antes de revisar mensajes, nicho y canales."],
        ["Cuándo activarlo", "Cuando la cola tenga leads priorizados y confirmemos templates de agencia/empresario."],
      ]
    : [
        ["What it does", "Sends emails/DMs from approved leads using editable templates."],
        ["Why paused", "So outreach does not launch before messages, niche, and channels are reviewed."],
        ["When to enable", "When the queue has prioritized leads and agency/business-owner templates are approved."],
      ];
  return (
    <div className="mt-3 rounded-lg border border-amber-500/35 bg-amber-500/10 p-3">
      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-amber-300">
        {isEs ? "Sender separado, no mezclar con captura" : "Separate sender, do not mix with capture"}
      </p>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {rows.map(([title, body]) => (
          <div key={title} className="rounded-md border border-[var(--color-border)] bg-[var(--color-panel)] px-2.5 py-2">
            <p className="text-[12px] font-semibold text-[var(--color-fg-strong)]">{title}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function InfluencerCrmBlueprint({ isEs }: { isEs: boolean }) {
  const steps = isEs
    ? [
        ["1. Captura", "YT+X → IA filtra → Supabase/agency_influencers"],
        ["2. Envío", "Sender separado para emails/DMs, hoy pausado"],
        ["3. Respuestas", "Replies tracker → GHL pipeline + Telegram + análisis IA"],
      ]
    : [
        ["1. Capture", "YT+X → AI filter → Supabase/agency_influencers"],
        ["2. Sending", "Separate email/DM sender, currently paused"],
        ["3. Replies", "Replies tracker → GHL pipeline + Telegram + AI analysis"],
      ];

  return (
    <div className="mt-3 rounded-lg border border-sky-500/35 bg-sky-500/10 p-3">
      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-sky-300">
        {isEs ? "Diseño correcto del flujo ganador" : "Winning-flow architecture"}
      </p>
      <div className="mt-2 grid gap-2 md:grid-cols-3">
        {steps.map(([title, body]) => (
          <div key={title} className="rounded-md border border-[var(--color-border)] bg-[var(--color-panel)] px-2.5 py-2">
            <p className="text-[12px] font-semibold text-[var(--color-fg-strong)]">{title}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--color-fg-muted)]">
        {isEs
          ? "Meta: que esta tarjeta sea tu mano derecha para decidir a quién contactar, por dónde, con qué mensaje y qué pasó después; GHL queda como pipeline comercial."
          : "Goal: make this card your right hand for who to contact, where, with what message, and what happened next; GHL remains the sales pipeline."}
      </p>
    </div>
  );
}

function countVisibleContacts(items: OpsResultItem[]): Partial<Record<OpsContactKind, number>> {
  const counts: Partial<Record<OpsContactKind, number>> = {};
  for (const item of items) {
    for (const c of item.contacts ?? []) {
      counts[c.kind] = (counts[c.kind] ?? 0) + 1;
    }
  }
  return counts;
}

function ContactCount({ label, value }: { label: string; value: number }) {
  return (
    <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-panel)] px-2 py-0.5 text-[var(--color-fg-strong)]">
      {label}: <strong>{value}</strong>
    </span>
  );
}

/**
 * Inline DM contact chips. Renders the captured social handles +
 * email as small clickable links so JM can DM directly from the
 * dashboard without copy-pasting. Order: instagram → twitter →
 * linkedin → tiktok → email (DM-first per outreach pivot).
 */
function ContactChips({ contacts }: { contacts: OpsContact[] }) {
  const KIND_META: Record<
    OpsContactKind,
    { label: string; emoji: string; tone: string }
  > = {
    biolink:   { label: "🔗", emoji: "🔗", tone: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" },
    instagram: { label: "IG", emoji: "📷", tone: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30" },
    twitter:   { label: "X",  emoji: "𝕏", tone: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
    linkedin:  { label: "LI", emoji: "in", tone: "bg-blue-500/15 text-blue-300 border-blue-500/30" },
    tiktok:    { label: "TT", emoji: "♪",  tone: "bg-pink-500/15 text-pink-300 border-pink-500/30" },
    email:     { label: "✉",  emoji: "✉", tone: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  };
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {contacts.map((c, i) => {
        const meta = KIND_META[c.kind];
        return (
          <a
            key={`${c.kind}-${i}`}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-mono transition-opacity hover:opacity-80 ${meta.tone}`}
            title={`${meta.label} · ${c.value}`}
          >
            <span className="opacity-70">{meta.label}</span>
            <span className="truncate max-w-[160px]">{c.value}</span>
          </a>
        );
      })}
    </div>
  );
}

function badgeClasses(badge: string): string {
  const b = badge.toLowerCase();
  const base = "rounded-full px-1.5 py-0.5 text-[9.5px] font-mono uppercase tracking-[0.08em]";
  if (b === "approved" || b === "kept" || b === "promoted" || b === "qualified" || b === "converted")
    return `${base} bg-emerald-500/15 text-emerald-300`;
  if (b === "rejected" || b === "archived" || b === "ignored")
    return `${base} bg-red-500/15 text-red-300`;
  if (b === "contacted" || b === "replied")
    return `${base} bg-sky-500/15 text-sky-300`;
  return `${base} bg-amber-500/15 text-amber-300`;
}

interface ExecutionDetail {
  id: string;
  workflowId: string | null;
  workflowName: string | null;
  status: string;
  startedAt: string | null;
  stoppedAt: string | null;
  durationMs: number | null;
  lastNode: string | null;
  error: {
    message: string | null;
    node: string | null;
    description: string | null;
  } | null;
  nodes: Array<{
    name: string;
    status: "ok" | "error";
    runs: number;
    itemsOut: number;
    durationMs: number | null;
    errorMessage: string | null;
    sample: string | null;
  }>;
}

/** Clickable list of recent runs. Sparkline up top is the at-a-glance
 *  view; clicking it (or the time chips below) expands the detail panel
 *  for that specific execution. */
function RecentRunsPanel({
  runs,
  n8nUrl,
  isEs,
}: {
  runs: { id: string; status: string; startedAt: string }[];
  n8nUrl: string;
  isEs: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ExecutionDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function loadDetail(id: string) {
    if (openId === id) {
      setOpenId(null);
      setDetail(null);
      return;
    }
    setOpenId(id);
    setDetail(null);
    setLoading(true);
    setErr(null);
    try {
      const r = await authedFetch(`/api/admin/ops/executions/${id}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setDetail(j);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-3 space-y-2">
      {/* Sparkline — visible chronological strip (oldest left → newest right) */}
      <div className="flex gap-1">
        {runs
          .slice()
          .reverse()
          .map((e) => (
            <button
              key={e.id}
              onClick={() => loadDetail(e.id)}
              title={`${e.status} · ${new Date(e.startedAt).toLocaleString()}`}
              className={`h-2 flex-1 max-w-[40px] rounded-sm transition-all hover:h-3 ${
                e.status === "success"
                  ? "bg-emerald-500/70 hover:bg-emerald-400"
                  : e.status === "error"
                  ? "bg-red-500/70 hover:bg-red-400"
                  : "bg-amber-500/70 hover:bg-amber-400"
              } ${openId === e.id ? "ring-2 ring-[var(--color-accent)]" : ""}`}
            />
          ))}
      </div>

      {/* Compact list of run chips — same data, easier to click on
          mobile, surfaces the time. */}
      <div className="flex flex-wrap gap-1.5">
        {runs.map((e) => {
          const isOpen = openId === e.id;
          return (
            <button
              key={e.id}
              onClick={() => loadDetail(e.id)}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-mono transition-colors ${
                isOpen
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
                  : "border-[var(--color-border)] bg-[var(--color-panel-2)]/60 hover:bg-[var(--color-panel-2)] text-[var(--color-fg-muted)]"
              }`}
            >
              {e.status === "success" ? (
                <CheckCircle2 size={10} className="text-emerald-400" />
              ) : e.status === "error" ? (
                <XCircle size={10} className="text-red-400" />
              ) : (
                <Clock size={10} className="text-amber-400" />
              )}
              <span>{formatTime(e.startedAt, isEs)}</span>
              <ChevronDown
                size={10}
                className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
          );
        })}
      </div>

      {openId && (
        <ExecutionDetailPanel
          loading={loading}
          err={err}
          detail={detail}
          n8nUrl={n8nUrl}
          isEs={isEs}
        />
      )}
    </div>
  );
}

function ExecutionDetailPanel({
  loading,
  err,
  detail,
  n8nUrl,
  isEs,
}: {
  loading: boolean;
  err: string | null;
  detail: ExecutionDetail | null;
  n8nUrl: string;
  isEs: boolean;
}) {
  if (loading) {
    return (
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-panel-2)]/40 p-3 text-[11.5px] text-[var(--color-fg-muted)] flex items-center gap-2">
        <Loader2 size={12} className="animate-spin" />
        {isEs ? "Cargando detalle…" : "Loading detail…"}
      </div>
    );
  }
  if (err) {
    return (
      <div className="rounded-lg border border-red-500/40 bg-red-500/8 p-3 text-[11.5px] text-red-300">
        {err}
      </div>
    );
  }
  if (!detail) return null;

  const editorUrl = `${n8nUrl}/workflow/${detail.workflowId ?? ""}/executions/${detail.id}`;

  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)]/50 p-3 space-y-3">
      {/* Header line */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--color-fg-dim)]">
        <span
          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 ${
            detail.status === "success"
              ? "bg-emerald-500/15 text-emerald-400"
              : detail.status === "error"
              ? "bg-red-500/15 text-red-400"
              : "bg-amber-500/15 text-amber-400"
          }`}
        >
          {detail.status}
        </span>
        {detail.startedAt && (
          <span>{new Date(detail.startedAt).toLocaleString(isEs ? "es-CO" : "en-US")}</span>
        )}
        {detail.durationMs !== null && (
          <span>
            {(detail.durationMs / 1000).toFixed(2)}s
          </span>
        )}
        <span>
          {detail.nodes.length} {isEs ? "nodos" : "nodes"}
        </span>
        <a
          href={editorUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-[var(--color-fg-muted)] hover:text-[var(--color-accent)]"
        >
          <ExternalLink size={10} />
          {isEs ? "abrir en n8n" : "open in n8n"}
        </a>
      </div>

      {/* Error banner — sits above the node walk when there's a top-
          level error so JM sees it without scrolling. */}
      {detail.error && (
        <div className="rounded border border-red-500/40 bg-red-500/8 p-2.5 text-[12px] text-red-200">
          <div className="flex items-start gap-2">
            <AlertTriangle size={13} className="shrink-0 mt-0.5 text-red-400" />
            <div className="min-w-0">
              <p className="font-semibold">
                {detail.error.node ?? (isEs ? "Error" : "Error")}
              </p>
              {detail.error.message && (
                <p className="mt-0.5 text-red-300/90 leading-snug">
                  {detail.error.message}
                </p>
              )}
              {detail.error.description && (
                <p className="mt-1 text-[11px] text-red-300/70 leading-snug">
                  {detail.error.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Node walk — what ran, what it produced. Errored nodes float
          to the top thanks to the API sort. */}
      <ul className="space-y-1.5">
        {detail.nodes.map((node) => (
          <li
            key={node.name}
            className={`rounded border px-2.5 py-2 ${
              node.status === "error"
                ? "border-red-500/40 bg-red-500/5"
                : "border-[var(--color-border)]/70 bg-[var(--color-panel-2)]/30"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11.5px]">
              <span className="flex items-center gap-1.5 min-w-0">
                {node.status === "error" ? (
                  <XCircle size={11} className="text-red-400 shrink-0" />
                ) : (
                  <CheckCircle2 size={11} className="text-emerald-500/80 shrink-0" />
                )}
                <span className="font-mono text-[var(--color-fg)] truncate">
                  {node.name}
                </span>
              </span>
              <span className="font-mono text-[10.5px] text-[var(--color-fg-dim)] shrink-0">
                {node.itemsOut} {isEs ? "items" : "items"}
                {node.durationMs ? ` · ${Math.round(node.durationMs)}ms` : ""}
              </span>
            </div>
            {node.errorMessage && (
              <p className="mt-1.5 text-[11px] text-red-300 leading-snug">
                {node.errorMessage}
              </p>
            )}
            {node.sample && node.status === "ok" && (
              <pre className="mt-1.5 text-[10.5px] font-mono text-[var(--color-fg-dim)] whitespace-pre-wrap break-all leading-relaxed">
                {node.sample}
              </pre>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatTime(iso: string, isEs: boolean): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString(isEs ? "es-CO" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
  return d.toLocaleDateString(isEs ? "es-CO" : "en-US", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function timeAgo(iso: string, isEs: boolean): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.round(ms / 60_000);
  if (m < 1) return isEs ? "ahora" : "just now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  return `${d}${isEs ? "d" : "d"}`;
}

/**
 * Absolute date+time formatter for "last activity". Uses local time
 * (browser-side) so JM sees Bogotá time directly. Today/Yesterday get
 * special-cased so the most common case is the most readable; older
 * entries get a short month + day.
 */
function formatDateTime(iso: string, isEs: boolean): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    d.getFullYear() === yesterday.getFullYear() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getDate() === yesterday.getDate();

  const time = d.toLocaleTimeString(isEs ? "es-CO" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  if (sameDay) return `${isEs ? "Hoy" : "Today"} ${time}`;
  if (isYesterday) return `${isEs ? "Ayer" : "Yesterday"} ${time}`;

  const date = d.toLocaleDateString(isEs ? "es-CO" : "en-US", {
    day: "numeric",
    month: "short",
  });
  return `${date} ${time}`;
}

// Empty-state placeholder, currently unused — kept around because the
// dashboard will eventually want to render it for projects with zero
// active workflows.
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-panel)] p-6 text-center">
      <Inbox className="mx-auto h-6 w-6 text-[var(--color-fg-dim)]" />
      <p className="mt-2 text-[13px] text-[var(--color-fg-muted)]">{message}</p>
    </div>
  );
}
