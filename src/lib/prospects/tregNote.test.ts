import { describe, expect, it } from "vitest";
import { parseTregNote } from "./tregNote";

describe("parseTregNote", () => {
  it("separates the signal from the Spanish and English drafts", () => {
    expect(parseTregNote('[treg 2026-12-16] "Which app?" — Canal: Facebook ES: ¡Hola Ana! ¿Te muestro? EN: Hi Ana! Want a look?')).toEqual({
      signal: '"Which app?" — Canal: Facebook',
      es: "¡Hola Ana! ¿Te muestro?",
      en: "Hi Ana! Want a look?",
    });
  });

  it("keeps the whole note as the signal when there are no drafts", () => {
    expect(parseTregNote('[treg 2026-12-20] "I NEED HELP" — canal: responder post/DM')).toEqual({
      signal: '"I NEED HELP" — canal: responder post/DM',
      es: null,
      en: null,
    });
    expect(parseTregNote(null)).toEqual({ signal: "", es: null, en: null });
  });
});
