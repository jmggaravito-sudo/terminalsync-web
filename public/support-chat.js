/* Chat de soporte de la landing. Habla con /api/agent, el mismo bot de la app.
   Vive en un shadow root: no toca los estilos de la página ni ella los suyos.
   No crea nada en el navegador hasta que la persona escribe el primer mensaje. */
(function () {
  if (window.__tsSupportChat) return;
  window.__tsSupportChat = true;

  var MAIL = "support@terminalsync.ai";
  var KEY = "ts-support-session";
  var TEXT = {
    es: {
      open: "Abrir chat de soporte", close: "Cerrar chat", title: "Asistente de TS", sub: "Ventas y soporte con IA",
      hello: "Hola, soy el asistente de TS. ¿En qué te ayudo?",
      quick: ["¿Cómo empiezo?", "¿Cuánto cuesta?", "¿Qué tan seguro es?"],
      placeholder: "Escribe tu mensaje", send: "Enviar", typing: "Escribiendo…",
      error: "No pude responder en este momento. Inténtalo otra vez o escríbenos a ",
      many: "Enviaste muchos mensajes seguidos. Espera unos minutos o escríbenos a ",
      human: "Para hablar con una persona, escríbenos a ", retry: "Intentar otra vez",
    },
    en: {
      open: "Open support chat", close: "Close chat", title: "TS Assistant", sub: "AI sales and support",
      hello: "Hi, I'm the TS assistant. How can I help?",
      quick: ["How do I start?", "How much does it cost?", "How secure is it?"],
      placeholder: "Type your message", send: "Send", typing: "Typing…",
      error: "I couldn't answer right now. Try again or email us at ",
      many: "You sent many messages in a row. Wait a few minutes or email us at ",
      human: "To talk to a person, email us at ", retry: "Try again",
    },
  };
  var lang = function () { return /^en/i.test(document.documentElement.lang) ? "en" : "es"; };
  var t = function () { return TEXT[lang()]; };

  var CSS =
    ":host{all:initial}*{box-sizing:border-box}" +
    ".root{font-family:var(--sans,Arial,sans-serif);color:var(--fg,#16181d);font-size:15px;line-height:1.5}" +
    "button,textarea{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none}" +
    ":focus-visible{outline:2px solid var(--accent,#6a48e8);outline-offset:2px}" +
    ".fab{position:fixed;right:20px;bottom:20px;z-index:60;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:#6a48e8;color:#fff;box-shadow:0 8px 24px rgb(0 0 0/.22)}" +
    ".fab:hover{background:#5a37d6}.fab svg{width:26px;height:26px}" +
    ".panel{position:fixed;right:20px;bottom:88px;z-index:60;width:380px;max-width:calc(100vw - 32px);height:560px;max-height:calc(100dvh - 108px);display:flex;flex-direction:column;overflow:hidden;background:var(--bg-2,#fff);border:1px solid var(--line-2,rgba(24,26,31,.16));border-radius:16px;box-shadow:0 18px 50px rgb(0 0 0/.22)}" +
    ".panel[hidden]{display:none}" +
    "header{display:flex;align-items:center;gap:12px;padding:14px 12px 14px 18px;border-bottom:1px solid var(--line,rgba(24,26,31,.1))}" +
    "header div{flex:1}h2{margin:0;font-size:16px;font-weight:600}header p{margin:0;font-size:13px;color:var(--fg-2,#565b64)}" +
    ".x{width:40px;height:40px;border-radius:10px;display:grid;place-items:center}.x:hover{background:var(--surface-2,#f5f6f8)}" +
    ".log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:10px}" +
    ".m{max-width:86%;padding:10px 14px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}" +
    ".bot{align-self:flex-start;background:var(--surface-2,#f5f6f8)}.me{align-self:flex-end;background:#6a48e8;color:#fff}" +
    ".m a{color:var(--accent-2,#5a37d6);text-decoration:underline}" +
    ".wait{color:var(--fg-2,#565b64)}" +
    ".quick{display:flex;flex-wrap:wrap;gap:8px}.chip{min-height:38px;padding:0 14px;border:1px solid var(--line-2,rgba(24,26,31,.16));border-radius:999px;font-size:14px}" +
    ".chip:hover{border-color:var(--accent,#6a48e8)}" +
    "form{display:flex;gap:8px;align-items:flex-end;padding:12px;border-top:1px solid var(--line,rgba(24,26,31,.1))}" +
    "textarea{flex:1;resize:none;height:44px;max-height:120px;padding:10px 12px;font-size:16px;background:var(--surface,#fff);border:1px solid var(--line-2,rgba(24,26,31,.16));border-radius:10px}" +
    ".send{height:44px;padding:0 16px;border-radius:10px;background:#6a48e8;color:#fff;font-weight:600}.send:disabled{opacity:.45;cursor:default}" +
    "@media (max-width:480px){.panel{right:8px;left:8px;bottom:8px;width:auto;max-width:none;height:min(620px,calc(100dvh - 16px));max-height:none}.open .fab{display:none}}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(path) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "20"); s.setAttribute("height", "20");
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", path); s.appendChild(p);
    return s;
  }
  function link(href, text) {
    var a = el("a", "", text); a.href = href;
    if (/^https:/.test(href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  }

  var host = el("div"); host.id = "ts-support-chat";
  var shadow = host.attachShadow({ mode: "open" });
  shadow.appendChild(el("style", "", CSS));
  var root = el("div", "root"); shadow.appendChild(root);

  var fab = el("button", "fab"); fab.type = "button"; fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "panel");
  fab.appendChild(icon("M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12z"));
  var panel = el("section", "panel"); panel.id = "panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-labelledby", "title");
  var head = el("header"), names = el("div"), title = el("h2"), sub = el("p"), x = el("button", "x");
  title.id = "title"; x.type = "button"; x.appendChild(icon("M6 6l12 12M18 6L6 18"));
  names.append(title, sub); head.append(names, x);
  var log = el("div", "log"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite");
  var hello = el("div", "m bot"), quick = el("div", "quick"); log.append(hello, quick);
  var form = el("form"), input = el("textarea"), send = el("button", "send");
  input.rows = 1; input.maxLength = 2000; send.type = "submit"; send.disabled = true;
  form.append(input, send); panel.append(head, log, form); root.append(panel, fab);

  function labels() {
    var c = t();
    fab.setAttribute("aria-label", panel.hidden ? c.open : c.close); x.setAttribute("aria-label", c.close);
    title.textContent = c.title; sub.textContent = c.sub; hello.textContent = c.hello;
    input.placeholder = c.placeholder; input.setAttribute("aria-label", c.placeholder); send.textContent = c.send;
    quick.replaceChildren.apply(quick, c.quick.map(function (q) {
      var b = el("button", "chip", q); b.type = "button"; b.onclick = function () { ask(q); }; return b;
    }));
  }
  function toggle(open) {
    panel.hidden = !open; root.classList.toggle("open", open); fab.setAttribute("aria-expanded", String(open)); labels();
    (open ? input : fab).focus();
  }
  function add(node) { log.appendChild(node); log.scrollTop = log.scrollHeight; return node; }

  /* Texto plano siempre; solo los enlaces https se vuelven clicables. */
  function say(text) {
    var m = el("div", "m bot");
    text.split(/(https:\/\/[^\s<>()]+[^\s<>().,;:!?])/).forEach(function (part, i) {
      m.append(i % 2 ? link(part, part) : part);
    });
    add(m);
  }
  function withMail(text) { var m = el("div", "m bot", text); m.append(link("mailto:" + MAIL, MAIL)); return add(m); }

  var memory = null, busy = false;
  function session(value) {
    try {
      if (value) sessionStorage.setItem(KEY, value);
      memory = sessionStorage.getItem(KEY) || memory;
    } catch (e) { /* almacenamiento bloqueado: dura lo que dure la página */ }
    if (value) memory = value;
    return memory;
  }

  async function ask(text, again) {
    if (busy) return;
    busy = true; send.disabled = true; quick.remove();
    if (!again) add(el("div", "m me", text));
    var wait = add(el("div", "m bot wait", t().typing)), status = 0;
    try {
      var res = await fetch("/api/agent", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session(), message: text, userLocale: lang(), page: location.pathname }),
      });
      status = res.status;
      var data = await res.json();
      if (!res.ok || !data.response) throw new Error("no answer");
      session(data.sessionId); wait.remove(); say(data.response);
      if (data.escalated) withMail(t().human);
    } catch (e) {
      wait.remove();
      var failed = withMail(status === 429 ? t().many : t().error);
      if (status !== 429) {
        var retry = el("button", "chip", t().retry); retry.type = "button"; retry.style.alignSelf = "flex-start";
        retry.onclick = function () { if (busy) return; failed.remove(); retry.remove(); ask(text, true); };
        add(retry);
      }
    } finally {
      busy = false; send.disabled = !input.value.trim();
    }
  }

  function submit() { var text = input.value.trim(); if (!text || busy) return; input.value = ""; ask(text); }
  fab.onclick = function () { toggle(panel.hidden); };
  x.onclick = function () { toggle(false); };
  form.onsubmit = function (e) { e.preventDefault(); submit(); };
  input.oninput = function () { send.disabled = busy || !input.value.trim(); };
  input.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } };
  root.onkeydown = function (e) { if (e.key === "Escape" && !panel.hidden) toggle(false); };
  addEventListener("ts-lang", labels);
  labels(); document.body.appendChild(host);
})();
