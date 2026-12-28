/**
 * Sync-AI floating chat widget for terminalsync.ai.
 *
 * Drop-in usage:
 *   <script src="https://terminalsync.ai/widget.js" defer></script>
 *   <script>
 *     SyncAI.init({
 *       endpoint: "https://n8n.nexflowai.net/webhook/sync-ai-inbound",
 *       supportFormEndpoint: "https://n8n.nexflowai.net/webhook/sync-ai-support-form",
 *       eventEndpoint: "https://n8n.nexflowai.net/webhook/sync-ai-event", // optional, analytics beacon
 *       statusEndpoint: "https://n8n.nexflowai.net/webhook/sync-ai-ticket-status", // optional, ticket status refresh
 *       theme: "auto",          // "light" | "dark" | "auto"
 *       buttonText: "Talk to Sync",
 *       greeting: "Hey — I'm Sync. Ask me anything about Terminal Sync.",
 *       userPlan: null,         // "free" | "pro" | null (override per page)
 *     });
 *   </script>
 *
 * Common questions (pricing, trial, encryption, two-device handoff, offline)
 * are answered instantly from a local FAQ — no LLM round-trip — with an
 * "Ask Sync anyway" fall-through. When the agent escalates
 * (`escalated: true`), the chat renders an inline form (email + problem)
 * and the handoff is saved as a local ticket the user can track in-panel.
 *
 * Zero-deps. No tracking beyond an optional, PII-free analytics beacon.
 * Conversation + tickets live in localStorage; clearing the browser drops them.
 */
