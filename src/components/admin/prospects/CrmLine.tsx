"use client";

import { useEffect, useState } from "react";
import type { CrmHealth } from "@/lib/prospects/crm";
import type { ProspectContact } from "@/lib/prospects/contacts";
import { authedFetch } from "@/lib/supabase/browser";
import { SafeLink } from "./ui";

/** One line under the title: whether the CRM answers and who is in it. It asks
 *  again when a reply is recorded, since that is what sends people there. */
export function CrmLine({ isEs, contacts }: { isEs: boolean; contacts: ProspectContact[] | null }) {
  const [health, setHealth] = useState<CrmHealth | "error" | null>(null);
  const replies = contacts?.filter((c) => c.direction === "respuesta").length ?? 0;

  useEffect(() => {
    let live = true;
    authedFetch("/api/admin/prospects/crm", { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as CrmHealth) : "error" as const))
      .catch(() => "error" as const)
      .then((next) => live && setHealth(next));
    return () => {
      live = false;
    };
  }, [replies]);

  if (!health) return <p className="mt-2 h-5" aria-hidden />;
  const state = health === "error" ? "error" : health.state;
  const text = {
    connected: isEs ? "CRM conectado" : "CRM connected",
    off: isEs ? "CRM sin conectar" : "CRM not connected",
    down: isEs ? "El CRM no responde. Lo pendiente se reintenta cada hora" : "The CRM is not answering. Pending people are retried every hour",
    error: isEs ? "No se pudo comprobar el CRM" : "Could not check the CRM",
  }[state];
  return (
    <p role="status" className="mt-2 flex min-h-5 flex-wrap items-center gap-x-2 text-[13px] text-[var(--color-fg-muted)]">
      <span aria-hidden className={`h-2 w-2 rounded-full ${state === "connected" ? "bg-emerald-500" : state === "off" ? "bg-[var(--color-border-strong)]" : "bg-amber-500"}`} />
      <span>{text}</span>
      {health !== "error" && (
        <>
          <span>· {health.synced} {isEs ? "en el CRM" : "in the CRM"}</span>
          {health.waiting > 0 && <span className="font-medium text-amber-300">· {health.waiting} {isEs ? "por pasar" : "to send"}</span>}
          {health.url && <SafeLink href={health.url}>{isEs ? "Abrir" : "Open"}</SafeLink>}
        </>
      )}
    </p>
  );
}
