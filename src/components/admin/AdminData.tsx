"use client";

import { useEffect, useState } from "react";
import { authedFetch } from "@/lib/supabase/browser";

/** Loads one admin API as the signed-in user. `data` stays null until it arrives. */
export function useAdminData<T>(url: string, isEs: boolean) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    authedFetch(url, { cache: "no-store" })
      .then(async (res) => {
        if (!alive) return;
        if (res.status === 401) setError(isEs ? "Inicia sesión para ver esta página." : "Sign in to see this page.");
        else if (res.status === 403) setError(isEs ? "Tu cuenta no tiene acceso de administrador." : "Your account has no admin access.");
        else if (!res.ok) setError(isEs ? `No se pudo cargar (${res.status}).` : `Could not load (${res.status}).`);
        else setData((await res.json()) as T);
      })
      .catch(() => {
        if (alive) setError(isEs ? "No se pudo cargar. Revisa tu conexión." : "Could not load. Check your connection.");
      });
    return () => {
      alive = false;
    };
  }, [url, isEs]);

  return { data, error };
}

export function AdminDataNotice({ error, isEs }: { error: string | null; isEs: boolean }) {
  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-16">
      <p role={error ? "alert" : "status"} className="text-[14px] text-[var(--color-fg-muted)]">
        {error ?? (isEs ? "Cargando…" : "Loading…")}
      </p>
    </main>
  );
}
