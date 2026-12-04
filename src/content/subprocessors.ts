/**
 * Lista de subencargados y destinatarios de datos de TerminalSync.
 *
 * Fuente única para la página `/[lang]/legal/subprocessors` y para el futuro
 * anexo del DPA (handoff W4). BORRADOR para validar por abogado.
 *
 * Cómo se construyó (2026-10-16): auditoría del código de este repo
 * (dependencias, variables de entorno, llamadas `fetch`, scripts de la home
 * estática) + la sección 5 de la Política de Privacidad vigente + el
 * documento `docs/handoffs/espana/13-handoff-textos-legales-es-ES.md`.
 *
 *   evidence: "code"     -> lo usa este repo (verificable aquí).
 *   evidence: "policy"   -> lo declara la Política de Privacidad vigente.
 *   evidence: "app-docs" -> figura en la documentación de la app de escritorio;
 *                           NO verificable desde este repo.
 *
 * Todo mecanismo de transferencia o ubicación que no consta se deja como
 * `confirm` ([A CONFIRMAR POR ABOGADO]); nunca se afirma una garantía que no
 * esté documentada.
 *
 * Actualización 2026-12-04 (auditoría de seguridad/privacidad del repo
 * terminal-sync, PR #3341): Z.ai (DPA publicado verificado: sin retención de
 * contenido del API, sin entrenamiento, procesamiento general en Singapur),
 * Supabase (región exacta verificada en consola: AWS us-east-2), SearchApi
 * (alcance real ampliado: 18 capacidades de búsqueda pública + respuesta de IA
 * vía ChatGPT/Perplexity/Google AI Mode), Resend (también recibe el correo de
 * TS Mail), y filas nuevas: Mercado Pago, GoHighLevel, WhatsApp (Meta/Kapso)
 * y Treg.
 */
import type { Bilingual } from "./legalEntity";

export type Subprocessor = {
  id: string;
  name: string;
  purpose: Bilingual;
  data: Bilingual;
  /** Ubicación del tratamiento, solo si consta. */
  location?: Bilingual;
  /** Mecanismo de transferencia fuera del EEE, solo si consta. */
  transfer?: Bilingual;
  /** Qué falta por confirmar (se muestra como [A CONFIRMAR POR ABOGADO]). */
  confirm: Bilingual;
  /** ¿Se activa solo con consentimiento de cookies? */
  consent?: "analytics" | "affiliates";
  /** ¿Solo se usa si la persona usuaria lo pide? */
  onRequest?: boolean;
  evidence: "code" | "policy" | "app-docs";
  url?: string;
};

