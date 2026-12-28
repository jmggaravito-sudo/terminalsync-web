import type { Sender } from "./accounts";

export const CHANNELS = {
  facebook_dm: { es: "Facebook, mensaje", en: "Facebook message" },
  facebook_comentario: { es: "Facebook, comentario", en: "Facebook comment" },
  reddit_dm: { es: "Reddit, mensaje", en: "Reddit message" },
  reddit_comentario: { es: "Reddit, comentario", en: "Reddit comment" },
  youtube_comentario: { es: "YouTube, comentario", en: "YouTube comment" },
  instagram: { es: "Instagram", en: "Instagram" },
  threads_comentario: { es: "Threads, comentario", en: "Threads comment" },
  linkedin: { es: "LinkedIn", en: "LinkedIn" },
  x: { es: "X", en: "X" },
  tiktok: { es: "TikTok", en: "TikTok" },
  whatsapp: { es: "WhatsApp", en: "WhatsApp" },
  email: { es: "Correo", en: "Email" },
} as const;

export type Channel = keyof typeof CHANNELS;
export type Direction = "enviado" | "respuesta";

export interface ProspectContact {
  id: string;
  prospect_id: string;
  direction: Direction;
  channel: Channel;
  /** Which of JM's accounts wrote it. Null for replies and older messages. */
  sender: Sender | null;
  message: string;
  recorded_by: string | null;
  happened_at: string;
}

export function isChannel(value: unknown): value is Channel {
  return typeof value === "string" && Object.hasOwn(CHANNELS, value);
}

/** Comments under a post, which anyone can read. */
export const isPublicChannel = (channel: Channel) => channel.endsWith("_comentario");

/** Whether a link opens one public post, not a profile or a page. */
export function isPostUrl(url: string | null): boolean {
  if (!url) return false;
  if (/(facebook|fb)\.com\//i.test(url)) return /\/(posts|permalink|videos|reel|share|photos?)\/|\/groups\/[^/]+\/\d|(story|permalink|photo)\.php|story_fbid=|multi_permalinks=/i.test(url);
  if (/reddit\.com\//i.test(url)) return /\/comments\//i.test(url);
  if (/threads\.(com|net)\//i.test(url)) return /\/(post|t)\/[^/?#]/i.test(url);
  return false;
}

/** Best first guess of where to write, from the link the search found. Someone
 *  who asked in public gets the answer there. */
export function suggestChannel(url: string | null, platform?: string | null): Channel {
  const where = `${url ?? ""} ${platform ?? ""}`.toLowerCase();
  if (where.includes("facebook")) return isPostUrl(url) ? "facebook_comentario" : "facebook_dm";
  if (where.includes("reddit")) return isPostUrl(url) ? "reddit_comentario" : "reddit_dm";
  if (/threads\.(com|net)|(^|\s)threads$/.test(where)) return "threads_comentario";
  if (where.includes("instagram")) return "instagram";
  if (where.includes("tiktok")) return "tiktok";
  if (where.includes("linkedin")) return "linkedin";
  if (where.includes("youtu")) return "youtube_comentario";
  return "email";
}

/** Whole days since our last message, or null when nothing was sent or they
 *  already wrote back. `contacts` comes newest first. */
export function daysWithoutReply(contacts: Pick<ProspectContact, "direction" | "happened_at">[], now: number): number | null {
  const last = contacts[0];
  if (!last || last.direction === "respuesta") return null;
  return Math.max(0, Math.floor((now - new Date(last.happened_at).getTime()) / 86400_000));
}
