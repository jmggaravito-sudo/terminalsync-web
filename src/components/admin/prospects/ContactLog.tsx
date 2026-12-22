"use client";

import { useState } from "react";
import { CHANNELS, daysWithoutReply, type Channel, type Direction, type ProspectContact } from "@/lib/prospects/contacts";
import { buttonCls, inputCls } from "./ui";

export function when(iso: string, isEs: boolean): string {
  return new Date(iso).toLocaleString(isEs ? "es-CO" : "en-US", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Bogota",
  });
}

/** One line that says where this prospect stands: never contacted, waiting for
 *  a reply since when, or replied. */
export function contactSummary(contacts: ProspectContact[], isEs: boolean, now = Date.now()): string {
  const last = contacts[0];
  if (!last) return isEs ? "Sin contactar" : "Not contacted";
  const channel = isEs ? CHANNELS[last.channel].es : CHANNELS[last.channel].en;
  if (last.direction === "respuesta") return `${isEs ? "Respondió por" : "Replied on"} ${channel} · ${when(last.happened_at, isEs)}`;
  const days = daysWithoutReply(contacts, now) ?? 0;
  const waiting = days > 0 ? (isEs ? ` · ${days} ${days === 1 ? "día" : "días"} sin respuesta` : ` · ${days} ${days === 1 ? "day" : "days"} without a reply`) : "";
  return `${isEs ? "Enviado por" : "Sent on"} ${channel} · ${when(last.happened_at, isEs)}${waiting}`;
}

export type RecordContact = (contact: { direction: Direction; channel: Channel; message: string }) => void;

/** Marks the message above as sent on a channel. */
export function SentForm({ message, suggested, isEs, disabled, hint, onRecord }: { message: string; suggested: Channel; isEs: boolean; disabled: boolean; hint?: string; onRecord: RecordContact }) {
  const [channel, setChannel] = useState<Channel>(suggested);
  return (
    <div className="mt-4 border-t border-[var(--color-border)] pt-4">
      <label htmlFor="sent-channel" className="block text-[13px] font-medium">{isEs ? "¿Por dónde lo enviaste?" : "Where did you send it?"}</label>
      <div className="mt-2 flex flex-wrap gap-2">
        <ChannelSelect id="sent-channel" value={channel} onChange={setChannel} isEs={isEs} />
        <button type="button" className={buttonCls()} disabled={disabled || !message.trim()} onClick={() => onRecord({ direction: "enviado", channel, message })}>
          {isEs ? "Marcar enviado" : "Mark as sent"}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-[12px] text-[var(--color-fg-muted)]">{hint}</p>}
    </div>
  );
}

export function ContactLog({ contacts, isEs, saving, onRecord }: { contacts: ProspectContact[]; isEs: boolean; saving: boolean; onRecord: RecordContact }) {
  const [text, setText] = useState("");
  const [channel, setChannel] = useState<Channel>(contacts[0]?.channel ?? "facebook_dm");
  if (contacts.length === 0) return null;
  return (
    <section className="mt-6 border-t border-[var(--color-border)] pt-5">
      <h3 className="text-[14px] font-semibold">{isEs ? "Historial" : "History"}</h3>
      <ol className="mt-3 space-y-3">
        {contacts.map((c) => (
          <li key={c.id} className={`rounded-xl p-3 text-[13px] ${c.direction === "respuesta" ? "bg-emerald-500/10" : "bg-[var(--color-panel-2)]"}`}>
            <p className="font-medium">
              {c.direction === "respuesta" ? (isEs ? "Respondió" : "Replied") : isEs ? "Enviado" : "Sent"} · {isEs ? CHANNELS[c.channel].es : CHANNELS[c.channel].en}
              <span className="font-normal text-[var(--color-fg-muted)]"> · {when(c.happened_at, isEs)}</span>
            </p>
            <p className="mt-1 whitespace-pre-wrap leading-relaxed">{c.message}</p>
          </li>
        ))}
      </ol>
      <label htmlFor="reply-text" className="mt-4 block text-[13px] font-medium">{isEs ? "Si respondió, pega aquí lo que dijo" : "If they replied, paste what they said"}</label>
      <textarea id="reply-text" className={`${inputCls} mt-2 h-24 w-full resize-y py-2.5 leading-relaxed`} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="mt-2 flex flex-wrap gap-2">
        <ChannelSelect id="reply-channel" value={channel} onChange={setChannel} isEs={isEs} />
        <button
          type="button"
          className={buttonCls()}
          disabled={saving || !text.trim()}
          onClick={() => {
            onRecord({ direction: "respuesta", channel, message: text });
            setText("");
          }}
        >
          {isEs ? "Guardar respuesta" : "Save reply"}
        </button>
      </div>
    </section>
  );
}

function ChannelSelect({ id, value, onChange, isEs }: { id: string; value: Channel; onChange: (channel: Channel) => void; isEs: boolean }) {
  return (
    <select id={id} aria-label={isEs ? "Canal" : "Channel"} className={inputCls} value={value} onChange={(e) => onChange(e.target.value as Channel)}>
      {(Object.keys(CHANNELS) as Channel[]).map((key) => (
        <option key={key} value={key}>{isEs ? CHANNELS[key].es : CHANNELS[key].en}</option>
      ))}
    </select>
  );
}
