import type { DayRun } from "./query";

export interface TabSummary {
  waiting: number;
  days: DayRun[];
  niches: string[];
}

export interface ProspectsSummary {
  today: string;
  creadores: TabSummary;
  empresas: TabSummary;
}
