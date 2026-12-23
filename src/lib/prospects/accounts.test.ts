import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { channelNetwork, NETWORKS, profileUrl, readAccounts } from "./accounts";

describe("sender accounts", () => {
  it("accept only a profile on the right site", () => {
    expect(profileUrl("facebook", "facebook.com/juan")).toBe("https://facebook.com/juan");
    expect(profileUrl("facebook", "http://www.facebook.com/profile.php?id=1")).toBe("https://www.facebook.com/profile.php?id=1");
    expect(profileUrl("facebook", "https://facebook.com.evil.co/juan")).toBeNull();
    expect(profileUrl("facebook", "https://user:pass@facebook.com/juan")).toBeNull();
    expect(profileUrl("x", "https://netflix.com/juan")).toBeNull();
    expect(profileUrl("linkedin", "https://linkedin.com/")).toBeNull();
    expect(profileUrl("x", "javascript:alert(1)")).toBeNull();
  });

  it("save full rows and remove empty ones", () => {
    expect(
      readAccounts([
        { sender: "personal", network: "x", url: "x.com/juan" },
        { sender: "empresa", network: "x", url: " " },
      ]),
    ).toEqual({ save: [{ sender: "personal", network: "x", url: "https://x.com/juan" }], remove: [{ sender: "empresa", network: "x" }] });
    expect(readAccounts([{ sender: "personal", network: "x", url: "hola" }])).toHaveProperty("error");
    expect(readAccounts([null])).toHaveProperty("error");
  });

  it("know only the networks the database allows, and fit in one save", () => {
    const sql = readFileSync("supabase/migrations/20261223170000_prospect_threads.sql", "utf8");
    const allowed = sql.match(/network in \(([^)]+)\)/)![1].replace(/['\s]/g, "").split(",");
    expect(allowed).toEqual(Object.keys(NETWORKS));
    const all = ["personal", "empresa"].flatMap((sender) => allowed.map((network) => ({ sender, network, url: "" })));
    expect(readAccounts(all)).toHaveProperty("remove.length", all.length);
  });

  it("match each channel with its network", () => {
    expect(channelNetwork("facebook_comentario")).toBe("facebook");
    expect(channelNetwork("threads_comentario")).toBe("threads");
    expect(channelNetwork("x")).toBe("x");
    expect(channelNetwork("email")).toBeNull();
  });
});
