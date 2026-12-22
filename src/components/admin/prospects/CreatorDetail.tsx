"use client";

import { useState } from "react";
import type { Lead, OpStatus, ReviewStatus } from "@/lib/outreach/types";
import { OUTREACH_TEMPLATES, recommendedTemplateId, renderOutreachTemplate, templateLang } from "@/lib/outreach/templates";
import { suggestChannel, type ProspectContact } from "@/lib/prospects/contacts";
import { contactSummary, ContactLog, SentForm, type RecordContact } from "./ContactLog";
import { buttonCls, Fact, inputCls, SafeLink, Tag } from "./ui";

function initialMessage(lead: Lead): string {
  if (lead.op_last_message || lead.op_hook) return lead.op_last_message || lead.op_hook || "";
  const template = OUTREACH_TEMPLATES.find((t) => t.id === recommendedTemplateId(lead));
  return template ? renderOutreachTemplate(template, lead) : "";
}

const handleUrl = (base: string, handle: string | null) => (handle ? `${base}${handle.replace(/^@+/, "")}` : null);

export function CreatorDetail({
  lead,
  isEs,
  saving,
  onReview,
  onStatus,
  contacts,
  onRecord,
}: {
  lead: Lead;
  isEs: boolean;
  saving: boolean;
  onReview: (status: ReviewStatus) => void;
  onStatus: (status: OpStatus) => void;
  contacts: ProspectContact[];
  onRecord: RecordContact;
}) {
  const [message, setMessage] = useState(() => initialMessage(lead));
  const [copied, setCopied] = useState(false);
  const approved = lead.status === "qualified";
  const templates = OUTREACH_TEMPLATES.filter((t) => t.lang === templateLang(lead.language));
  const links = [
    { label: "Instagram", href: handleUrl("https://instagram.com/", lead.instagram_handle) },
    { label: "X", href: handleUrl("https://x.com/", lead.twitter_handle) },
    { label: "TikTok", href: handleUrl("https://tiktok.com/@", lead.tiktok_handle) },
    { label: "LinkedIn", href: lead.linkedin_url },
    { label: isEs ? "Enlaces" : "Links", href: lead.bio_link_url },
  ].filter((c) => c.href);

  async function copy() {
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <h2 className="break-words text-[20px] font-semibold tracking-tight">{lead.name || lead.handle}</h2>
      <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
        {[lead.platform, lead.subscribers != null && `${lead.subscribers.toLocaleString(isEs ? "es-CO" : "en-US")} ${isEs ? "seguidores" : "followers"}`]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Tag tone={approved ? "ok" : lead.status === "rejected" ? "no" : "wait"}>
          {approved ? (isEs ? "Aprobado" : "Approved") : lead.status === "rejected" ? (isEs ? "Rechazado" : "Rejected") : isEs ? "Sin revisar" : "Not reviewed"}
        </Tag>
        {lead.niche && <Tag>{lead.niche}</Tag>}
      </div>

      <p className="mt-3 rounded-lg bg-[var(--color-panel-2)] px-3 py-2 text-[13px] font-medium">{contactSummary(contacts, isEs)}</p>

      <dl className="mt-4">
        <Fact label={isEs ? "Búsqueda" : "Search"}>{lead.source_keyword || "—"}</Fact>
        <Fact label={isEs ? "Perfil" : "Profile"}>
          <SafeLink href={lead.profile_url || lead.source_url}>{isEs ? "Abrir" : "Open"}</SafeLink>
        </Fact>
        <Fact label="Email">{lead.email || "—"}</Fact>
        {links.length > 0 && (
          <Fact label={isEs ? "Contacto" : "Contact"}>
            <span className="inline-flex flex-wrap justify-end gap-x-3">
              {links.map((c) => (
                <SafeLink key={c.label} href={c.href}>{c.label}</SafeLink>
              ))}
            </span>
          </Fact>
        )}
      </dl>
      {lead.classification_reason && <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-fg-muted)]">{lead.classification_reason}</p>}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="creator-message" className="text-[14px] font-semibold">{isEs ? "Mensaje" : "Message"}</label>
        <select
          aria-label={isEs ? "Cambiar por una plantilla" : "Replace with a template"}
          className={`${inputCls} max-w-[220px]`}
          value=""
          onChange={(e) => {
            const template = OUTREACH_TEMPLATES.find((t) => t.id === e.target.value);
            if (template) setMessage(renderOutreachTemplate(template, lead));
          }}
        >
          <option value="">{isEs ? "Usar una plantilla" : "Use a template"}</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </div>
      <textarea id="creator-message" className={`${inputCls} mt-2 h-44 w-full resize-y py-2.5 leading-relaxed`} value={message} onChange={(e) => setMessage(e.target.value)} />
      <p className="mt-1.5 text-[12px] text-[var(--color-fg-muted)]">
        {isEs ? "Nada se envía solo: copia el mensaje y mándalo tú." : "Nothing is sent for you: copy the message and send it yourself."}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {!approved && (
          <button type="button" className={buttonCls("primary")} disabled={saving} onClick={() => onReview("qualified")}>
            {isEs ? "Aprobar" : "Approve"}
          </button>
        )}
        <button type="button" className={buttonCls(approved ? "primary" : "plain")} onClick={() => void copy()}>
          {copied ? (isEs ? "Copiado" : "Copied") : isEs ? "Copiar mensaje" : "Copy message"}
        </button>
        {lead.op_status === "descartado" ? (
          <button type="button" className={buttonCls()} disabled={saving} onClick={() => onStatus("pendiente")}>
            {isEs ? "Recuperar" : "Restore"}
          </button>
        ) : (
          <button type="button" className={buttonCls("quiet")} disabled={saving} onClick={() => onStatus("descartado")}>
            {isEs ? "Descartar" : "Discard"}
          </button>
        )}
      </div>
      <SentForm
        message={message}
        suggested={contacts[0]?.channel ?? suggestChannel(lead.source_url ?? lead.profile_url, lead.platform)}
        isEs={isEs}
        disabled={saving || !approved}
        hint={approved ? undefined : isEs ? "Aprueba al creador antes de marcarlo como enviado." : "Approve the creator before marking it as sent."}
        onRecord={onRecord}
      />
      <ContactLog contacts={contacts} isEs={isEs} saving={saving} onRecord={onRecord} />
    </>
  );
}