export const SUBPROCESSORS: Subprocessor[] = [
  {
    id: "zai",
    name: "Z.ai (Zhipu AI)",
    purpose: {
      es: "Genera las respuestas de la IA incluida de TerminalSync.",
      en: "Generates the answers of TerminalSync's included AI.",
    },
    data: {
      es: "Tu mensaje, el material activo del panel de Contexto, la conversación previa de ese espacio, la memoria necesaria para responder y los resultados de las herramientas que la IA usa en ese turno.",
      en: "Your message, the active material in the Context panel, the previous conversation in that workspace, the memory needed to answer and the results of the tools the AI uses in that turn.",
    },
    location: {
      es: "Procesamiento general en Singapur según el DPA publicado por el proveedor; matriz de origen china (Zhipu AI).",
      en: "Processing generally in Singapore according to the provider's published DPA; Chinese-origin parent (Zhipu AI).",
    },
    confirm: {
      es: "mecanismo de transferencia internacional (Singapur no cuenta con decisión de adecuación de la UE) y existencia de un contrato de encargado (art. 28 RGPD) contrasignado con TerminalSync: el proveedor publica su DPA (sin retención de contenido del API, sin entrenamiento con datos del API), pero no está contrasignado bilateralmente; puede solicitarse por el canal enterprise",
      en: "international transfer mechanism (Singapore has no EU adequacy decision) and existence of a processor agreement (GDPR art. 28) countersigned with TerminalSync: the provider publishes its DPA (no API content retention, no training on API data), but it is not bilaterally countersigned; it can be requested via the enterprise channel",
    },
    evidence: "policy",
    url: "https://docs.z.ai/legal-agreement/privacy-policy",
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    purpose: {
      es: "Servidor intermedio (Worker) por el que viaja la petición de IA hasta Z.ai; comprueba que tu plan está al día y cuenta el uso. También DNS y red del sitio.",
      en: "Intermediate server (Worker) the AI request travels through to Z.ai; checks that your plan is current and counts usage. Also DNS and network for the site.",
    },
    data: {
      es: "Contenido de la petición en tránsito (no se guarda). Del uso se registran un identificador de cuenta, el modelo, el tamaño de entrada y salida y el coste, nunca el texto.",
      en: "Request content in transit (not stored). For usage we record an account identifier, the model, input and output size and cost, never the text.",
    },
    confirm: {
      es: "ubicación del tratamiento y mecanismo de transferencia (certificación del Marco de Privacidad de Datos UE-EE. UU. o cláusulas tipo)",
      en: "processing location and transfer mechanism (EU-US Data Privacy Framework certification or standard clauses)",
    },
    evidence: "policy",
    url: "https://www.cloudflare.com/gdpr/introduction/",
  },
  {
    id: "stripe",
    name: "Stripe",
    purpose: {
      es: "Cobro de suscripciones y créditos prepago; facturación.",
      en: "Payment of subscriptions and prepaid credits; invoicing.",
    },
    data: {
      es: "Correo, datos de facturación, estado del plan e importes. Los datos de la tarjeta los recoge Stripe directamente; TerminalSync solo ve los últimos cuatro dígitos.",
      en: "Email, billing details, plan status and amounts. Card data is collected directly by Stripe; TerminalSync only sees the last four digits.",
    },
    location: { es: "Estados Unidos (política vigente).", en: "United States (current policy)." },
    confirm: {
      es: "entidad de Stripe que contrata con clientes de la UE, ubicación y mecanismo de transferencia",
      en: "Stripe entity that contracts with EU customers, location and transfer mechanism",
    },
    evidence: "code",
    url: "https://stripe.com/privacy",
  },
  {
    id: "supabase",
    name: "Supabase",
    purpose: {
      es: "Base de datos y autenticación de cuentas.",
      en: "Account database and authentication.",
    },
    data: {
      es: "Correo, nombre y avatar (si los proporcionas), zona horaria, suscripción, registros de inicio de sesión, tickets y conversaciones de soporte.",
      en: "Email, name and avatar (if you provide them), time zone, subscription, sign-in logs, support tickets and conversations.",
    },
    location: {
      es: "EE. UU. — AWS us-east-2 (Este de EE. UU., Ohio); verificado en la consola del proyecto (2026-12-04).",
      en: "US — AWS us-east-2 (US East, Ohio); verified in the project console (2026-12-04).",
    },
    confirm: {
      es: "mecanismo de transferencia si es fuera del EEE (Supabase ofrece DPA con cláusulas tipo)",
      en: "transfer mechanism if outside the EEA (Supabase offers a DPA with standard clauses)",
    },
    evidence: "code",
    url: "https://supabase.com/privacy",
  },
  {
    id: "vercel",
    name: "Vercel",
    purpose: {
      es: "Alojamiento del sitio web y de la API. Con tu consentimiento de analítica, también Vercel Web Analytics y Speed Insights.",
      en: "Hosting of the website and API. With your analytics consent, also Vercel Web Analytics and Speed Insights.",
    },
    data: {
      es: "Datos técnicos de la conexión (por ejemplo IP y navegador) en los registros del servidor; con consentimiento, páginas visitadas, eventos de clic y métricas de rendimiento.",
      en: "Technical connection data (for example IP and browser) in server logs; with consent, pages visited, click events and performance metrics.",
    },
    location: { es: "Red global de borde; EE. UU.", en: "Global edge network; US." },
    confirm: {
      es: "mecanismo de transferencia y si la analítica de Vercel puede considerarse exenta de consentimiento",
      en: "transfer mechanism and whether Vercel analytics can be considered exempt from consent",
    },
    consent: "analytics",
    evidence: "code",
    url: "https://vercel.com/legal/privacy-policy",
  },
  {
    id: "sentry",
    name: "Sentry",
    purpose: {
      es: "Detección de errores del sitio. En el navegador solo se inicializa con tu consentimiento de analítica; en el servidor registra errores técnicos.",
      en: "Error detection for the site. In the browser it is initialised only with your analytics consent; on the server it records technical errors.",
    },
    data: {
      es: "Mensaje y traza del error, URL, navegador y sistema. Sin grabación de sesión.",
      en: "Error message and stack trace, URL, browser and system. No session replay.",
    },
    confirm: {
      es: "región de datos de Sentry (UE o EE. UU.), mecanismo de transferencia y si el registro de errores del servidor puede considerarse necesario",
      en: "Sentry data region (EU or US), transfer mechanism and whether server-side error logging can be considered necessary",
    },
    consent: "analytics",
    evidence: "code",
    url: "https://sentry.io/privacy/",
  },
  {
    id: "resend",
    name: "Resend",
    purpose: {
      es: "Envío de correos transaccionales y recepción del correo de TS Mail (bandeja de entrada de la app).",
      en: "Sending of transactional emails and reception of TS Mail inbox email.",
    },
    data: {
      es: "Dirección de correo y contenido del mensaje; en TS Mail, remitente, asunto, cuerpo y adjuntos del correo recibido (los adjuntos se guardan cifrados en un cubo privado de Cloudflare R2).",
      en: "Email address and message content; in TS Mail, sender, subject, body and attachments of the received email (attachments are stored encrypted in a private Cloudflare R2 bucket).",
    },
    location: { es: "Estados Unidos (política vigente).", en: "United States (current policy)." },
    confirm: {
      es: "mecanismo de transferencia",
      en: "transfer mechanism",
    },
    evidence: "code",
    url: "https://resend.com/legal/privacy-policy",
  },
  {
    id: "rewardful",
    name: "Rewardful",
    purpose: {
      es: "Atribución del programa de afiliados. Solo se carga si aceptas la categoría «Afiliados».",
      en: "Affiliate programme attribution. Loaded only if you accept the “Affiliates” category.",
    },
    data: {
      es: "Identificador del afiliado que te recomendó (cookie de 60 días) y datos técnicos de la visita.",
      en: "Identifier of the referring affiliate (60-day cookie) and technical visit data.",
    },
    confirm: {
      es: "ubicación y mecanismo de transferencia",
      en: "location and transfer mechanism",
    },
    consent: "affiliates",
    evidence: "code",
    url: "https://www.rewardful.com/privacy",
  },
  {
    id: "n8n",
    name: "n8n (servidor gestionado por TerminalSync)",
    purpose: {
      es: "Automatización del chat de soporte, del correo de bienvenida y de las notificaciones que eliges recibir.",
      en: "Automation of the support chat, the welcome email and the notifications you choose to receive.",
    },
    data: {
      es: "Mensajes que escribes al chat de soporte, tu correo cuando pides que te contactemos y el contenido de las notificaciones elegidas.",
      en: "Messages you write to the support chat, your email when you ask us to contact you and the content of the notifications you choose.",
    },
    confirm: {
      es: "proveedor de alojamiento y país del servidor",
      en: "hosting provider and server country",
    },
    evidence: "policy",
  },
  {
    id: "searchapi",
    name: "SearchApi",
    purpose: {
      es: "Búsquedas públicas cuando se lo pides a la IA (negocios y reseñas de Google Maps, búsqueda web, noticias, compras, tendencias, Yelp, bibliotecas de anuncios, vídeos, redes sociales, Tripadvisor, marketplaces, empleo y Airbnb) y respuestas de IA de terceros (ChatGPT, Perplexity y Google AI Mode) cuando eliges esa fuente.",
      en: "Public searches when you ask the AI to do so (businesses and reviews on Google Maps, web search, news, shopping, trends, Yelp, ad libraries, videos, social media, Tripadvisor, marketplaces, jobs and Airbnb) and third-party AI answers (ChatGPT, Perplexity and Google AI Mode) when you choose that source.",
    },
    data: {
      es: "La consulta o enlace público de tu búsqueda y, en la fuente de respuesta de IA, el prompt que la app construye a partir de tu petición, que puede incluir contexto del negocio. Antes de enviar nada, TerminalSync oculta automáticamente tarjetas bancarias válidas, números IBAN, claves privadas, tokens y credenciales en URLs. No recibe tu nombre, tu correo ni tus documentos.",
      en: "The query or public link of your search and, in the AI-answer source, the prompt the app builds from your request, which can include business context. Before anything is sent, TerminalSync automatically hides valid bank cards, IBAN numbers, private keys, tokens and credentials in URLs. It does not receive your name, email or documents.",
    },
    location: { es: "Estados Unidos (política vigente).", en: "United States (current policy)." },
    confirm: { es: "mecanismo de transferencia; para las fuentes de respuesta de IA (ChatGPT, Perplexity, Google AI Mode) rige además la política de cada motor de IA", en: "transfer mechanism; for the AI-answer sources (ChatGPT, Perplexity, Google AI Mode) each AI engine's own policy also applies" },
    onRequest: true,
    evidence: "policy",
  },
  {
    id: "google",
    name: "Google",
    purpose: {
      es: "Fuentes tipográficas del sitio (Google Fonts), inicio de sesión con Google si lo eliges y selector de archivos de Drive desde la app.",
      en: "Site typefaces (Google Fonts), sign-in with Google if you choose it and the Drive file picker from the app.",
    },
    data: {
      es: "Dirección IP y datos técnicos de la petición al cargar las fuentes; datos de tu cuenta de Google si inicias sesión con ella.",
      en: "IP address and technical request data when loading the fonts; your Google account data if you sign in with it.",
    },
    location: { es: "Estados Unidos y red global.", en: "United States and global network." },
    confirm: {
      es: "mecanismo de transferencia; las fuentes se cargan antes del consentimiento, hay que decidir si se autoalojan (tarea W2 del handoff)",
      en: "transfer mechanism; fonts load before consent, so decide whether to self-host them (handoff task W2)",
    },
    evidence: "code",
    url: "https://policies.google.com/privacy",
  },
  {
    id: "unpkg",
    name: "unpkg (CDN de librerías)",
    purpose: {
      es: "Entrega la librería de iconos de la página de inicio.",
      en: "Delivers the icon library on the home page.",
    },
    data: {
      es: "Dirección IP y datos técnicos de la petición.",
      en: "IP address and technical request data.",
    },
    confirm: {
      es: "se carga antes del consentimiento; recomendable autoalojar la librería (tarea W2 del handoff) y retirar esta fila",
      en: "loads before consent; the library should be self-hosted (handoff task W2) and this row removed",
    },
    evidence: "code",
  },
  {
    id: "image-providers",
    name: "Google (imágenes), WaveSpeed, Ideogram y fal.ai",
    purpose: {
      es: "Generación de imágenes y de video desde la app de escritorio.",
      en: "Image and video generation from the desktop app.",
    },
    data: {
      es: "El texto de la petición de imagen o video y las imágenes de referencia que adjuntes.",
      en: "The image or video request text and any reference images you attach.",
    },
    confirm: {
      es: "esta fila procede de la documentación de la app de escritorio y no se puede verificar desde el código de la web; confirmar proveedores reales, ubicación, mecanismo de transferencia y consentimiento previo",
      en: "this row comes from the desktop app documentation and cannot be verified from the web code; confirm actual providers, location, transfer mechanism and prior consent",
    },
    onRequest: true,
    evidence: "app-docs",
  },
  {
    id: "mercadopago",
    name: "Mercado Pago",
    purpose: {
      es: "Cobro de suscripciones y créditos en Latinoamérica.",
      en: "Payment of subscriptions and credits in Latin America.",
    },
    data: {
      es: "Datos del pagador que Mercado Pago procesa en su checkout (correo, identificación fiscal y estado de la suscripción). Los datos de la tarjeta los recoge Mercado Pago directamente; TerminalSync no los ve.",
      en: "Payer details Mercado Pago processes in its checkout (email, tax ID and subscription status). Card data is collected directly by Mercado Pago; TerminalSync does not see it.",
    },
    confirm: {
      es: "ubicación y mecanismo de transferencia; confirmar si se activa para clientes de la UE o solo para Latinoamérica",
      en: "location and transfer mechanism; confirm whether it is enabled for EU customers or only Latin America",
    },
    evidence: "app-docs",
    url: "https://www.mercadopago.com/legal/privacy",
  },
  {
    id: "gohighlevel",
    name: "GoHighLevel (LeadConnector)",
    purpose: {
      es: "Gestión de tickets y escalado del soporte cuando pides que te contactemos.",
      en: "Ticket management and support escalation when you ask us to contact you.",
    },
    data: {
      es: "Nombre, correo y el texto del problema que describes en el formulario de soporte o en el chat de soporte.",
      en: "Name, email and the problem text you describe in the support form or support chat.",
    },
    confirm: {
      es: "ubicación y mecanismo de transferencia; verificado en los flujos de automatización de soporte",
      en: "location and transfer mechanism; verified in the support automation workflows",
    },
    evidence: "app-docs",
    url: "https://www.gohighlevel.com/privacy-policy",
  },
  {
    id: "whatsapp",
    name: "WhatsApp (Meta) y relay de mensajes",
    purpose: {
      es: "Enviar y recibir mensajes de WhatsApp cuando activas la cobranza o las respuestas por WhatsApp.",
      en: "Sending and receiving WhatsApp messages when you enable collections or WhatsApp replies.",
    },
    data: {
      es: "Número de teléfono, los mensajes de cobranza que envías y las respuestas que recibes. El envío pasa por la API de WhatsApp Business de Meta y, cuando aplica, por un relay de mensajes propio gestionado por TerminalSync.",
      en: "Phone number, the collection messages you send and the replies you receive. Delivery goes through Meta's WhatsApp Business API and, where applicable, a TerminalSync-managed message relay.",
    },
    confirm: {
      es: "ubicación y mecanismo de transferencia de Meta; confirmar el proveedor de relay vigente",
      en: "Meta location and transfer mechanism; confirm the current relay provider",
    },
    onRequest: true,
    evidence: "app-docs",
    url: "https://www.facebook.com/privacy/policy",
  },
  {
    id: "treg",
    name: "Treg",
    purpose: {
      es: "Búsqueda de datos públicos de contacto B2B (personas, empresas y correos laborales) cuando usas la función de búsqueda de leads.",
      en: "Search of public B2B contact data (people, companies and work emails) when you use the lead search feature.",
    },
    data: {
      es: "Los filtros de tu búsqueda (cargo, empresa, país). Los resultados (datos públicos de contacto) proceden de las bases del proveedor.",
      en: "Your search filters (role, company, country). The results (public contact data) come from the provider's databases.",
    },
    confirm: {
      es: "ubicación y mecanismo de transferencia; base legal del proveedor para comercializar datos de contacto",
      en: "location and transfer mechanism; provider's legal basis for marketing contact data",
    },
    onRequest: true,
    evidence: "app-docs",
    url: "https://treg.to",
  },
];
