"use client";

import { useEffect, useId, useState } from "react";
import { parseKeywords, SEARCH_FILTERS, type FilterEdit, type SearchFilter } from "@/lib/prospects/filters";
import { authedFetch } from "@/lib/supabase/browser";
import { buttonCls, inputCls, Tag } from "./ui";

async function readJson<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error ?? `HTTP ${res.status}`);
  return body as T;
}

/** /admin/ops/filtros: what the daily search looks for, one card per search. */
export function SearchFilters({ isEs }: { isEs: boolean }) {
  const [filters, setFilters] = useState<SearchFilter[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    authedFetch("/api/admin/prospects/filters")
      .then((res) => readJson<{ filters: SearchFilter[] }>(res))
      .then((data) => live && setFilters(data.filters))
      .catch((e) => live && setError(e instanceof Error ? e.message : "Error"));
    return () => {
      live = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-[26px] font-semibold tracking-tight">{isEs ? "Filtros de búsqueda" : "Search filters"}</h1>
      <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
        {isEs
          ? "Qué busca Treg cada día a las 10:00, qué guarda y qué descarta. Lo que cambies se usa desde la siguiente búsqueda."
          : "What Treg searches every day at 10:00, what it keeps and what it drops. Your changes apply from the next search."}
      </p>
      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-[13px] text-red-300">
          {isEs ? "No se pudieron cargar los filtros" : "Could not load the filters"}: {error}
        </p>
      )}
      {!filters && !error && <p role="status" className="mt-6 text-[13px] text-[var(--color-fg-muted)]">{isEs ? "Cargando…" : "Loading…"}</p>}
      <div className="mt-6 space-y-5">
        {filters?.map((filter) => (
          <FilterCard key={filter.key} filter={filter} isEs={isEs} onSaved={(saved) => setFilters((all) => all && all.map((f) => (f.key === saved.key ? saved : f)))} />
        ))}
      </div>
    </section>
  );
}

function FilterCard({ filter, isEs, onSaved }: { filter: SearchFilter; isEs: boolean; onSaved: (filter: SearchFilter) => void }) {
  const info = SEARCH_FILTERS[filter.key];
  const isGeneral = filter.key === "generales";
  const start = { active: filter.active, keywords: filter.keywords.join("\n"), accepts: filter.accepts, rejects: filter.rejects, rules: filter.rules };
  const [form, setForm] = useState(start);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const changed = (Object.keys(start) as (keyof typeof start)[]).some((k) => form[k] !== start[k]);

  const set = (patch: Partial<typeof start>) => {
    setSaved(false);
    setForm((current) => ({ ...current, ...patch }));
  };

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const edit: FilterEdit = { ...form, keywords: parseKeywords(form.keywords.split("\n")) };
      const res = await authedFetch("/api/admin/prospects/filters", { method: "PUT", body: JSON.stringify({ key: filter.key, ...edit }) });
      const { filter: next } = await readJson<{ filter: SearchFilter }>(res);
      onSaved(next);
      setForm({ active: next.active, keywords: next.keywords.join("\n"), accepts: next.accepts, rejects: next.rejects, rules: next.rules });
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[17px] font-semibold">{isEs ? info.es : info.en}</h2>
          {info.source && <Tag>{info.source}</Tag>}
        </div>
        {!isGeneral && (
          <label className="flex items-center gap-2 text-[13px] font-medium">
            <input type="checkbox" className="h-4 w-4 accent-[var(--color-accent-solid)]" checked={form.active} disabled={saving} onChange={(e) => set({ active: e.target.checked })} />
            {isEs ? "Buscar cada día" : "Search every day"}
          </label>
        )}
      </header>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {!isGeneral && (
          <>
            <Field
              wide
              label={isEs ? "Frases que busca, una por línea" : "Search phrases, one per line"}
              value={form.keywords}
              disabled={saving}
              onChange={(keywords) => set({ keywords })}
            />
            <Field label={isEs ? "Qué acepta" : "What it keeps"} value={form.accepts} disabled={saving} onChange={(accepts) => set({ accepts })} />
            <Field label={isEs ? "Qué descarta" : "What it drops"} value={form.rejects} disabled={saving} onChange={(rejects) => set({ rejects })} />
          </>
        )}
        <Field wide label={isGeneral ? (isEs ? "Reglas" : "Rules") : isEs ? "Otras reglas" : "Other rules"} value={form.rules} disabled={saving} onChange={(rules) => set({ rules })} />
      </div>
      {error && <p role="alert" className="mt-3 text-[13px] text-red-300">{isEs ? "No se pudo guardar" : "Could not save"}: {error}</p>}
      <footer className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={buttonCls("primary")} disabled={!changed || saving} onClick={save}>
          {saving ? (isEs ? "Guardando…" : "Saving…") : isEs ? "Guardar" : "Save"}
        </button>
        {changed && !saving && (
          <button type="button" className={buttonCls("quiet")} onClick={() => { setForm(start); setError(null); }}>
            {isEs ? "Deshacer cambios" : "Undo changes"}
          </button>
        )}
        <span role="status" className="text-[13px] text-[var(--color-fg-muted)]">
          {changed
            ? isEs ? "Cambios sin guardar" : "Unsaved changes"
            : saved
              ? isEs ? "Guardado" : "Saved"
              : filter.updated_by
                ? `${isEs ? "Editado el" : "Edited on"} ${new Date(filter.updated_at).toLocaleDateString(isEs ? "es-CO" : "en-US", { day: "numeric", month: "long", timeZone: "America/Bogota" })}`
                : ""}
        </span>
      </footer>
    </article>
  );
}

function Field({ label, value, disabled, wide = false, onChange }: { label: string; value: string; disabled: boolean; wide?: boolean; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label htmlFor={id} className="text-[13px] font-medium">{label}</label>
      <textarea
        id={id}
        rows={Math.max(3, value.split("\n").length + 1)}
        className={`${inputCls} mt-1.5 !h-auto w-full min-h-24 [field-sizing:content] resize-y py-2.5 text-[14px] leading-relaxed`}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
