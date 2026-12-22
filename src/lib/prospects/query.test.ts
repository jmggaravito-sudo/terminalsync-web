import { describe, expect, it } from "vitest";
import { bogotaDay, bogotaDayRange, groupByDay, onlyTreg, TREG_SINCE } from "./query";

describe("prospect days", () => {
  it("counts a late-night UTC row on the Bogotá day it happened", () => {
    expect(bogotaDay("2026-12-22T03:00:00Z")).toBe("2026-12-21");
    expect(bogotaDayRange("2026-12-21")).toEqual({ from: "2026-12-21T05:00:00.000Z", to: "2026-12-22T05:00:00.000Z" });
  });

  it("rejects dates that do not exist", () => {
    expect(bogotaDayRange("2026-02-31")).toBeNull();
    expect(bogotaDayRange("hoy")).toBeNull();
  });

  it("groups rows by day with the searches that found them", () => {
    const rows = [
      { discovered_at: "2026-12-21T15:00:00Z", source_keyword: "salones" },
      { discovered_at: "2026-12-21T15:01:00Z", source_keyword: "salones" },
      { discovered_at: "2026-12-21T15:02:00Z", source_keyword: null },
      { discovered_at: "2026-12-20T15:00:00Z", source_keyword: "crm" },
      { discovered_at: null, source_keyword: "x" },
    ];
    expect(groupByDay(rows)).toEqual([
      { day: "2026-12-21", count: 3, keywords: [{ keyword: "salones", count: 2 }] },
      { day: "2026-12-20", count: 1, keywords: [{ keyword: "crm", count: 1 }] },
    ]);
  });
});

describe("onlyTreg", () => {
  const calls: string[][] = [];
  const query = {
    gte: (...args: string[]) => (calls.push(["gte", ...args]), query),
    or: (...args: string[]) => (calls.push(["or", ...args]), query),
  };

  it("leaves out everything from before Treg", () => {
    calls.length = 0;
    onlyTreg(query, "creadores");
    expect(calls).toEqual([["gte", "discovered_at", TREG_SINCE]]);
  });

  it("also leaves out companies that came from Google Maps", () => {
    calls.length = 0;
    onlyTreg(query, "empresas");
    expect(calls[1][1]).toContain('notes.ilike."[treg%"');
  });
});
