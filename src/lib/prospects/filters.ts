/** The searches the daily run makes, in the order the page shows them. */
export const SEARCH_FILTERS = {
  creadores: { es: "Creadores", en: "Creators", source: "YouTube" },
  empresas: { es: "Empresas", en: "Companies", source: "Facebook" },
  threads: { es: "Empresas en Threads", en: "Companies on Threads", source: "Threads" },
  insatisfechos: { es: "Insatisfechos con su IA", en: "Unhappy with their AI", source: "Facebook" },
  sondeo: { es: "Sondeo", en: "Pulse check", source: "X, LinkedIn, G2" },
  generales: { es: "Reglas para todas", en: "Rules for all searches", source: null },
} as const;

export type FilterKey = keyof typeof SEARCH_FILTERS;

export interface SearchFilter {
  key: FilterKey;
  active: boolean;
  keywords: string[];
  accepts: string;
  rejects: string;
  rules: string;
  updated_by: string | null;
  updated_at: string;
}

export type FilterEdit = Pick<SearchFilter, "active" | "keywords" | "accepts" | "rejects" | "rules">;

export const MAX_TEXT = 4000;
export const MAX_KEYWORDS = 100;
const MAX_KEYWORD = 200;

export function isFilterKey(value: unknown): value is FilterKey {
  return typeof value === "string" && Object.hasOwn(SEARCH_FILTERS, value);
}

/** One phrase per line. Drops blanks and repeats, whatever their case. */
export function parseKeywords(lines: string[]): string[] {
  const seen = new Map<string, string>();
  for (const line of lines) {
    const phrase = line.trim().replace(/\s+/g, " ");
    if (phrase && !seen.has(phrase.toLowerCase())) seen.set(phrase.toLowerCase(), phrase);
  }
  return [...seen.values()];
}

/** Checks an edit from the browser. Returns the clean edit or what is wrong. */
export function readFilterEdit(body: Record<string, unknown>): { edit: FilterEdit } | { error: string } {
  const { active, keywords, accepts, rejects, rules } = body;
  if (typeof active !== "boolean") return { error: "invalid active" };
  if (!Array.isArray(keywords) || !keywords.every((k) => typeof k === "string")) return { error: "invalid keywords" };
  const phrases = parseKeywords(keywords);
  if (phrases.length > MAX_KEYWORDS) return { error: `at most ${MAX_KEYWORDS} keywords` };
  if (phrases.some((k) => k.length > MAX_KEYWORD)) return { error: `a keyword has more than ${MAX_KEYWORD} characters` };
  if (typeof accepts !== "string" || typeof rejects !== "string" || typeof rules !== "string") return { error: "invalid text" };
  if ([accepts, rejects, rules].some((t) => t.length > MAX_TEXT)) return { error: `at most ${MAX_TEXT} characters per field` };
  return { edit: { active, keywords: phrases, accepts: accepts.trim(), rejects: rejects.trim(), rules: rules.trim() } };
}
