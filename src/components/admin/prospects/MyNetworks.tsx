"use client";

import { useEffect, useState } from "react";
import { NETWORKS, SENDERS, type Network, type Sender, type SenderAccount } from "@/lib/prospects/accounts";
import { authedFetch } from "@/lib/supabase/browser";
import { buttonCls, inputCls } from "./ui";

const networks = Object.keys(NETWORKS) as Network[];
const senders = Object.keys(SENDERS) as Sender[];
const keyOf = (sender: Sender, network: Network) => `${sender}:${network}`;
const toForm = (accounts: SenderAccount[]): Record<string, string> => Object.fromEntries(accounts.map((a) => [keyOf(a.sender, a.network), a.url]));

async function readAccounts(res: Response): Promise<SenderAccount[]> {
  const body = (await res.json().catch(() => null)) as { accounts?: SenderAccount[]; error?: string } | null;
  if (!res.ok || !body?.accounts) throw new Error(body?.error ?? `HTTP ${res.status}`);
  return body.accounts;
}

/** /admin/ops/redes: the profiles messages go out from. "Open" shows the
 *  profile, so JM can see which account is signed in; the page cannot know. */
export function MyNetworks({ isEs }: { isEs: boolean }) {
  const [saved, setSaved] = useState<Record<string, string> | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let live = true;
    authedFetch("/api/admin/prospects/accounts", { cache: "no-store" })
      .then(readAccounts)
      .then((accounts) => {
        if (!live) return;
        setSaved(toForm(accounts));
        setForm(toForm(accounts));
      })
      .catch((e) => live && setLoadError(e instanceof Error ? e.message : "Error"));
    return () => {
      live = false;
    };
  }, []);

  const changed = saved !== null && senders.some((s) => networks.some((n) => (form[keyOf(s, n)] ?? "").trim() !== (saved[keyOf(s, n)] ?? "")));

  async function save() {
    setSaving(true);
    setError(null);
    setDone(false);
    try {
      const rows = senders.flatMap((sender) => networks.map((network) => ({ sender, network, url: form[keyOf(sender, network)] ?? "" })));
      const accounts = await readAccounts(await authedFetch("/api/admin/prospects/accounts", { method: "PUT", body: JSON.stringify({ accounts: rows }) }));
      setSaved(toForm(accounts));
      setForm(toForm(accounts));
      setDone(true);
    } catch (e) {
      const reason = e instanceof Error ? e.message : "Error";
      setError(reason.endsWith(": link") ? `${reason.slice(0, -6)}: ${isEs ? "ese link no es de un perfil de esa red" : "that link is not a profile on that network"}` : reason);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-[26px] font-semibold tracking-tight">{isEs ? "Mis redes" : "My networks"}</h1>
      <p className="mt-1 text-[14px] text-[var(--color-fg-muted)]">
        {isEs
          ? "Los perfiles desde los que sale cada mensaje a un prospecto. Solo links públicos: aquí no se guardan contraseñas."
          : "The profiles each message to a prospect goes out from. Public links only: no passwords are stored here."}
      </p>
      {loadError && (
        <p role="alert" className="mt-6 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-[13px] text-red-300">
          {isEs ? "No se pudieron cargar tus redes" : "Could not load your networks"}: {loadError}
        </p>
      )}
      {!saved && !loadError && <p role="status" className="mt-6 text-[13px] text-[var(--color-fg-muted)]">{isEs ? "Cargando…" : "Loading…"}</p>}

      {saved && (
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div className="grid gap-5 lg:grid-cols-2">
            {senders.map((sender) => (
              <fieldset key={sender} disabled={saving} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-5">
                <legend className="sr-only">{SENDERS[sender]}</legend>
                <p aria-hidden className="text-[16px] font-semibold">{SENDERS[sender]}</p>
                <p className="mt-0.5 text-[13px] text-[var(--color-fg-muted)]">
                  {sender === "personal" ? (isEs ? "Tus perfiles personales. Es la cuenta por defecto." : "Your personal profiles. This is the default account.") : isEs ? "Los perfiles de la empresa." : "The company profiles."}
                </p>
                <div className="mt-4 space-y-2.5">
                  {networks.map((network) => {
                    const key = keyOf(sender, network);
                    const url = saved[key];
                    return (
                      <div key={network} className="flex items-center gap-3 text-[13px]">
                        <label htmlFor={key} className="w-20 shrink-0">{NETWORKS[network].label}</label>
                        <input
                          id={key}
                          type="text"
                          inputMode="url"
                          autoComplete="off"
                          placeholder={`${NETWORKS[network].hosts[0]}/…`}
                          className={`${inputCls} min-w-0 flex-1`}
                          value={form[key] ?? ""}
                          onChange={(e) => {
                            setDone(false);
                            setForm({ ...form, [key]: e.target.value });
                          }}
                        />
                        <span className="w-10 shrink-0">
                          {url && (
                            <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${isEs ? "Abrir" : "Open"} ${NETWORKS[network].label} · ${SENDERS[sender]}`} className="font-medium text-[var(--color-accent)] underline-offset-2 hover:underline">
                              {isEs ? "Abrir" : "Open"}
                            </a>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          {error && <p role="alert" className="mt-4 text-[13px] text-red-300">{isEs ? "No se pudo guardar" : "Could not save"}. {error}</p>}
          <div className="mt-5 flex items-center gap-3">
            <button type="submit" className={buttonCls("primary")} disabled={saving || !changed}>{saving ? (isEs ? "Guardando…" : "Saving…") : isEs ? "Guardar" : "Save"}</button>
            {done && <span role="status" className="text-[13px] text-emerald-300">{isEs ? "Guardado" : "Saved"}</span>}
          </div>
        </form>
      )}
    </section>
  );
}
