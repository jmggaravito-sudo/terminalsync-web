import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isFilterKey, parseKeywords, readFilterEdit, SEARCH_FILTERS } from "./filters";

const edit = { active: true, keywords: ["busco CRM"], accepts: " a ", rejects: "", rules: "" };

describe("search filters", () => {
  it("cleans the phrases", () => {
    expect(parseKeywords(["  busco   CRM ", "", "Busco crm", "need software"])).toEqual(["busco CRM", "need software"]);
  });

  it("accepts a valid edit and trims it", () => {
    expect(readFilterEdit(edit)).toEqual({ edit: { ...edit, accepts: "a" } });
  });

  it("rejects bad edits", () => {
    expect(readFilterEdit({ ...edit, active: "yes" })).toHaveProperty("error");
    expect(readFilterEdit({ ...edit, keywords: [1] })).toHaveProperty("error");
    expect(readFilterEdit({ ...edit, keywords: ["x".repeat(201)] })).toHaveProperty("error");
    expect(readFilterEdit({ ...edit, rules: "x".repeat(4001) })).toHaveProperty("error");
  });

  it("knows only the filters the database allows", () => {
    expect(isFilterKey("toString")).toBe(false);
    const sql = readFileSync("supabase/migrations/20261222170000_prospect_search_filters.sql", "utf8");
    const allowed = sql.match(/key in \(([^)]+)\)/)![1].replace(/['\s]/g, "").split(",");
    expect(allowed).toEqual(Object.keys(SEARCH_FILTERS));
  });
});
