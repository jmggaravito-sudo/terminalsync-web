"use client";

import { useState } from "react";
import { affiliateStage, inviteUrl, type AffiliateProgress } from "@/lib/affiliates/invite";
import type { ProspectContact } from "@/lib/prospects/contacts";
import type { Lead } from "@/lib/outreach/types";
import { buttonCls, Tag } from "./ui";

const LABELS = {
  sin_invitar: { es: "Sin invitar", en: "Not invited" },
  invitado: { es: "Invitado", en: "Invited" },
  registrado: { es: "Se registró", en: "Signed up" },
  ventas: { es: "Trajo ventas", en: "Brought sales" },
};

/** Where a creator is in the affiliate program, and their invitation link. */
export function AffiliateStatus({ lead, contacts, progress, isEs }: { lead: Lead; contacts: ProspectContact[]; progress: AffiliateProgress | null; isEs: boolean }) {
  const [copied, setCopied] = useState(false);
  const stage = affiliateStage(String(lead.id), contacts, progress);
  return (
    <div className="mt-5 border-t border-[var(--color-border)] pt-3 text-[13px]">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{isEs ? "Afiliado" : "Affiliate"}</span>
        <Tag tone={stage === "ventas" || stage === "registrado" ? "ok" : stage === "invitado" ? "wait" : "plain"}>{isEs ? LABELS[stage].es : LABELS[stage].en}</Tag>
        {stage === "ventas" && progress && (
          <span className="tabular-nums text-[var(--color-fg-muted)]">
            {isEs ? `${progress.payments} ${progress.payments === 1 ? "pago" : "pagos"} de clientes` : `${progress.payments} customer ${progress.payments === 1 ? "payment" : "payments"}`} · ${progress.earned.toFixed(2)} {isEs ? "en comisiones" : "in commissions"}
          </span>
        )}
      </div>
      {!progress && (
        <button
          type="button"
          className={`${buttonCls()} mt-2`}
          onClick={async () => {
            await navigator.clipboard.writeText(inviteUrl(lead.id, lead.language));
            setCopied(true);
          }}
        >
          {copied ? (isEs ? "Link copiado" : "Link copied") : isEs ? "Copiar link de invitación" : "Copy invitation link"}
        </button>
      )}
    </div>
  );
}
