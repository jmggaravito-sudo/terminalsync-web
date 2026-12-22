"use client";

import { useEffect, useId, useState } from "react";
import type { Channel } from "@/lib/prospects/contacts";
import type { ProspectDraft } from "@/lib/prospects/drafts";
import { ChannelSelect } from "./ContactLog";
import { buttonCls, inputCls } from "./ui";

export interface ComposerActions {
  /** Saves the text. `por_enviar` approves it and puts it in the queue. */
  save: (draft: { message: string; channel: Channel; state: ProspectDraft["state"] }) => void;
  rewrite: () => void;
  sent: (contact: { message: string; channel: Channel }) => void;
}

/** The suggested message of one prospect: read it, edit it, send it. */
export function Composer({ draft, fallbackChannel, url, writing, saving, isEs, actions }: { draft: ProspectDraft | null; fallbackChannel: Channel; url: string | null; writing: boolean; saving: boolean; isEs: boolean; actions: ComposerActions }) {
  const id = useId();
  const [message, setMessage] = useState(draft?.message ?? "");
  const [channel, setChannel] = useState<Channel>(draft?.channel ?? fallbackChannel);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMessage(draft?.message ?? "");
    if (draft) setChannel(draft.channel);
  }, [draft]);

  if (draft?.state === "por_enviar") {
    const link = url && /^https?:\/\//i.test(url) ? url : null;
    return (
      <div className="mt-3 rounded-xl border border-[var(--color-accent)] bg-[var(--color-panel)] p-3.5">
        <p className="text-[13px] font-semibold">{isEs ? "Aprobado, falta enviarlo" : "Approved, not sent yet"}</p>
        <p className="mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed">{draft.message}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={buttonCls()}
            onClick={async () => {
              await navigator.clipboard.writeText(draft.message);
              setCopied(true);
              if (link) window.open(link, "_blank", "noopener,noreferrer");
            }}
          >
            {copied ? (isEs ? "Copiado" : "Copied") : link ? (isEs ? "Copiar y abrir el post" : "Copy and open the post") : isEs ? "Copiar" : "Copy"}
          </button>
          <ChannelSelect id={`${id}-sent`} value={channel} onChange={setChannel} isEs={isEs} />
          <button type="button" className={buttonCls("primary")} disabled={saving} onClick={() => actions.sent({ message: draft.message, channel })}>
            {isEs ? "Ya se envió" : "It was sent"}
          </button>
          <button type="button" className={buttonCls("quiet")} disabled={saving} onClick={() => actions.save({ message: draft.message, channel, state: "sugerido" })}>
            {isEs ? "Volver a editar" : "Edit again"}
          </button>
        </div>
      </div>
    );
  }

  if (!draft && writing) {
    return <p role="status" className="mt-3 rounded-xl bg-[var(--color-panel-2)] px-3.5 py-3 text-[13px] text-[var(--color-fg-muted)]">{isEs ? "La IA está escribiendo la respuesta…" : "The AI is writing the reply…"}</p>;
  }

  const changed = message.trim() !== (draft?.message ?? "") || (draft !== null && channel !== draft.channel);
  return (
    <div className="mt-3">
      {draft?.warning && <p className="mb-2 rounded-lg bg-amber-500/15 px-3 py-2 text-[13px] text-amber-300">{isEs ? "La IA sugiere no escribirle:" : "The AI suggests not writing:"} {draft.warning}</p>}
      <label htmlFor={id} className="text-[13px] font-medium">{isEs ? "Respuesta sugerida" : "Suggested reply"}</label>
      <textarea
        id={id}
        className={`${inputCls} mt-1.5 h-32 w-full resize-y py-2.5 text-[14px] leading-relaxed`}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onBlur={() => changed && message.trim() && actions.save({ message, channel, state: "sugerido" })}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <ChannelSelect id={`${id}-channel`} value={channel} onChange={setChannel} isEs={isEs} />
        <button type="button" className={buttonCls("primary")} disabled={saving || !message.trim()} onMouseDown={(e) => e.preventDefault()} onClick={() => actions.save({ message, channel, state: "por_enviar" })}>
          {isEs ? "Enviar" : "Send"}
        </button>
        <button type="button" className={buttonCls("quiet")} disabled={saving || writing} onClick={actions.rewrite}>
          {writing ? (isEs ? "Escribiendo…" : "Writing…") : draft ? (isEs ? "Otra versión" : "Another version") : isEs ? "Sugerir con IA" : "Suggest with AI"}
        </button>
      </div>
    </div>
  );
}
