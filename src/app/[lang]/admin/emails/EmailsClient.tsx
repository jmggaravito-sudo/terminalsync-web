"use client";

import { useCallback, useEffect, useState } from "react";

interface EmailsPayload {
  bodies: { es: string; en: string };
  subjects: { es: string; en: string };
  workflowName: string;
  workflowUpdatedAt: string | null;
  active: boolean | null;
  lastRun: { status: string; date: string | null } | null;
  lastExecutions?: { id: string; status: string; startedAt: string | null; error: string | null }[];
}

/**
 * Editor del welcome email del flujo n8n. Edita SOLO los cuerpos consumer
 * (es/en) — los subjects y las variantes dev del flujo quedan intactos.
 * Guardar hace PUT al workflow real de n8n: el cambio vive en el flujo.
 */
export function EmailsClient({ lang }: { lang: string }) {
  const isEs = lang === "es";
  const [data, setData] = useState<EmailsPayload | null>(null);
  const [bodyEs, setBodyEs] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { getSupabaseBrowser } = await import("@/lib/supabase/browser");
      const sb = getSupabaseBrowser();
      const token = sb ? (await sb.auth.getSession()).data.session?.access_token : null;
      if (!token) {
        setError(isEs ? "No estás logueado." : "Not signed in.");
        return;
      }
      const r = await fetch("/api/admin/emails", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Una sola lectura del body: text → parse, para no consumir el stream dos veces.
      const raw = await r.text();
      const payload = JSON.parse(raw || "{}") as EmailsPayload & { error?: string; detail?: string };
      if (r.status === 403) {
        setError(isEs ? "No sos admin." : "Not authorized.");
        return;
      }
      if (!r.ok) {
        setError(`${payload.error ?? `API ${r.status}`}${payload.detail ? ` — ${payload.detail}` : ""}`);
        return;
      }
      setData(payload);
      setBodyEs(payload.bodies.es);
      setBodyEn(payload.bodies.en);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [isEs]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setSaving(true);
    setError(null);
    setOk(null);
    try {
      const { getSupabaseBrowser } = await import("@/lib/supabase/browser");
      const sb = getSupabaseBrowser();
      const token = sb ? (await sb.auth.getSession()).data.session?.access_token : null;
      if (!token) {
        setError(isEs ? "No estás logueado." : "Not signed in.");
        return;
      }
      const r = await fetch("/api/admin/emails", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ bodyEs, bodyEn }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string; detail?: string };
      if (!r.ok || !j.ok) {
        setError(`${j.error ?? `API ${r.status}`}${j.detail ? ` — ${j.detail}` : ""}`);
        return;
      }
      setOk(isEs ? "Guardado — el flujo de n8n ya envía el nuevo texto." : "Saved — the n8n flow now sends the new text.");
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  const dirty = !!data && (bodyEs !== data.bodies.es || bodyEn !== data.bodies.en);

  return (
    <main className="mx-auto max-w-5xl px-5 md:px-6 py-10">
      <h1 className="text-[26px] font-semibold tracking-tight text-[var(--color-fg-strong)]">
        {isEs ? "Emails" : "Emails"}
      </h1>
      <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
        {isEs
          ? "Welcome email — el que llega apenas alguien crea su cuenta. Editar acá cambia el flujo de n8n real."
          : "Welcome email — the one sent right after signup. Editing here changes the real n8n flow."}
      </p>

      {loading ? (
        <div className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 p-5 text-[13px] text-[var(--color-fg-muted)]">
          {isEs ? "Cargando…" : "Loading…"}
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/5 p-5 text-[14px] text-red-400">{error}</div>
      ) : null}

      {ok ? (
        <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-[13px] text-emerald-400">
          {ok}
        </div>
      ) : null}

      {data ? (
        <>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-[12px] text-[var(--color-fg-muted)]">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 p-4">
              <p className="font-mono uppercase tracking-[0.14em] text-[11px] mb-1.5">
                {isEs ? "Flujo" : "Flow"}
              </p>
              <p className="text-[var(--color-fg)]">{data.workflowName}</p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 p-4">
              <p className="font-mono uppercase tracking-[0.14em] text-[11px] mb-1.5">
                {isEs ? "Última ejecución" : "Last run"}
              </p>
              <p className="text-[var(--color-fg)]">
                {data.lastRun
                  ? `${data.lastRun.status} — ${data.lastRun.date?.slice(0, 16).replace("T", " ")}`
                  : isEs ? "sin ejecuciones" : "no runs"}
              </p>
              {data.lastExecutions && data.lastExecutions.length > 0 ? (
                <ul className="mt-2 space-y-1 text-[11px]">
                  {data.lastExecutions.map((x) => (
                    <li key={x.id} className={x.status === "error" ? "text-red-400" : "text-[var(--color-fg-muted)]"}>
                      {x.status} · {x.startedAt?.slice(0, 16).replace("T", " ")}
                      {x.error ? ` — ${x.error}` : ""}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 p-4">
              <p className="font-mono uppercase tracking-[0.14em] text-[11px] mb-1.5">
                {isEs ? "Subjects (no editables acá)" : "Subjects (read-only here)"}
              </p>
              <p className="text-[var(--color-fg)] truncate">ES: “{data.subjects.es}”</p>
              <p className="text-[var(--color-fg)] truncate">EN: “{data.subjects.en}”</p>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <label className="block text-[12px] font-mono uppercase tracking-[0.14em] text-[var(--color-fg-muted)] mb-2">
                {isEs ? "Cuerpo en español (HTML simple)" : "Spanish body (simple HTML)"}
              </label>
              <textarea
                value={bodyEs}
                onChange={(e) => setBodyEs(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 p-4 text-[13px] font-mono text-[var(--color-fg)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-mono uppercase tracking-[0.14em] text-[var(--color-fg-muted)] mb-2">
                {isEs ? "Cuerpo en inglés (HTML simple)" : "English body (simple HTML)"}
              </label>
              <textarea
                value={bodyEn}
                onChange={(e) => setBodyEn(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/60 p-4 text-[13px] font-mono text-[var(--color-fg)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              onClick={() => void save()}
              disabled={saving || !dirty}
              className="rounded-full bg-[var(--color-accent)] px-6 py-2.5 text-[13px] font-semibold text-[var(--color-bg)] disabled:opacity-40 hover:opacity-90 transition-opacity"
            >
              {saving ? (isEs ? "Guardando…" : "Saving…") : isEs ? "Guardar en el flujo" : "Save to the flow"}
            </button>
            <span className="text-[12px] text-[var(--color-fg-muted)]">
              {dirty
                ? isEs ? "Cambios sin guardar" : "Unsaved changes"
                : isEs ? "Sin cambios" : "No changes"}
            </span>
          </div>
        </>
      ) : null}
    </main>
  );
}
