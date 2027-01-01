/** Birth data → natal chart, analysis and luck cycles (DOMAIN §1–3). Pure. */
import { analyseNatal, type NatalAnalysis, type NatalPillars } from "./baziEngine";
import type { Branch } from "./glossary";
import { guiRenOf } from "./lookupTables";
import type { SchoolConfig } from "./schoolConfig";
import { wallToInstant } from "./solarTime";
import { computePillars, luckCycles, type LuckCycles } from "./tymeAdapter";

export interface BirthData {
  /** "YYYY-MM-DD" local wall date. */
  date: string;
  /** "HH:mm" local wall time, or null when unknown (D10). */
  time: string | null;
  zone: string;
  /** null when the location is unknown (TST off). */
  longitude: number | null;
  luckDirectionBasis: "M" | "F";
}

export interface Natal {
  birthEpochMs: number;
  timeKnown: boolean;
  shiftedFromGap: boolean;
  tstApplied: boolean;
  tstOffsetMinutes: number;
  pillars: NatalPillars;
  analysis: NatalAnalysis;
  luck: LuckCycles;
  /** The male or female calculation chosen for the chart: luck direction (§2.3), and partner and children in 六亲 (§3.11). */
  luckDirectionBasis: "M" | "F";
  /** Tian Yi Gui Ren branches from the Day Master. */
  guiRen: [Branch, Branch];
}

export function parseBirth(date: string, time: string | null) {
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!dm) throw new Error(`Bad birth date "${date}"`);
  const tm = time === null ? null : /^(\d{2}):(\d{2})$/.exec(time);
  if (time !== null && !tm) throw new Error(`Bad birth time "${time}"`);
  return {
    year: +dm[1]!, month: +dm[2]!, day: +dm[3]!,
    hour: tm ? +tm[1]! : 12, minute: tm ? +tm[2]! : 0, second: 0,
  };
}

export function computeNatal(birth: BirthData, config: SchoolConfig): Natal {
  const wall = parseBirth(birth.date, birth.time);
  const inst = wallToInstant(wall, birth.zone); // unknown time → 12:00 local (D10)
  const timeKnown = birth.time !== null;
  const p = computePillars({ epochMs: inst.epochMs, zone: birth.zone, longitude: birth.longitude, timeKnown, config });
  const pillars: NatalPillars = { year: p.year, month: p.month, day: p.day, hour: p.hour };
  return {
    birthEpochMs: inst.epochMs,
    timeKnown,
    shiftedFromGap: inst.shiftedFromGap,
    tstApplied: p.tstApplied,
    tstOffsetMinutes: p.tstOffsetMinutes,
    pillars,
    analysis: analyseNatal(pillars, config),
    luck: luckCycles(inst.epochMs, birth.luckDirectionBasis),
    luckDirectionBasis: birth.luckDirectionBasis,
    guiRen: guiRenOf(p.day.stem),
  };
}
