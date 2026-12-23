import { describe, expect, it } from "vitest";
import { daysWithoutReply, isChannel, isPostUrl, suggestChannel } from "./contacts";

describe("prospect contacts", () => {
  it("suggests the channel where the post was found", () => {
    expect(suggestChannel("https://www.facebook.com/groups/1/posts/2")).toBe("facebook_comentario");
    expect(suggestChannel("https://www.facebook.com/ana")).toBe("facebook_dm");
    expect(suggestChannel("https://www.facebook.com/permalink.php?story_fbid=1&id=2")).toBe("facebook_comentario");
    expect(suggestChannel("https://www.reddit.com/r/smallbusiness/comments/1/crm/")).toBe("reddit_comentario");
    expect(suggestChannel("https://www.threads.com/@ana/post/DAbc123")).toBe("threads_comentario");
    expect(isPostUrl("https://www.threads.com/@ana/post/DAbc123")).toBe(true);
    expect(isPostUrl("https://www.threads.net/@ana")).toBe(false);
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
