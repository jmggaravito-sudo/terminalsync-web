"use client";

import type { Lead, OpStatus } from "@/lib/outreach/types";
import type { ProspectContact } from "@/lib/prospects/contacts";
import type { AffiliateProgress } from "@/lib/affiliates/invite";
import { AffiliateStatus } from "./AffiliateStatus";
import { contactSummary, ContactLog, type RecordContact } from "./ContactLog";
import { buttonCls, Fact, SafeLink, Tag } from "./ui";

const handleUrl = (base: string, handle: string | null) => (handle ? `${base}${handle.replace(/^@+/, "")}` : null);

export function CreatorDetail({
  lead,
  isEs,
  saving,
  onStatus,
  contacts,
  affiliate,
  onRecord,
}: {
  lead: Lead;
  isEs: boolean;
  saving: boolean;
  onStatus: (status: OpStatus) => void;
  contacts: ProspectContact[];
  affiliate: AffiliateProgress | null;
  onRecord: RecordContact;
}) {
  const approved = lead.status === "qualified";
  const links = [
    { label: "Instagram", href: handleUrl("https://instagram.com/", lead.instagram_handle) },
    { label: "X", href: handleUrl("https://x.com/", lead.twitter_handle) },
    { label: "TikTok", href: handleUrl("https://tiktok.com/@", lead.tiktok_handle) },
    { label: "LinkedIn", href: lead.linkedin_url },
    { label: isEs ? "Enlaces" : "Links", href: lead.bio_link_url },
  ].filter((c) => c.href);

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

      <div className="mt-5 flex flex-wrap gap-2">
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
      <AffiliateStatus lead={lead} contacts={contacts} progress={affiliate} isEs={isEs} />
      <ContactLog contacts={contacts} isEs={isEs} saving={saving} onRecord={onRecord} />
    </>
  );
}
