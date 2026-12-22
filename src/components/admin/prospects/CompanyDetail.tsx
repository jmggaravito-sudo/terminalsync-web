"use client";

import { useState } from "react";
import { firstMessage } from "@/lib/businessLeads/templates";
import type { BusinessLead, BusinessLeadStatus } from "@/lib/businessLeads/types";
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
}: {
  lead: BusinessLead;
  isEs: boolean;
  saving: boolean;
  onSave: (status: BusinessLeadStatus, notes: string) => void;
}) {
  const [message, setMessage] = useState(() => firstMessage(lead));
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [copied, setCopied] = useState(false);
  const phone = lead.phone_e164?.replace(/\D/g, "");
  const next: { status: BusinessLeadStatus; label: string }[] = [
    { status: "contactado", label: isEs ? "Contactado" : "Contacted" },
    { status: "agendado", label: isEs ? "Agendado" : "Booked" },
    { status: "cliente", label: isEs ? "Ya es cliente" : "Now a customer" },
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

      <label htmlFor="company-notes" className="mt-6 block text-[14px] font-semibold">{isEs ? "Señal y notas" : "Signal and notes"}</label>
      <textarea id="company-notes" className={`${inputCls} mt-2 h-32 w-full resize-y py-2.5 leading-relaxed`} value={notes} onChange={(e) => setNotes(e.target.value)} />
      {notes !== (lead.notes ?? "") && (
        <button type="button" className={`${buttonCls()} mt-2`} disabled={saving} onClick={() => onSave(lead.status, notes)}>
          {isEs ? "Guardar notas" : "Save notes"}
        </button>
      )}

      <label htmlFor="company-message" className="mt-6 block text-[14px] font-semibold">{isEs ? "Mensaje" : "Message"}</label>
      <textarea id="company-message" className={`${inputCls} mt-2 h-44 w-full resize-y py-2.5 leading-relaxed`} value={message} onChange={(e) => setMessage(e.target.value)} />
      <p className="mt-1.5 text-[12px] text-[var(--color-fg-muted)]">
        {isEs ? "Nada se envía solo: copia el mensaje y mándalo tú." : "Nothing is sent for you: copy the message and send it yourself."}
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
      <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-3">
        {next.filter((n) => n.status !== lead.status).map((n) => (
          <button key={n.status} type="button" className={buttonCls()} disabled={saving} onClick={() => onSave(n.status, notes)}>{n.label}</button>
        ))}
        {lead.status === "descartado" ? (
          <button type="button" className={buttonCls()} disabled={saving} onClick={() => onSave("nuevo", notes)}>{isEs ? "Recuperar" : "Restore"}</button>
        ) : (
          <button type="button" className={buttonCls("quiet")} disabled={saving} onClick={() => onSave("descartado", notes)}>{isEs ? "Descartar" : "Discard"}</button>
        )}
      </div>
    </>
  );
}
