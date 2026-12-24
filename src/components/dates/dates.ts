import type { ScoredDay } from "@/engine/dateFinder";

export type SaveDate = (d: ScoredDay, extra: { headline?: string; notes?: string | null }) => void;
export const dateKey = (d: ScoredDay["date"]) => `${d.year}-${d.month}-${d.day}`;
export const fmtDate = (d: ScoredDay["date"], long = false) =>
  new Intl.DateTimeFormat("en-GB", { weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", timeZone: "UTC" }).format(Date.UTC(d.year, d.month - 1, d.day));
