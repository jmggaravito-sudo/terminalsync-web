"use client";

import { useState } from "react";
import { NETWORKS, SENDERS, type Network, type Sender, type SenderAccount } from "@/lib/prospects/accounts";
import { authedFetch } from "@/lib/supabase/browser";
import { buttonCls, inputCls } from "./ui";

const networks = Object.keys(NETWORKS) as Network[];
const senders = Object.keys(SENDERS) as Sender[];
const keyOf = (sender: Sender, network: Network) => `${sender}:${network}`;

/** The profiles messages go out from. A button opens the profile, so JM can
 *  see which account is signed in; the page itself cannot know that. */
export function MyNetworks({ accounts, loadError, isEs, onSaved }: { accounts: SenderAccount[] | null; loadError: string | null; isEs: boolean; onSaved: (accounts: SenderAccount[]) => void }) {
  const [form, setForm] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const edit = () => {
    setError(null);
    setForm(Object.fromEntries((accounts ?? []).map((a) => [keyOf(a.sender, a.network), a.url])));
  };

  async function save() {
    if (!form) return;
    setSaving(true);
    setError(null);
    try {
      const rows = senders.flatMap((sender) => networks.map((network) => ({ sender, network, url: form[keyOf(sender, network)] ?? "" })));
      const res = await authedFetch("/api/admin/prospects/accounts", { method: "PUT", body: JSON.stringify({ accounts: rows }) });
      const body = (await res.json().catch(() => null)) as { accounts?: SenderAccount[]; error?: string } | null;
      if (!res.ok || !body?.accounts) {
        const reason = body?.error ?? `HTTP ${res.status}`;
        throw new Error(reason.endsWith(": link") ? `${reason.slice(0, -6)}: ${isEs ? "ese link no es de un perfil de esa red" : "that link is not a profile on that network"}` : reason);
      }
      onSaved(body.accounts);
      setForm(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="my-networks" className="mt-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-4 xl:max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="my-networks" className="text-[15px] font-semibold">{isEs ? "Mis redes" : "My networks"}</h2>
        {!form && accounts && <button type="button" className={buttonCls("quiet")} onClick={edit}>{accounts.length > 0 ? (isEs ? "Editar" : "Edit") : isEs ? "Agregar links" : "Add links"}</button>}
      </div>

      {loadError && <p role="alert" className="mt-1 text-[13px] text-red-300">{isEs ? "No se pudieron cargar tus redes" : "Could not load your networks"}: {loadError}</p>}
      {!form && accounts?.length === 0 && (
        <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">{isEs ? "Agrega los links de tus perfiles para saber desde qué cuenta sale cada mensaje." : "Add your profile links to know which account each message goes out from."}</p>
      )}

      {!form &&
        senders.map((sender) => {
          const own = networks.flatMap((n) => accounts?.filter((a) => a.sender === sender && a.network === n) ?? []);
          return own.length === 0 ? null : (
            <div key={sender} className="mt-2 flex flex-wrap items-center gap-2">
              <span className="w-28 shrink-0 text-[13px] text-[var(--color-fg-muted)]">{SENDERS[sender]}</span>
              {own.map((a) => (
                <a key={a.network} href={a.url} target="_blank" rel="noopener noreferrer" className={buttonCls()}>{NETWORKS[a.network].label}</a>
              ))}
            </div>
          );
        })}

      {form && (
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div className="grid gap-5 md:grid-cols-2">
            {senders.map((sender) => (
              <fieldset key={sender} disabled={saving}>
                <legend className="text-[13px] font-semibold">{SENDERS[sender]} · {sender === "personal" ? (isEs ? "personal" : "personal") : isEs ? "empresa" : "company"}</legend>
                {networks.map((network) => (
                  <label key={network} className="mt-2 flex items-center gap-3 text-[13px]">
                    <span className="w-20 shrink-0">{NETWORKS[network].label}</span>
                    <input
                      type="text"
                      inputMode="url"
                      autoComplete="off"
                      placeholder={`${NETWORKS[network].hosts[0]}/…`}
                      className={`${inputCls} min-w-0 flex-1`}
                      value={form[keyOf(sender, network)] ?? ""}
                      onChange={(e) => setForm({ ...form, [keyOf(sender, network)]: e.target.value })}
                    />
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-[var(--color-fg-muted)]">{isEs ? "Solo links públicos. Aquí no se guardan contraseñas." : "Public links only. No passwords are stored here."}</p>
          {error && <p role="alert" className="mt-2 text-[13px] text-red-300">{isEs ? "No se pudo guardar" : "Could not save"}. {error}</p>}
          <div className="mt-3 flex gap-2">
            <button type="submit" className={buttonCls("primary")} disabled={saving}>{saving ? (isEs ? "Guardando…" : "Saving…") : isEs ? "Guardar" : "Save"}</button>
            <button type="button" className={buttonCls("quiet")} disabled={saving} onClick={() => setForm(null)}>{isEs ? "Cancelar" : "Cancel"}</button>
          </div>
        </form>
      )}
    </section>
  );
}
