"use client";

import { useState } from "react";
import { genericMessage, messageLang, type MessageLang } from "@/lib/businessLeads/templates";
import type { BusinessLead, BusinessLeadStatus } from "@/lib/businessLeads/types";
import { suggestChannel, type ProspectContact } from "@/lib/prospects/contacts";
import { parseTregNote } from "@/lib/prospects/tregNote";
import { contactSummary, ContactLog, SentForm, type RecordContact } from "./ContactLog";
import { buttonCls, Fact, inputCls, SafeLink, Tag } from "./ui";

/** The cron stores the post it found in `google_maps_url`, so name the link
 *  after where it really goes. */
function sourceLabel(url: string | null, isEs: boolean): string {
  if (!url) return isEs ? "Origen" : "Source";
  if (/facebook\.com/i.test(url)) return isEs ? "Publicación en Facebook" : "Facebook post";
  if (/reddit\.com/i.test(url)) return isEs ? "Publicación en Reddit" : "Reddit post";
  if (/google\.[a-z.]+\/maps|maps\.app|maps\.google/i.test(url)) return "Google Maps";
  return isEs ? "Origen" : "Source";
}

export function CompanyDetail({
  lead,
  isEs,
  saving,
  onSave,
  contacts,
  onRecord,
}: {
  lead: BusinessLead;
  isEs: boolean;
  saving: boolean;
  onSave: (status: BusinessLeadStatus, notes: string) => void;
  contacts: ProspectContact[];
  onRecord: RecordContact;
}) {
  const note = parseTregNote(lead.notes);
  const messageIn = (l: MessageLang) => note[l] ?? genericMessage(lead.name, l);
  const [lang, setLang] = useState<MessageLang>(() => messageLang(lead));
  const [message, setMessage] = useState(() => messageIn(messageLang(lead)));
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [copied, setCopied] = useState(false);
  const phone = lead.phone_e164?.replace(/\D/g, "");
  const next: { status: BusinessLeadStatus; label: string }[] = [
    { status: "agendado", label: isEs ? "Agendado" : "Booked" },
    { status: "cliente", label: isEs ? "Ya es cliente" : "Now a customer" },
    { status: "espera_windows", label: isEs ? "Espera Windows" : "Waiting for Windows" },
  ];

  async function copy() {
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <h2 className="break-words text-[20px] font-semibold tracking-tight">{lead.name}</h2>
      <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">{[lead.category, lead.city, lead.country].filter(Boolean).join(" · ") || "—"}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {lead.niche && <Tag>{lead.niche}</Tag>}
        {lead.rating != null && <Tag>★ {lead.rating} ({lead.reviews_count ?? 0})</Tag>}
      </div>

      <p className="mt-3 rounded-lg bg-[var(--color-panel-2)] px-3 py-2 text-[13px] font-medium">{contactSummary(contacts, isEs)}</p>

      <dl className="mt-4">
        <Fact label={isEs ? "Búsqueda" : "Search"}>{lead.source_keyword || "—"}</Fact>
        <Fact label={sourceLabel(lead.google_maps_url, isEs)}>
          <SafeLink href={lead.google_maps_url}>{isEs ? "Abrir" : "Open"}</SafeLink>
        </Fact>
        <Fact label={isEs ? "Sitio web" : "Website"}>
          <SafeLink href={lead.website_url}>{isEs ? "Abrir" : "Open"}</SafeLink>
        </Fact>
        <Fact label={isEs ? "Teléfono" : "Phone"}>{lead.phone || "—"}</Fact>
        <Fact label="Email">{lead.email || "—"}</Fact>
      </dl>

      {note.signal && (
        <>
          <h3 className="mt-6 text-[14px] font-semibold">{isEs ? "Qué dijo" : "What they said"}</h3>
          <p className="mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed">{note.signal}</p>
        </>
      )}

      <div className="mt-6 flex items-center justify-between gap-2">
        <label htmlFor="company-message" className="text-[14px] font-semibold">{isEs ? "Mensaje" : "Message"}</label>
        <div className="flex gap-1" role="group" aria-label={isEs ? "Idioma del mensaje" : "Message language"}>
          {(["en", "es"] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => {
                setLang(l);
                setMessage(messageIn(l));
              }}
              className={`h-8 rounded-lg px-3 text-[13px] ${lang === l ? "bg-[var(--color-accent-glow)] font-semibold text-[var(--color-accent-soft)]" : "text-[var(--color-fg-muted)] hover:bg-[var(--color-panel-2)]"}`}
            >
              {l === "en" ? (isEs ? "Inglés" : "English") : isEs ? "Español" : "Spanish"}
            </button>
          ))}
        </div>
      </div>
      <textarea id="company-message" className={`${inputCls} mt-2 h-44 w-full resize-y py-2.5 leading-relaxed`} value={message} onChange={(e) => setMessage(e.target.value)} />
      <p className="mt-1.5 text-[12px] text-[var(--color-fg-muted)]">
        {note[lang]
          ? isEs ? "Borrador de la búsqueda diaria. Revísalo antes de enviarlo: nada se envía solo." : "Draft from the daily search. Check it before sending: nothing is sent for you."
          : isEs ? "La búsqueda no dejó borrador para este, así que el mensaje es general. Ajústalo a lo que dijo." : "The search left no draft for this one, so the message is generic. Fit it to what they said."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={buttonCls("primary")} onClick={() => void copy()}>
          {copied ? (isEs ? "Copiado" : "Copied") : isEs ? "Copiar mensaje" : "Copy message"}
        </button>
        {phone && (
          <a className={buttonCls()} href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
            {isEs ? "Abrir en WhatsApp" : "Open in WhatsApp"}
          </a>
        )}
        {lead.email && (
          <a className={buttonCls()} href={`mailto:${lead.email}?subject=TerminalSync&body=${encodeURIComponent(message)}`}>
            {isEs ? "Abrir en el correo" : "Open in email"}
          </a>
        )}
      </div>
      {lead.status === "espera_windows" && (
        <p className="mt-4 rounded-lg bg-amber-500/15 px-3 py-2 text-[13px] text-amber-300">
          {isEs ? "Necesita Windows. No le escribas hasta que salga esa versión." : "Needs Windows. Do not write until that version is out."}
        </p>
      )}
      <SentForm message={message} suggested={contacts[0]?.channel ?? suggestChannel(lead.google_maps_url)} isEs={isEs} disabled={saving || lead.status === "espera_windows"} onRecord={onRecord} />
      <ContactLog contacts={contacts} isEs={isEs} saving={saving} onRecord={onRecord} />
      <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-3">
        {next.filter((n) => n.status !== lead.status).map((n) => (
          <button key={n.status} type="button" className={buttonCls()} disabled={saving} onClick={() => onSave(n.status, notes)}>{n.label}</button>
        ))}
        {lead.status === "descartado" || lead.status === "espera_windows" ? (
          <button type="button" className={buttonCls()} disabled={saving} onClick={() => onSave("nuevo", notes)}>{isEs ? "Recuperar" : "Restore"}</button>
        ) : (
          <button type="button" className={buttonCls("quiet")} disabled={saving} onClick={() => onSave("descartado", notes)}>{isEs ? "Descartar" : "Discard"}</button>
        )}
      </div>
      <details className="mt-4 text-[13px]">
        <summary className="cursor-pointer text-[var(--color-fg-muted)]">{isEs ? "Editar la nota completa" : "Edit the full note"}</summary>
        <textarea aria-label={isEs ? "Nota completa" : "Full note"} className={`${inputCls} mt-2 h-40 w-full resize-y py-2.5 leading-relaxed`} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button type="button" className={`${buttonCls()} mt-2`} disabled={saving || notes === (lead.notes ?? "")} onClick={() => onSave(lead.status, notes)}>
          {isEs ? "Guardar nota" : "Save note"}
        </button>
      </details>
    </>
  );
}
