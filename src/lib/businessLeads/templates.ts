import type { BusinessLead } from "./types";

const ENGLISH_COUNTRIES = new Set(["us", "usa", "united states", "ca", "canada", "gb", "uk", "united kingdom", "au", "australia", "nz", "ie"]);

export type MessageLang = "es" | "en";

export function messageLang(lead: Pick<BusinessLead, "country">): MessageLang {
  return ENGLISH_COUNTRIES.has((lead.country ?? "").trim().toLowerCase()) ? "en" : "es";
}

/** Starting message for a company whose note has no draft of its own. */
export function genericMessage(name: string, lang: MessageLang): string {
  return lang === "en"
    ? `Hi ${name}, I saw your post about the software you use to run your business. We make a Mac app that keeps the work of a small business (clients, messages, documents, accounting) in one place, with AI that prepares things and waits for your OK. You can try it free for 7 days, no card. Want me to show you how it would look for your business?`
    : `Hola ${name}, vi tu publicación sobre las herramientas que usas en tu negocio. En TerminalSync hicimos una app para Mac que reúne clientes, mensajes, documentos y contabilidad en un solo lugar, con IA que prepara el trabajo y espera tu visto bueno. La puedes probar 7 días gratis, sin tarjeta. ¿Te muestro cómo se vería en tu negocio?`;
}
