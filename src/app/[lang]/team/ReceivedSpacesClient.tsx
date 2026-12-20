"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { authedFetch } from "@/lib/supabase/browser";
import { parseReceivedInvitations, partitionReceivedInvitations, receivedSpaceLabel, type ReceivedInvitation } from "./receivedSpaces";
import { parseOwnerApprovals, type OwnerApproval } from "./ownerApprovals";
import { parsePaidRosterOwnerView, type PaidRosterOwnerView } from "./paidRosterOwnerView";
import { PaidRosterOwnerPanel } from "./PaidRosterOwnerPanel";
import { PaidRosterInvitationPanel } from "./PaidRosterInvitationPanel";
import { TeamPaidCheckoutCard } from "./TeamPaidCheckoutCard";
import { TeamSpaceSetupPanel } from "./TeamSpaceSetupPanel";
import { TeamConversationPanel } from "./TeamConversationPanel";
import { parseOwnedTeamSpaces, type OwnedTeamSpace } from "./teamSharedSpaces";
import { parseOwnedSpaceInvitations, type OwnedSpaceInvitation } from "./ownedSpaceInvitations";

type Entitlement = { eligible?: boolean; seat_limit?: number; source?: string | null; expires_at?: string | null };

export function ReceivedSpacesClient({ lang, paidRosterEnabled = false }: { lang: string; paidRosterEnabled?: boolean }) {
  const es = lang === "es";
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [trialMessage, setTrialMessage] = useState<string | null>(null);
  const [claimingTrial, setClaimingTrial] = useState(false);
  const [invitations, setInvitations] = useState<ReceivedInvitation[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [approvals, setApprovals] = useState<OwnerApproval[]>([]);
  const [paidRoster, setPaidRoster] = useState<PaidRosterOwnerView | null>(null);
  const [ownedSpaces, setOwnedSpaces] = useState<OwnedTeamSpace[]>([]);
  const [ownedInvitations, setOwnedInvitations] = useState<OwnedSpaceInvitation[]>([]);
  const activeLoadController = useRef<AbortController | null>(null);
  const loadSequence = useRef(0);
  const collections = partitionReceivedInvitations(invitations);

  const markUnauthorized = useCallback(() => {
    setAuthenticated(false);
    setInvitations([]);
    setEntitlement(null);
    setApprovals([]);
    setPaidRoster(null);
    setOwnedSpaces([]);
    setOwnedInvitations([]);
  }, []);

  // The first Team read is also the server-verified smoke allowlist check.
  // Do not render or probe the rest of the Team surface for an account the
  // server has not explicitly admitted to the controlled two-account smoke.
  const markUnavailable = useCallback(() => {
    setUnavailable(true);
    setAuthenticated(false);
    setInvitations([]);
    setEntitlement(null);
    setApprovals([]);
    setPaidRoster(null);
    setOwnedSpaces([]);
    setOwnedInvitations([]);
  }, []);

  const load = useCallback(async () => {
    // A retry, a child refresh, or a language change supersedes any earlier
    // read. Abort the network work where possible and keep the sequence guard
    // for fetch implementations that settle after an abort.
    activeLoadController.current?.abort();
    const controller = new AbortController();
    activeLoadController.current = controller;
    const sequence = ++loadSequence.current;
    const isCurrent = () => activeLoadController.current === controller
      && loadSequence.current === sequence
      && !controller.signal.aborted;

    setLoading(true); setError(null); setAuthenticated(true); setUnavailable(false);
    try {
      // GET only: never claim/start a trial as a side effect of opening this page.
      // Complete this server-side access check before issuing any auxiliary
      // Team reads, so a non-allowlisted account cannot use the Team UI/API.
      const entitlementResponse = await authedFetch("/api/team/trial", { signal: controller.signal });
      if (!isCurrent()) return;
      if (entitlementResponse.status === 401) {
        markUnauthorized(); return;
      }
      if (entitlementResponse.status === 403 || entitlementResponse.status === 503) {
        markUnavailable(); return;
      }
      if (!entitlementResponse.ok) throw new Error("load");
      const entitlementBody = await entitlementResponse.json();
      if (!isCurrent()) return;
      setEntitlement(entitlementBody && typeof entitlementBody === "object" ? entitlementBody : null);

      const [invitationsResponse, requestResponse, rosterResponse, spacesResponse] = await Promise.all([
        // Keep transport failures auxiliary too. Actual 401 responses still
        // reach the explicit auth check below.
        authedFetch("/api/team/invitations", { signal: controller.signal }).catch(() => null),
        authedFetch("/api/team/requests", { signal: controller.signal }).catch(() => null),
        // Trial-only Team deliberately excludes 0045/0046/0052. Do not probe
        // their RPC-backed endpoint or expose its seat-invitation UI until the
        // separately gated paid rollout is enabled.
        paidRosterEnabled
          ? authedFetch("/api/team/paid-roster", { signal: controller.signal }).catch(() => null)
          : Promise.resolve(null),
        // Spaces are optional so a rolling deployment cannot hide legacy cards.
        authedFetch("/api/team/spaces", { cache: "no-store", referrerPolicy: "no-referrer", signal: controller.signal }).catch(() => null),
      ]);
      if (!isCurrent()) return;
      if (invitationsResponse?.status === 401 || requestResponse?.status === 401) {
        markUnauthorized(); return;
      }
      // A healthy entitlement response is enough to keep the no-card claim
      // visible. Invitation/request reads are auxiliary on first load and can
      // fail transiently during a rolling deployment; do not make that hide
      // the recovery path for an account whose Team trial is not active yet.
      if (!invitationsResponse?.ok || !requestResponse?.ok) throw new Error("load");
      const [invitationBody, requestBody] = await Promise.all([invitationsResponse.json(), requestResponse.json()]);
      if (!isCurrent()) return;
      setInvitations(parseReceivedInvitations(invitationBody));
      setApprovals(parseOwnerApprovals(requestBody));
      // A 403/503/404 roster response must not make the shared-spaces page fail:
      // only a paid rollout may read it, and only a real paid owner can see it.
      if (rosterResponse?.ok) {
        const rosterBody = await rosterResponse.json().catch(() => null);
        if (!isCurrent()) return;
        setPaidRoster(parsePaidRosterOwnerView(rosterBody));
      } else setPaidRoster(null);
      if (spacesResponse?.ok) {
        const spacesBody = await spacesResponse.json().catch(() => null);
        if (!isCurrent()) return;
        const parsedSpaces = parseOwnedTeamSpaces(spacesBody);
        setOwnedSpaces(parsedSpaces);
        // Only owners with a shared space need this metadata-only follow-up.
        // Avoid probing a new Team route for accounts with no owned spaces.
        if (parsedSpaces.length > 0) {
          const ownedInvitationsResponse = await authedFetch("/api/team/invitations/owned", {
            cache: "no-store",
            referrerPolicy: "no-referrer",
            signal: controller.signal,
          }).catch(() => null);
          if (!isCurrent()) return;
          if (ownedInvitationsResponse?.ok) {
            const ownedInvitationBody = await ownedInvitationsResponse.json().catch(() => null);
            if (!isCurrent()) return;
            setOwnedInvitations(parseOwnedSpaceInvitations(ownedInvitationBody));
          } else setOwnedInvitations([]);
        } else setOwnedInvitations([]);
      } else {
        setOwnedSpaces([]);
        setOwnedInvitations([]);
      }
    } catch {
      if (isCurrent()) setError(es ? "No pudimos cargar tus invitaciones. Intenta de nuevo." : "We couldn't load your invitations. Please try again.");
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [es, markUnavailable, markUnauthorized, paidRosterEnabled]);

  useEffect(() => {
    void load();
    return () => {
      loadSequence.current += 1;
      activeLoadController.current?.abort();
    };
  }, [load]);

  async function respond(invitation: ReceivedInvitation, accept: boolean) {
    setBusyId(invitation.id); setError(null);
    try {
      const response = await authedFetch("/api/team/invitations/respond", { method: "POST", body: JSON.stringify({ invitationId: invitation.id, accept }) });
      if (response.status === 401) { markUnauthorized(); return; }
      if (!response.ok) throw new Error("respond");
      setInvitations((current) => accept
        ? current.map((item) => item.id === invitation.id ? { ...item, status: "accepted" } : item)
        : current.filter((item) => item.id !== invitation.id));
    } catch {
      setError(es ? "No pudimos actualizar la invitación. Intenta de nuevo." : "We couldn't update the invitation. Please try again.");
    } finally { setBusyId(null); }
  }

  async function respondToRequest(request: OwnerApproval, accept: boolean) {
    setBusyId(request.id); setError(null);
    try {
      const response = await authedFetch("/api/team/requests/respond", { method: "POST", body: JSON.stringify({ requestId: request.id, accept }) });
      if (response.status === 401) { markUnauthorized(); return; }
      if (!response.ok) throw new Error("respond");
      setApprovals((current) => accept ? current.map((item) => item.id === request.id ? { ...item, status: "accepted", canRespond: false } : item) : current.filter((item) => item.id !== request.id));
    } catch {
      setError(es ? "No pudimos actualizar la solicitud. Intenta de nuevo." : "We couldn't update the request. Please try again.");
    } finally { setBusyId(null); }
  }

  async function claimTrial() {
    setClaimingTrial(true); setTrialMessage(null); setError(null);
    try {
      const response = await authedFetch("/api/team/trial", { method: "POST" });
      if (response.status === 401) { markUnauthorized(); return; }
      if (response.status === 403 || response.status === 503) { markUnavailable(); return; }
      const body = await response.json().catch(() => null);
      if (!response.ok || !body || !["started", "already_claimed"].includes(body.result)) throw new Error("claim");
      if (body.entitlement && typeof body.entitlement === "object") setEntitlement(body.entitlement);
      setTrialMessage(body.result === "started"
        ? (es ? "Prueba Team iniciada por 7 días. No se requiere tarjeta ni se hará un cobro automático." : "Your 7-day Team trial has started. No card is required and there is no automatic charge.")
        : (body.entitlement?.eligible
          ? (es ? "Ya tienes acceso Team activo; no se inició otra prueba." : "You already have active Team access; no additional trial was started.")
          : (es ? "La prueba única ya fue utilizada o venció. No se inició otra prueba." : "The one-time trial was already claimed or has expired. No new trial was started.")));
    } catch {
      setError(es ? "No pudimos iniciar la prueba Team. Intenta de nuevo." : "We couldn't start the Team trial. Please try again.");
    } finally { setClaimingTrial(false); }
  }

  return <section aria-labelledby="team-heading" style={{ maxWidth: 760, margin: "3rem auto", padding: "0 1.25rem", color: "#172033" }}>
    <h1 id="team-heading">{es ? "Espacios compartidos" : "Shared spaces"}</h1>
    {loading ? <p role="status">{es ? "Cargando…" : "Loading…"}</p> : null}
    {!loading && unavailable ? <p role="status">{es ? "Team no está disponible para esta cuenta durante esta prueba controlada." : "Team is not available to this account during this controlled smoke."}</p> : null}
    {!loading && !unavailable && !authenticated ? <p role="status">{es ? "Inicia sesión para ver tus invitaciones." : "Sign in to view your invitations."}</p> : null}
    {!loading && !unavailable && authenticated && error ? <div role="alert"><p>{error}</p><button onClick={() => void load()}>{es ? "Reintentar" : "Retry"}</button></div> : null}
    {!loading && !unavailable && authenticated ? <p>{es ? "La aprobación solo comparte metadatos de la solicitud; no envía, importa ni lee contenido o documentos." : "Approval is metadata consent only; it does not send, import, or read content or documents."}</p> : null}
    {!loading && !unavailable && authenticated && approvals.some((item) => item.status === "pending" && item.canRespond) ? <section aria-labelledby="owner-approval-heading">
      <h2 id="owner-approval-heading">{es ? "Solicitudes que requieren tu aprobación" : "Requests awaiting your approval"}</h2>
      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "1rem" }}>
      {approvals.filter((item) => item.status === "pending" && item.canRespond).map((request) => <li key={request.id} style={{ border: "1px solid #d5dbea", borderRadius: 12, padding: "1rem" }}>
        <strong>{request.spaceName}</strong>
        <p>{request.kind === "document" ? (es ? "Documento" : "Document") : (es ? "Contexto" : "Context")}</p>
        {request.itemCount !== null ? <p>{es ? "Elementos" : "Items"}: {request.itemCount}</p> : null}
        <div style={{ display: "flex", gap: ".75rem", marginTop: ".85rem" }}>
          <button disabled={busyId === request.id} onClick={() => void respondToRequest(request, true)}>{es ? "Aprobar" : "Approve"}</button>
          <button disabled={busyId === request.id} onClick={() => void respondToRequest(request, false)}>{es ? "Rechazar" : "Decline"}</button>
        </div>
      </li>)}
      </ul>
    </section> : null}
    {!loading && !unavailable && authenticated && entitlement && entitlement.eligible === false ? <p>{es ? "Tu cuenta no tiene acceso Team activo en este momento." : "Your account does not currently have active Team access."}</p> : null}
    {!loading && !unavailable && authenticated && entitlement && entitlement.eligible === false ? <section aria-labelledby="team-trial-heading">
      <h2 id="team-trial-heading">{es ? "Prueba Team sin tarjeta" : "Team trial, no card required"}</h2>
      <p>{es ? "Puedes solicitar una única prueba de 7 días (168 horas). No hay cobro automático. Al terminar la prueba puedes contratar Team pagado desde esta página." : "You may claim one 7-day (168-hour) trial. There is no automatic charge. When the trial ends you can subscribe to paid Team from this page."}</p>
      <button disabled={claimingTrial} onClick={() => void claimTrial()}>{claimingTrial ? (es ? "Iniciando…" : "Starting…") : (es ? "Iniciar prueba Team" : "Claim Team trial")}</button>
      {trialMessage ? <p role="status">{trialMessage}</p> : null}
    </section> : null}
    {!loading && !unavailable && authenticated && entitlement?.eligible ? <p role="status">{es ? `Acceso Team activo${entitlement.expires_at ? ` hasta ${new Date(entitlement.expires_at).toLocaleDateString("es")}` : ""}.` : `Team access is active${entitlement.expires_at ? ` until ${new Date(entitlement.expires_at).toLocaleDateString("en")}` : ""}.`}</p> : null}
    {!loading && !unavailable && authenticated && paidRosterEnabled ? <TeamPaidCheckoutCard lang={lang} onUnauthorized={markUnauthorized} onUnavailable={markUnavailable} /> : null}
    {!loading && !unavailable && authenticated && paidRosterEnabled && paidRoster?.has_active_team ? <PaidRosterOwnerPanel lang={lang} roster={paidRoster} /> : null}
    {!loading && !unavailable && authenticated && paidRosterEnabled && paidRoster?.has_active_team ? <PaidRosterInvitationPanel lang={lang} roster={paidRoster} /> : null}
    {!loading && !unavailable && authenticated && entitlement?.eligible ? <TeamSpaceSetupPanel lang={lang} spaces={ownedSpaces} ownedInvitations={ownedInvitations} onChanged={load} onUnauthorized={markUnauthorized} /> : null}
    {!loading && !unavailable && authenticated && entitlement?.eligible ? <TeamConversationPanel lang={lang} ownedSpaces={ownedSpaces} receivedSpaces={collections.received} onUnauthorized={markUnauthorized} /> : null}
    {!loading && !unavailable && authenticated && !error && collections.pending.length === 0 && collections.received.length === 0 && ownedSpaces.length === 0 && !approvals.some((item) => item.status === "pending" && item.canRespond) ? <p>{es ? "No tienes invitaciones, solicitudes pendientes ni espacios recibidos." : "You have no invitations, pending requests, or received spaces."}</p> : null}
    {!loading && !unavailable && authenticated && collections.pending.length > 0 ? <section aria-labelledby="pending-heading">
      <h2 id="pending-heading">{es ? "Invitaciones pendientes" : "Pending invitations"}</h2>
      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "1rem" }}>
      {collections.pending.map((invitation) => <li key={invitation.id} style={{ border: "1px solid #d5dbea", borderRadius: 12, padding: "1rem" }}>
        <strong>{receivedSpaceLabel(invitation, lang)}</strong>
        <div style={{ display: "flex", gap: ".75rem", marginTop: ".85rem" }}>
          <button disabled={busyId === invitation.id} onClick={() => void respond(invitation, true)}>{es ? "Aceptar" : "Accept"}</button>
          <button disabled={busyId === invitation.id} onClick={() => void respond(invitation, false)}>{es ? "Rechazar" : "Decline"}</button>
        </div>
      </li>)}
      </ul>
    </section> : null}
    {!loading && !unavailable && authenticated && collections.received.length > 0 ? <section aria-labelledby="received-heading">
      <h2 id="received-heading">{es ? "Espacios recibidos" : "Received spaces"}</h2>
      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "1rem" }}>
      {collections.received.map((invitation) => <li key={invitation.id} style={{ border: "1px solid #d5dbea", borderRadius: 12, padding: "1rem" }}>
        <strong>{receivedSpaceLabel(invitation, lang)}</strong>
      </li>)}
      </ul>
    </section> : null}
  </section>;
}
