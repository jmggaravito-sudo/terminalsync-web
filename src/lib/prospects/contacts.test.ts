import { describe, expect, it } from "vitest";
import { daysWithoutReply, isChannel, suggestChannel } from "./contacts";

describe("prospect contacts", () => {
  it("suggests the channel where the post was found", () => {
    expect(suggestChannel("https://www.facebook.com/groups/1/posts/2")).toBe("facebook_dm");
    expect(suggestChannel(null, "Reddit")).toBe("reddit_dm");
    expect(suggestChannel("https://youtube.com/channel/x", "YouTube")).toBe("youtube_comentario");
  });

  it("only accepts known channels", () => {
    expect(isChannel("whatsapp")).toBe(true);
    expect(isChannel("toString")).toBe(false);
  });

  it("counts the days we have been waiting for a reply", () => {
    const now = Date.parse("2026-12-25T12:00:00Z");
    expect(daysWithoutReply([{ direction: "enviado", happened_at: "2026-12-22T10:00:00Z" }], now)).toBe(3);
    expect(daysWithoutReply([{ direction: "respuesta", happened_at: "2026-12-22T10:00:00Z" }], now)).toBeNull();
    expect(daysWithoutReply([], now)).toBeNull();
  });
});
