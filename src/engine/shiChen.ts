/**
 * Two-hour Shi Chen windows for a local date (DOMAIN §8), with edges converted from
 * True Solar Time back to clock instants. Pure.
 */
import { BRANCHES, type Branch } from "./glossary";
import { trueSolarTime, wallToInstant, type WallTime } from "./solarTime";

export interface CivilDate { year: number; month: number; day: number }

export interface ShiChenWindow {
  branch: Branch;
  /** "early" / "late" for the split Zi segments in `midnight` mode. */
  part?: "early" | "late";
  startEpochMs: number;
  endEpochMs: number;
  /** Instant used to cast the hour's chart (segment midpoint). */
  midEpochMs: number;
}

export interface WindowOptions {
  zone: string;
  /** null or TST disabled → TST equals the local clock. */
  longitude: number | null;
  useTrueSolarTime: boolean;
  dayStart: "zi_2300" | "midnight";
}

/** Clock instant at which True Solar Time reads `tst` (two fixed-point iterations; offset varies slowly). */
export function instantForTst(tst: WallTime, opts: Pick<WindowOptions, "zone" | "longitude" | "useTrueSolarTime">): number {
  const naive = wallToInstant(tst, opts.zone).epochMs;
  if (!opts.useTrueSolarTime || opts.longitude === null) return naive;
  let t = naive;
  for (let i = 0; i < 2; i++) t = naive - Math.round(trueSolarTime(t, opts.zone, opts.longitude).offsetMinutes * 60_000);
  return t;
}

const wall = (d: CivilDate, hour: number): WallTime => {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day, hour));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate(), hour: t.getUTCHours(), minute: 0, second: 0 };
};

export function shiChenWindows(date: CivilDate, opts: WindowOptions): ShiChenWindow[] {
  const at = (hour: number) => instantForTst(wall(date, hour), opts);
  const seg = (branch: Branch, fromHour: number, toHour: number, part?: "early" | "late"): ShiChenWindow => {
    const start = at(fromHour);
    const end = at(toHour);
    return { branch, ...(part ? { part } : {}), startEpochMs: start, endEpochMs: end, midEpochMs: Math.round((start + end) / 2) };
  };

  if (opts.dayStart === "midnight") {
    const out: ShiChenWindow[] = [seg("zi", 0, 1, "early")];
    for (let k = 1; k < 12; k++) out.push(seg(BRANCHES[k]!, 2 * k - 1, 2 * k + 1));
    out.push(seg("zi", 23, 24, "late"));
    return out;
  }
  // zi_2300: Zi runs 23:00 (previous evening, TST) → 01:00.
  return BRANCHES.map((b, k) => seg(b, 2 * k - 1, 2 * k + 1));
}
