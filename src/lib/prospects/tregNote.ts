export interface TregNote {
  /** What the person wrote and why it matters, without the drafts. */
  signal: string;
  es: string | null;
  en: string | null;
}

/** Splits the note the daily search leaves on a company:
 *  `[treg 2026-12-16] "quote" — Contexto: … ES: ¡Hola…! EN: Hi…` */
export function parseTregNote(notes: string | null): TregNote {
  const text = (notes ?? "").replace(/^\[[^\]]*\]\s*/, "").trim();
  const es = text.search(/(?:^|\s)ES:\s/);
  const en = text.search(/(?:^|\s)EN:\s/);
  const cut = (from: number, other: number) =>
    from < 0 ? null : text.slice(from, other > from ? other : undefined).trim().slice(3).trim() || null;
  const first = Math.min(...[es, en].filter((i) => i >= 0), text.length);
  return { signal: text.slice(0, first).trim(), es: cut(es, en), en: cut(en, es) };
}