(function () {
  "use strict";
  if (window.SyncAI && window.SyncAI._initialized) return;

  const STATE = {
    config: null,
    sessionId: null,
    open: false,
    sending: false,
    history: [],
    pendingEscalation: null, // { topic } when last assistant turn escalated; cleared on form submit
    showTickets: false,      // whether the tickets list is expanded
  };

  const STORAGE_KEY = "sync-ai-widget-v1";

  function loadState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
    catch { return null; }
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        sessionId: STATE.sessionId,
        history: STATE.history,
      }));
    } catch { /* quota */ }
  }
  function genSessionId() {
    return "web-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }
  function detectLocale() {
    return (navigator.language || "en-US").toLowerCase();
  }

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (k === "style" && typeof attrs[k] === "object") Object.assign(node.style, attrs[k]);
        else if (k.startsWith("on") && typeof attrs[k] === "function") node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        else if (k === "class") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    for (const child of children) {
      if (child == null) continue;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
  }

  // ---- Styles ----
  function injectStyles() {
    if (document.getElementById("sync-ai-styles")) return;
    const css = `
      #sync-ai-root, #sync-ai-root * { box-sizing: border-box; }
      #sync-ai-launcher {
        position: fixed; right: 20px; bottom: 20px; z-index: 999998;
        font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
        background: #111; color: #fff; border: none; border-radius: 999px;
        padding: 12px 18px 12px 14px; cursor: pointer; font-size: 14px; font-weight: 500;
        box-shadow: 0 4px 16px rgba(0,0,0,.18);
        transition: transform .15s ease, box-shadow .15s ease;
        display: flex; align-items: center; gap: 8px;
      }
      #sync-ai-launcher:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,0,0,.22); }
      #sync-ai-launcher .dot { width: 8px; height: 8px; border-radius: 50%; background: #34d399; flex-shrink: 0; }
      #sync-ai-panel {
        position: fixed; right: 20px; bottom: 88px; z-index: 999999;
        width: 380px; max-width: calc(100vw - 40px); height: 540px; max-height: calc(100vh - 120px);
        background: #fff; color: #111; border-radius: 14px;
        box-shadow: 0 12px 40px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.06);
        font-family: -apple-system, BlinkMacSystemFont, "Inter", system-ui, sans-serif;
        display: flex; flex-direction: column; overflow: hidden;
        transform: translateY(8px); opacity: 0; pointer-events: none;
        transition: transform .18s ease, opacity .18s ease;
      }
      #sync-ai-panel.open { transform: translateY(0); opacity: 1; pointer-events: auto; }
      @media (prefers-color-scheme: dark) {
        #sync-ai-panel.theme-auto { background: #1a1a1a; color: #f5f5f5; }
        #sync-ai-panel.theme-auto .header { border-color: #2a2a2a; }
        #sync-ai-panel.theme-auto .input-row { border-color: #2a2a2a; background: #1a1a1a; }
        #sync-ai-panel.theme-auto textarea, #sync-ai-panel.theme-auto input { background: #222; color: #f5f5f5; border-color: #333; }
        #sync-ai-panel.theme-auto .msg-assistant { background: #222; color: #f5f5f5; }
        #sync-ai-panel.theme-auto .support-form { background: #222; border-color: #333; }
        #sync-ai-panel.theme-auto .ticket-confirm { background: #14532d; color: #d1fae5; border-color: #166534; }
        #sync-ai-panel.theme-auto .tickets-bar { border-color: #333; }
        #sync-ai-panel.theme-auto .tickets-toggle { background: #222; color: #e5e7eb; }
        #sync-ai-panel.theme-auto .ticket-row { border-color: #2a2a2a; }
      }
      #sync-ai-panel .header {
        padding: 14px 16px; border-bottom: 1px solid #eee;
        display: flex; align-items: center; justify-content: space-between;
      }
      #sync-ai-panel .title { font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 8px; }
      #sync-ai-panel .close-btn {
        background: none; border: none; cursor: pointer; padding: 4px;
        opacity: .55; transition: opacity .12s; font-size: 18px; line-height: 1; color: inherit;
      }
      #sync-ai-panel .close-btn:hover { opacity: 1; }
      #sync-ai-panel .messages {
        flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px;
      }
      #sync-ai-panel .msg {
        max-width: 85%; padding: 10px 14px; border-radius: 14px;
        font-size: 14px; line-height: 1.45; white-space: pre-wrap; word-wrap: break-word;
      }
      #sync-ai-panel .msg-user { align-self: flex-end; background: #111; color: #fff; }
      #sync-ai-panel .msg-assistant { align-self: flex-start; background: #f3f4f6; color: #111; }
      #sync-ai-panel .msg-thinking {
        align-self: flex-start; padding: 10px 14px; font-size: 13px; opacity: .55;
      }

      #sync-ai-panel .support-form {
        align-self: stretch; background: #fafafa; border: 1px solid #e5e7eb;
        border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px;
        margin-top: 4px;
      }
      #sync-ai-panel .support-form .form-title {
        font-size: 13px; font-weight: 600; opacity: .85;
      }
      #sync-ai-panel .support-form input,
      #sync-ai-panel .support-form textarea {
        font: inherit; font-size: 14px; padding: 8px 10px; border: 1px solid #e5e7eb;
        border-radius: 8px; outline: none; background: #fff; color: #111;
        transition: border-color .12s;
      }
      #sync-ai-panel .support-form input:focus,
      #sync-ai-panel .support-form textarea:focus { border-color: #111; }
      #sync-ai-panel .support-form textarea {
        resize: vertical; min-height: 70px; max-height: 180px; line-height: 1.4;
      }
      #sync-ai-panel .support-form .form-row {
        display: flex; gap: 8px; align-items: center; justify-content: space-between;
      }
      #sync-ai-panel .support-form .form-error {
        color: #b91c1c; font-size: 12px;
      }
      #sync-ai-panel .support-form .submit-btn {
        background: #111; color: #fff; border: none; border-radius: 8px;
        padding: 8px 14px; font-size: 13px; font-weight: 500; cursor: pointer;
        transition: opacity .12s;
      }
      #sync-ai-panel .support-form .submit-btn:disabled { opacity: .35; cursor: not-allowed; }
      #sync-ai-panel .ticket-confirm {
        align-self: stretch; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0;
        border-radius: 10px; padding: 10px 14px; font-size: 13px;
      }
      #sync-ai-panel .msg-deflected { display: flex; flex-direction: column; gap: 6px; }
      #sync-ai-panel .quick-badge {
        font-size: 10px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase;
        color: #2563eb;
      }
      #sync-ai-panel .ask-anyway {
        align-self: flex-start; background: none; border: none; padding: 0; cursor: pointer;
        font: inherit; font-size: 12px; color: #6b7280; text-decoration: underline; text-underline-offset: 2px;
      }
      #sync-ai-panel .ask-anyway:hover { color: #2563eb; }
      #sync-ai-panel .tickets-bar {
        align-self: stretch; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;
      }
      #sync-ai-panel .tickets-toggle {
        width: 100%; display: flex; align-items: center; justify-content: space-between;
        background: #fafafa; border: none; cursor: pointer; font: inherit; font-size: 12px; font-weight: 600;
        color: #374151; padding: 8px 12px;
      }
      #sync-ai-panel .tickets-count {
        min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: #2563eb; color: #fff;
        font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
      }
      #sync-ai-panel .ticket-row {
        display: flex; align-items: center; gap: 8px; padding: 7px 12px; border-top: 1px solid #eee; font-size: 12px;
      }
      #sync-ai-panel .ticket-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      #sync-ai-panel .ticket-subj { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      #sync-ai-panel .ticket-status { opacity: .6; flex-shrink: 0; }

      #sync-ai-panel .input-row {
        padding: 12px 14px; border-top: 1px solid #eee; display: flex; gap: 8px; align-items: flex-end;
        background: #fff;
      }
      #sync-ai-panel textarea#sync-ai-input {
        flex: 1; resize: none; border: 1px solid #e5e7eb; border-radius: 10px;
        padding: 10px 12px; font-size: 14px; font-family: inherit; min-height: 40px; max-height: 120px;
        line-height: 1.4; outline: none; transition: border-color .12s;
      }
      #sync-ai-panel textarea#sync-ai-input:focus { border-color: #111; }
      #sync-ai-panel .send-btn {
        background: #111; color: #fff; border: none; border-radius: 10px;
        padding: 10px 14px; font-size: 13px; font-weight: 500; cursor: pointer;
        transition: opacity .12s, transform .08s;
      }
      #sync-ai-panel .send-btn:disabled { opacity: .35; cursor: not-allowed; }
      #sync-ai-panel .send-btn:not(:disabled):hover { opacity: .92; }
      #sync-ai-panel .powered {
        text-align: center; font-size: 11px; opacity: .45; padding: 6px 0;
      }
    `;
    const style = el("style", { id: "sync-ai-styles" });
    style.textContent = css;
    document.head.appendChild(style);
  }

  let launcherEl, panelEl, messagesEl, textareaEl, sendBtnEl;

  // ---- Language detection from conversation (not OS) ----
  // Why: the OS locale and the conversation language often differ. A user on
  // a Spanish-speaking customer might be chatting with the agent in English. The form
  // should match the *conversation*, since that's what the user expects.
  function detectConvLang() {
    const lastUser = [...STATE.history].reverse().find(t => t.role === "user");
    if (!lastUser) return null;
    const t = " " + lastUser.content.toLowerCase()
      .replace(/[^a-záéíóúñüàâãçèêìíîòóôõùú\s]/g, " ") + " ";
    const dicts = {
      en: [" the ", " of ", " and ", " to ", " is ", " in ", " you ", " that ", " it ", " for ", " on ", " with ", " as ", " was ", " are ", " i ", " my ", " want ", " how ", " what ", " can ", " do ", " not ", " this ", " a "],
      es: [" el ", " la ", " de ", " que ", " y ", " en ", " un ", " es ", " se ", " no ", " los ", " las ", " del ", " por ", " con ", " mi ", " yo ", " esto ", " cómo ", " qué ", " quiero ", " hola ", " gracias "],
      pt: [" de ", " que ", " e ", " a ", " o ", " do ", " da ", " em ", " um ", " para ", " com ", " não ", " uma ", " os ", " no ", " eu ", " meu ", " minha ", " como ", " quero ", " olá "],
    };
    let best = null, bestScore = 0;
    for (const lang in dicts) {
      let score = 0;
      for (const w of dicts[lang]) if (t.includes(w)) score++;
      if (score > bestScore) { bestScore = score; best = lang; }
    }
    return bestScore >= 2 ? best : null;
  }

  // ---- i18n strings (matches conversation lang first, OS lang as fallback) ----
  function tr(key) {
    const lang = detectConvLang() || (navigator.language || "en").toLowerCase().slice(0, 2);
    const dict = {
      formTitle: { es: "Conectarte con nuestro equipo", pt: "Falar com nossa equipe", en: "Connect with our team" },
      emailLabel: { es: "Tu email", pt: "Seu email", en: "Your email" },
      problemLabel: { es: "Cuéntanos qué pasa", pt: "Conte o que está acontecendo", en: "Tell us what's happening" },
      submit: { es: "Enviar", pt: "Enviar", en: "Send" },
      sending: { es: "Enviando…", pt: "Enviando…", en: "Sending…" },
      received: { es: "✓ Recibido. Te respondemos al email en pocas horas.", pt: "✓ Recebido. Respondemos em poucas horas no email.", en: "✓ Received. We'll reply to your email within a few hours." },
      errEmail: { es: "Email inválido", pt: "Email inválido", en: "Invalid email" },
      errProblem: { es: "Por favor da un poco más de detalle (mín. 10 caracteres)", pt: "Por favor, dê um pouco mais de detalhes (mín. 10 caracteres)", en: "Please add a bit more detail (min 10 chars)" },
      errNetwork: { es: "No se pudo enviar. Reintenta en un momento.", pt: "Não foi possível enviar. Tente novamente.", en: "Couldn't send. Try again in a moment." },
      quickAnswer: { es: "Respuesta rápida", pt: "Resposta rápida", en: "Quick answer" },
      askAnyway: { es: "¿No te sirvió? Preguntá a Sync →", pt: "Não ajudou? Pergunte ao Sync →", en: "Didn't help? Ask Sync →" },
      ticketsLabel: { es: "Mis tickets", pt: "Meus tickets", en: "My tickets" },
      status_open: { es: "abierto", pt: "aberto", en: "open" },
      status_pending: { es: "en proceso", pt: "em andamento", en: "pending" },
      status_resolved: { es: "resuelto", pt: "resolvido", en: "resolved" },
      status_closed: { es: "cerrado", pt: "fechado", en: "closed" },
    };
    return (dict[key] && (dict[key][lang] || dict[key].en)) || key;
  }

  // ====================================================================
  // FAQ deflection — answer the most common questions instantly + for free,
  // without a round-trip to the LLM. MIRROR of src/lib/faq/match.mjs +
  // faq.data.json (the desktop app's tested versions). MUST STAY IN SYNC:
  // this widget is a zero-deps drop-in file and can't import from src/lib,
  // so the matcher + data are copied verbatim. Update both when either changes.
  // POLICY: NO money questions (pricing/trial/billing) — those escalate to the
  // bot. Only stable, non-commercial facts are deflected here.
  // ====================================================================
  const FAQ_ENTRIES = [
    { id: "encryption", lang: "es", patterns: ["es seguro", "cifrado", "encriptado", "pueden ver mi codigo", "ven mi codigo", "privacidad", "zero knowledge"], answer: "Tus copias en la nube se guardan cifradas: tus secretos, credenciales, memoria y conversaciones se cifran en tu computadora con AES-256-GCM antes de subirse, y ni Terminal Sync ni el proveedor de nube pueden leerlas. Tus archivos de proyecto se guardan en TU propia nube (tu Drive), bajo tu cuenta. Los mensajes que envías a la IA incluida, y lo que ella lee de tus archivos para responder, pasan por el servicio de Terminal Sync hacia el proveedor de la IA." },
    { id: "encryption", lang: "en", patterns: ["is it secure", "encryption", "encrypted", "can you see my code", "privacy", "zero knowledge"], answer: "Your cloud copies are stored encrypted: your secrets, credentials, memory and conversations are encrypted on your computer with AES-256-GCM before upload, and neither Terminal Sync nor the cloud provider can read them. Your project files are stored in YOUR own cloud (your Drive), under your account. The messages you send to the included AI, and what it reads from your files to answer, go through the Terminal Sync service to the AI provider." },
    { id: "two-devices", lang: "es", patterns: ["dos equipos", "dos computadoras", "dos maquinas", "pasar de una computadora a otra", "sincronizar entre equipos", "handoff", "otro equipo"], answer: "Usá transcript-resume: dejá de escribir en una computadora, esperá a que sincronice, y abrí/importá/resumí en la otra. No edites la misma sesión de IA desde dos equipos al mismo tiempo." },
    { id: "two-devices", lang: "en", patterns: ["two devices", "two computers", "move between devices", "sync between devices", "handoff", "other device"], answer: "Use transcript-resume: stop writing on one computer, wait for sync, then open/import/resume on the other. Don't edit the same AI session from two devices at once." },
    { id: "offline", lang: "es", patterns: ["funciona sin internet", "sin conexion", "offline", "sin internet"], answer: "El trabajo local sigue andando sin conexión; la sincronización con la nube se reanuda automáticamente cuando vuelves a tener internet." },
    { id: "offline", lang: "en", patterns: ["work offline", "without internet", "no connection", "offline"], answer: "Local work keeps running offline; cloud sync resumes automatically once you're back online." },
    { id: "included-ai", lang: "es", patterns: ["la ia incluida es ilimitada", "cuantos mensajes me da la ia", "se me acabo la ia incluida", "alcance el uso de ia de este mes", "cuando se renueva la ia incluida", "limite de la ia incluida"], answer: "No es ilimitada: la IA incluida tiene un límite de uso justo por mes, puesto para frenar abuso, y alcanza para cientos de mensajes. El cupo se renueva solo al empezar cada mes. Si lo alcanzas, el chat te avisa y el cupo vuelve al empezar el mes siguiente. La prueba de bienvenida es distinta: es un cupo único, no vuelve cada mes." },
    { id: "included-ai", lang: "en", patterns: ["is the included ai unlimited", "how many messages does the ai give me", "i ran out of included ai", "reached my ai usage this month", "when does the included ai reset", "included ai limit"], answer: "It is not unlimited: the included AI has a fair-use limit each month, there to stop abuse, and it covers hundreds of messages. The allowance renews on its own at the start of each month. If you reach it, the chat tells you, and the allowance comes back at the start of the next month. The welcome allowance is different: it is one-time and does not come back each month." },
  ];
  const FAQ_STOPWORDS = new Set(["the","a","an","is","are","do","does","how","what","can","i","my","me","to","of","it","on","in","for","and","you","your","el","la","los","las","un","una","es","son","como","que","cuanto","mi","mis","de","del","en","para","y","o","se","su","tu","con","por","al"]);
  function faqTokenize(text) {
    return String(text == null ? "" : text).toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/).filter((t) => t.length > 1 && !FAQ_STOPWORDS.has(t));
  }
  function faqNormalize(text) {
    return String(text == null ? "" : text).toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }
  function faqScore(entry, queryTokens, normalizedQuery) {
    if (queryTokens.length === 0) return 0;
    const kw = new Set();
    for (const p of entry.patterns) for (const tok of faqTokenize(p)) kw.add(tok);
    let hits = 0;
    for (const qt of queryTokens) if (kw.has(qt)) hits++;
    let score = hits / queryTokens.length;
    for (const p of entry.patterns) {
      const np = faqNormalize(p);
      if (np && np.split(" ").length >= 2 && normalizedQuery.includes(np)) { score = Math.max(score, 0.95); break; }
    }
    return score;
  }
  function matchFaq(query, locale, minScore) {
    minScore = minScore || 0.6;
    const queryTokens = faqTokenize(query);
    if (queryTokens.length === 0) return null;
    const normalizedQuery = faqNormalize(query);
    const lang = String(locale || "en").slice(0, 2).toLowerCase();
    const inLang = FAQ_ENTRIES.filter((e) => e.lang === lang);
    const pools = inLang.length ? [inLang, FAQ_ENTRIES] : [FAQ_ENTRIES];
    for (const pool of pools) {
      let best = null;
      for (const entry of pool) {
        const score = faqScore(entry, queryTokens, normalizedQuery);
        if (!best || score > best.score) best = { entry, score };
      }
      if (best && best.score >= minScore) return { id: best.entry.id, answer: best.entry.answer, score: best.score };
    }
    return null;
  }

  // ---- Fire-and-forget analytics beacon (no PII) ----
  // FAQ deflections never reach n8n, so we beacon deflected=true to make the
  // deflection rate measurable. Best-effort; never blocks or throws.
  function logEvent(ev) {
    try {
      const url = STATE.config && STATE.config.eventEndpoint;
      if (!url) return;
      fetch(url, {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "web", locale: detectLocale(),
          deflected: !!ev.deflected, escalated: !!ev.escalated,
          deflection_rejected: !!ev.deflectionRejected,
          reason: ev.reason || "", created_at: new Date().toISOString(),
        }),
      }).catch(function () {});
    } catch (e) { /* analytics is best-effort */ }
  }

  // ---- Ticket status refresh ----
  // Ask the backend for the current status of open tickets and merge it into
  // the local ledger. No-op until config.statusEndpoint is set; never throws.
  function refreshOpenTickets() {
    try {
      const url = STATE.config && STATE.config.statusEndpoint;
      if (!url) return;
      const refs = loadTickets()
        .filter((t) => (t.status === "open" || t.status === "pending") && t.ref)
        .map((t) => t.ref);
      if (refs.length === 0) return;
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refs: refs }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const updates = Array.isArray(data) ? data : data && Array.isArray(data.updates) ? data.updates : [];
          if (!updates.length) return;
          const current = loadTickets();
          const merged = mergeStatusUpdates(current, updates);
          if (merged !== current) { saveTickets(merged); renderMessages(); }
        })
        .catch(function () {});
    } catch (e) { /* best-effort */ }
  }

  // ====================================================================
  // Local ticket ledger — persist + track escalations so the user can see
  // their open requests instead of them vanishing after the confirm toast.
  // MIRROR of src/lib/tickets.mjs (desktop, tested). MUST STAY IN SYNC.
  // ====================================================================
  const TICKETS_KEY = "sync-ai-tickets-v1";
  function loadTickets() {
    try { const r = JSON.parse(localStorage.getItem(TICKETS_KEY) || "null"); return Array.isArray(r) ? r : []; }
    catch { return []; }
  }
  function saveTickets(list) {
    try { localStorage.setItem(TICKETS_KEY, JSON.stringify(list)); } catch { /* quota */ }
  }
  function openTicketCount(list) {
    return list.reduce((n, t) => (t.status === "open" || t.status === "pending" ? n + 1 : n), 0);
  }
  function recordTicket(input) {
    const now = Date.now();
    const ticket = {
      id: "tkt-" + now.toString(36) + "-" + Math.random().toString(36).slice(2, 8),
      ref: input.ref || null,
      subject: (input.subject || "").trim() || "Support request",
      status: "open", email: input.email || "", channel: "web",
      createdAt: now, updatedAt: now,
    };
    const list = loadTickets();
    // Dedupe by server ref, else prepend.
    const idx = ticket.ref ? list.findIndex((t) => t.ref && t.ref === ticket.ref) : -1;
    if (idx === -1) list.unshift(ticket); else list[idx] = Object.assign({}, list[idx], ticket, { id: list[idx].id });
    list.sort((a, b) => b.updatedAt - a.updatedAt);
    saveTickets(list);
    return ticket;
  }
  // Apply server-pushed status updates {ref,status,note} by ref. MIRROR of
  // tickets.mjs mergeStatusUpdates (MUST STAY IN SYNC; the widget-parity test
  // checks it). Returns the SAME list reference when nothing changed.
  function mergeStatusUpdates(list, updates) {
    if (!Array.isArray(updates) || updates.length === 0) return list;
    const valid = { open: 1, pending: 1, resolved: 1, closed: 1 };
    const byRef = new Map();
    for (const u of updates) if (u && u.ref) byRef.set(u.ref, u);
    if (byRef.size === 0) return list;
    const now = Date.now();
    let changed = false;
    const next = list.map((t) => {
      const u = t.ref ? byRef.get(t.ref) : undefined;
      if (!u) return t;
      const status = u.status && valid[u.status] ? u.status : t.status;
      const curNote = t.lastNote !== undefined ? t.lastNote : null;
      const note = u.note !== undefined ? u.note : curNote;
      if (status !== t.status || note !== curNote) {
        changed = true;
        return Object.assign({}, t, { status: status, lastNote: note, updatedAt: now });
      }
      return t;
    });
    if (!changed) return list;
    next.sort((a, b) => b.updatedAt - a.updatedAt);
    return next;
  }

  function buildTicketsBar() {
    const tickets = loadTickets();
    if (tickets.length === 0) return null;
    const open = openTicketCount(tickets);
    const bar = el("div", { class: "tickets-bar" });
    const head = el("button", {
      class: "tickets-toggle", type: "button",
      onClick: () => { STATE.showTickets = !STATE.showTickets; renderMessages(); },
    }, el("span", null, tr("ticketsLabel")),
       el("span", { class: "tickets-count" }, open > 0 ? String(open) : "—"));
    bar.appendChild(head);
    if (STATE.showTickets) {
      const colors = { open: "#2563eb", pending: "#b45309", resolved: "#059669", closed: "#9ca3af" };
      for (const tk of tickets) {
        bar.appendChild(el("div", { class: "ticket-row" },
          el("span", { class: "ticket-dot", style: { background: colors[tk.status] || "#9ca3af" } }),
          el("span", { class: "ticket-subj" }, tk.subject),
          el("span", { class: "ticket-status" }, tr("status_" + tk.status) + (tk.ref ? " · #" + tk.ref : "")),
        ));
      }
    }
    return bar;
  }

  function buildDeflectedTurn(turn) {
    const wrap = el("div", { class: "msg msg-assistant msg-deflected" });
    wrap.appendChild(el("span", { class: "quick-badge" }, tr("quickAnswer")));
    wrap.appendChild(el("div", null, turn.content));
    wrap.appendChild(el("button", {
      class: "ask-anyway", type: "button",
      onClick: () => send(turn.query, true),
    }, tr("askAnyway")));
    return wrap;
  }

  function renderMessages() {
    messagesEl.innerHTML = "";
    const ticketsBar = buildTicketsBar();
    if (ticketsBar) messagesEl.appendChild(ticketsBar);
    if (STATE.history.length === 0) {
      const greet = STATE.config.greeting || "Hey — I'm Sync. Ask me anything about Terminal Sync.";
      messagesEl.appendChild(el("div", { class: "msg msg-assistant" }, greet));
    }
    for (const turn of STATE.history) {
      if (turn.kind === "ticket-confirm") {
        messagesEl.appendChild(el("div", { class: "ticket-confirm" }, turn.content));
        continue;
      }
      if (turn.deflected) {
        messagesEl.appendChild(buildDeflectedTurn(turn));
        continue;
      }
      const cls = turn.role === "user" ? "msg msg-user" : "msg msg-assistant";
      messagesEl.appendChild(el("div", { class: cls }, turn.content));
    }
    if (STATE.sending) {
      messagesEl.appendChild(el("div", { class: "msg-thinking" }, "Sync is typing…"));
    }
    if (STATE.pendingEscalation && !STATE.sending) {
      messagesEl.appendChild(buildSupportForm(STATE.pendingEscalation));
    }
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function buildSupportForm(escalation) {
    const wrap = el("div", { class: "support-form" });
    wrap.appendChild(el("div", { class: "form-title" }, tr("formTitle")));

    const emailInput = el("input", {
      type: "email",
      placeholder: tr("emailLabel"),
      autocomplete: "email",
    });
    const problemInput = el("textarea", {
      placeholder: tr("problemLabel"),
      rows: 3,
    });
    // Pre-fill problem with the user's last message if there's one
    const lastUser = [...STATE.history].reverse().find(t => t.role === "user");
    if (lastUser) problemInput.value = lastUser.content;

    const errEl = el("div", { class: "form-error" });
    const submitBtn = el("button", {
      class: "submit-btn",
      type: "button",
      onClick: async () => {
        const email = emailInput.value.trim();
        const problem = problemInput.value.trim();
        const errs = [];
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push(tr("errEmail"));
        if (problem.length < 10) errs.push(tr("errProblem"));
        if (errs.length) { errEl.textContent = errs.join(" · "); return; }
        errEl.textContent = "";
        submitBtn.disabled = true;
        submitBtn.textContent = tr("sending");
        try {
          const formEndpoint = STATE.config.supportFormEndpoint;
          if (!formEndpoint) throw new Error("supportFormEndpoint not configured");
          const res = await fetch(formEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email,
              problem,
              session_id: STATE.sessionId,
              channel: "web",
              topic_hint: escalation.topic || "",
              user_locale: detectLocale(),
            }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            const msg = (data.errors || []).join(", ") || `HTTP ${res.status}`;
            errEl.textContent = msg;
            submitBtn.disabled = false;
            submitBtn.textContent = tr("submit");
            return;
          }
          // Success — record a local ticket so the user can track it, then
          // clear the pending escalation and append the confirm toast.
          const data = await res.json().catch(() => ({}));
          recordTicket({
            subject: escalation.topic || problem.slice(0, 80),
            ref: data.ticketId || null,
            email: email,
          });
          STATE.pendingEscalation = null;
          STATE.showTickets = true;
          STATE.history.push({ kind: "ticket-confirm", content: tr("received") });
          saveState();
          renderMessages();
        } catch (e) {
          errEl.textContent = tr("errNetwork");
          submitBtn.disabled = false;
          submitBtn.textContent = tr("submit");
        }
      },
    }, tr("submit"));

    wrap.appendChild(emailInput);
    wrap.appendChild(problemInput);
    wrap.appendChild(errEl);
    const row = el("div", { class: "form-row" });
    row.appendChild(el("span", null, ""));
    row.appendChild(submitBtn);
    wrap.appendChild(row);
    return wrap;
  }

  // `bypassFaq` re-asks Sync directly when the instant FAQ answer didn't help.
  async function send(message, bypassFaq) {
    if (!message.trim() || STATE.sending) return;
    // A bypass means the user rejected a prior quick answer — quality signal.
    if (bypassFaq) logEvent({ deflectionRejected: true });
    // Clear any prior pending form when user keeps chatting
    STATE.pendingEscalation = null;
    STATE.history.push({ role: "user", content: message });

    // Deflection: answer the most common questions instantly + for free,
    // skipping the LLM. Conservative — only a confident match short-circuits.
    if (!bypassFaq) {
      const hit = matchFaq(message, detectConvLang() || detectLocale());
      if (hit) {
        STATE.history.push({ role: "assistant", content: hit.answer, deflected: true, query: message });
        logEvent({ deflected: true });
        saveState();
        renderMessages();
        return;
      }
    }

    STATE.sending = true;
    renderMessages();

    let assistantText = "";
    let escalated = false;
    let escalationTopic = "";
    try {
      const res = await fetch(STATE.config.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "web",
          session_id: STATE.sessionId,
          user_id: null,
          message,
          user_locale: detectLocale(),
          context: {
            page: location.pathname,
            user_plan: STATE.config.userPlan ?? null,
          },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      assistantText = data.response || "(empty response)";
      escalated = !!data.escalated;
      escalationTopic = data.topic || "";
    } catch (e) {
      assistantText = "Couldn't reach Sync right now. Try again in a moment.";
      // eslint-disable-next-line no-console
      console.error("[SyncAI] send failed:", e);
    } finally {
      STATE.history.push({ role: "assistant", content: assistantText });
      STATE.sending = false;
      if (escalated) {
        STATE.pendingEscalation = { topic: escalationTopic };
      }
      saveState();
      renderMessages();
    }
  }

  function buildPanel() {
    const themeClass = `theme-${STATE.config.theme || "auto"}`;
    panelEl = el("div", { id: "sync-ai-panel", class: themeClass },
      el("div", { class: "header" },
        el("div", { class: "title" },
          el("span", { class: "dot", style: { width: "8px", height: "8px", borderRadius: "50%", background: "#34d399", display: "inline-block" } }),
          "Sync — Terminal Sync support",
        ),
        el("button", { class: "close-btn", onClick: togglePanel, "aria-label": "Close" }, "×"),
      ),
      (messagesEl = el("div", { class: "messages" })),
      (function () {
        const row = el("div", { class: "input-row" });
        textareaEl = el("textarea", {
          id: "sync-ai-input",
          rows: 1,
          placeholder: "Ask anything…",
          onKeydown: (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              const v = textareaEl.value;
              textareaEl.value = "";
              send(v);
            }
          },
          onInput: () => { sendBtnEl.disabled = !textareaEl.value.trim() || STATE.sending; },
        });
        sendBtnEl = el("button", {
          class: "send-btn",
          disabled: "",
          onClick: () => { const v = textareaEl.value; textareaEl.value = ""; send(v); },
        }, "Send");
        row.appendChild(textareaEl);
        row.appendChild(sendBtnEl);
        return row;
      })(),
      el("div", { class: "powered" }, "TerminalSync Support · Conversation stays in your browser"),
    );
    document.body.appendChild(panelEl);
  }

  function togglePanel() {
    STATE.open = !STATE.open;
    panelEl.classList.toggle("open", STATE.open);
    if (STATE.open) {
      renderMessages();
      refreshOpenTickets();
      setTimeout(() => textareaEl.focus(), 200);
    }
  }

  function buildLauncher() {
    const text = STATE.config.buttonText || "Talk to Sync";
    launcherEl = el("button", { id: "sync-ai-launcher", onClick: togglePanel, "aria-label": "Open Sync support" },
      el("span", { class: "dot" }),
      text,
    );
    document.body.appendChild(launcherEl);
  }

  function init(config) {
    if (!config || !config.endpoint) {
      console.error("[SyncAI] init: missing required `endpoint`");
      return;
    }
    STATE.config = config;
    const saved = loadState();
    if (saved && saved.sessionId) {
      STATE.sessionId = saved.sessionId;
      STATE.history = Array.isArray(saved.history) ? saved.history : [];
    } else {
      STATE.sessionId = genSessionId();
      STATE.history = [];
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mount);
    } else {
      mount();
    }
  }
  function mount() {
    injectStyles();
    const root = el("div", { id: "sync-ai-root" });
    document.body.appendChild(root);
    buildPanel();
    buildLauncher();
  }

  window.SyncAI = {
    init,
    open: () => { if (!STATE.open) togglePanel(); },
    close: () => { if (STATE.open) togglePanel(); },
    reset: () => {
      STATE.history = [];
      STATE.pendingEscalation = null;
      STATE.sessionId = genSessionId();
      saveState();
      renderMessages();
    },
    _initialized: true,
  };
})();
