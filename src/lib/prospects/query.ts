import { OP_STATUSES } from "@/lib/outreach/types";
import { BUSINESS_LEAD_STATUSES } from "@/lib/businessLeads/types";

export const PROSPECT_TABS = ["creadores", "empresas"] as const;
export type ProspectTab = (typeof PROSPECT_TABS)[number];

export const PAGE_SIZE = 50;

export const PROSPECT_SOURCES = {
  creadores: { table: "agency_influencers", statusColumn: "op_status", statuses: OP_STATUSES as readonly string[] },
  empresas: { table: "business_leads", statusColumn: "status", statuses: BUSINESS_LEAD_STATUSES as readonly string[] },
} as const;

export function toProspectTab(value: string | null): ProspectTab {
  return value === "empresas" ? "empresas" : "creadores";
}

/** Bogotá has no daylight saving, so its day is always UTC-5. */
const BOGOTA_OFFSET_MS = 5 * 3600_000;

export function bogotaDay(iso: string | number): string {
  return new Date(new Date(iso).getTime() - BOGOTA_OFFSET_MS).toISOString().slice(0, 10);
}

/** UTC range that covers one Bogotá calendar day, or null for a bad date. */
export function bogotaDayRange(day: string): { from: string; to: string } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const from = new Date(`${day}T05:00:00.000Z`);
  if (Number.isNaN(from.getTime()) || from.toISOString().slice(0, 10) !== day) return null;
  return { from: from.toISOString(), to: new Date(from.getTime() + 86400_000).toISOString() };
}

export interface DayRun {
  day: string;
  count: number;
  keywords: { keyword: string; count: number }[];
}

/** Groups discovered rows by Bogotá day, newest first, with the searches that
 *  brought them. */
export function groupByDay(rows: { discovered_at: string | null; source_keyword: string | null }[]): DayRun[] {
  const days = new Map<string, Map<string, number>>();
  const totals = new Map<string, number>();
  for (const row of rows) {
    if (!row.discovered_at) continue;
    const day = bogotaDay(row.discovered_at);
    totals.set(day, (totals.get(day) ?? 0) + 1);
    const keywords = days.get(day) ?? new Map<string, number>();
    if (row.source_keyword) keywords.set(row.source_keyword, (keywords.get(row.source_keyword) ?? 0) + 1);
    days.set(day, keywords);
  }
  return [...totals]
    .map(([day, count]) => ({
      day,
      count,
      keywords: [...(days.get(day) ?? [])].map(([keyword, n]) => ({ keyword, count: n })).sort((a, b) => b.count - a.count),
    }))
    .sort((a, b) => b.day.localeCompare(a.day));
}
