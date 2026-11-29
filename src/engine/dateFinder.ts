/**
 * Smart Date Finder (DOMAIN §9) and per-hour scrubber colours (DOMAIN §8). Pure; the UI runs
 * findDates in a Web Worker (src/workers/dateFinder.worker.ts). VERIFY: V2.6 (weights).
 */
import { optimalDirection, type DirectionAdvice } from "./direction";
import { BRANCH_INFO, STEM_INFO, TWELVE_GOD_INFO, type Branch, type Element, type Officer } from "./glossary";
import { INTENT_INFO, type Intent } from "./intents";
import { clashes } from "./lookupTables";
import { analyseIntent, castQimen, type QimenIntentAnalysis } from "./qimenEngine";
import type { SchoolConfig } from "./schoolConfig";
import { shiChenWindows, type CivilDate, type ShiChenWindow } from "./shiChen";
import { dayAlmanac, type DayAlmanac } from "./tongShuEngine";
import { hourTwelveGod, type Pillar } from "./tymeAdapter";

export const SCORES = {
  officerMatch: 30,
  favourableOrGuiRen: 25,
  huangDaoDay: 10,
  heiDaoDay: -10,
  suiPo: -15,
  windowHuangDaoAndQimen: 20,
  windowGuiRen: 10,
} as const;

/** The personal facts the finder needs (see natal.ts). */
export interface NatalFacts {
  dayBranch: Branch;
  yearBranch: Branch;
  favourable: readonly Element[];
  guiRen: readonly Branch[];
}

export interface PlaceOptions {
  zone: string;
  longitude: number | null;
  config: SchoolConfig;
  dayStart: "zi_2300" | "midnight";
}

// ── Per-hour evaluation (shared by scrubber and finder) ─────────────────────

export interface HourEvaluation {
  window: ShiChenWindow;
  hourPillar: Pillar;
  dayPillar: Pillar;
  huangDao: boolean;
  clashesNatalDay: boolean;
  qimen: QimenIntentAnalysis;
  direction: DirectionAdvice | null;
  /** Scrubber colour: count of (huang dao, no clash, Qimen green). */
  colour: "green" | "amber" | "red";
}

export function evaluateHours(date: CivilDate, intent: Intent, natal: Pick<NatalFacts, "dayBranch">, place: PlaceOptions, almanac?: DayAlmanac): HourEvaluation[] {
  const a = almanac ?? dayAlmanac(date, place.zone, place.config);
  const windows = shiChenWindows(date, {
    zone: place.zone, longitude: place.longitude, useTrueSolarTime: place.config.use_true_solar_time, dayStart: place.dayStart,
  });
  return windows.map((window) => {
    const chart = castQimen({ epochMs: window.midEpochMs, zone: place.zone, longitude: place.longitude, config: place.config });
    const hourPillar = chart.pillars.hour;
    const dayPillar = chart.pillars.day;
    const qimen = analyseIntent(chart.plate, intent, dayPillar.index);
    const huangDao = TWELVE_GOD_INFO[hourTwelveGod(dayPillar.index, hourPillar.index)].path === "huang_dao";
    const clashesNatalDay = clashes(hourPillar.branch, natal.dayBranch);
    const score = Number(huangDao) + Number(!clashesNatalDay) + Number(qimen.signal === "green");
    return {
      window, hourPillar, dayPillar, huangDao, clashesNatalDay, qimen,
      direction: optimalDirection(chart.plate, qimen, a.excludedPalaces),
      colour: score === 3 ? "green" : score === 2 ? "amber" : "red",
    };
  });
}

// ── Date finder ─────────────────────────────────────────────────────────────

export interface ScoredWindow {
  branch: Branch;
  part?: "early" | "late";
  startEpochMs: number;
  endEpochMs: number;
  score: number;
  direction: DirectionAdvice | null;
  qimenSignal: "green" | "red";
  huangDao: boolean;
}

export interface ScoredDay {
  date: CivilDate;
  dayPillar: Pillar;
  officer: Officer;
  dayScore: number;
  total: number;
  reasons: string[];
  windows: ScoredWindow[];
}

export type Exclusion = "clash_natal" | "po_day" | "si_jue" | "si_li";

export interface FindDatesInput {
  start: CivilDate;
  days: 30 | 60 | 90;
  intent: Intent;
  natal: NatalFacts;
  place: PlaceOptions;
  /** Windows ending at or before this instant are dropped (pass "now" so today's past hours are never offered). */
  notBeforeEpochMs?: number;
  /** Optional progress callback (worker posts it to the UI). */
  onProgress?: (done: number, total: number) => void;
}

export interface FindDatesResult {
  top: ScoredDay[];
  excluded: { date: CivilDate; reasons: Exclusion[] }[];
  scanned: number;
}

const addDays = (d: CivilDate, n: number): CivilDate => {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + n));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
};

export function dayExclusions(a: DayAlmanac, intent: Intent, natal: NatalFacts): Exclusion[] {
  const release = INTENT_INFO[intent].releaseClass;
  const out: Exclusion[] = [];
  if (!release && (clashes(a.dayPillar.branch, natal.dayBranch) || clashes(a.dayPillar.branch, natal.yearBranch))) out.push("clash_natal");
  if (!release && a.officer === "po") out.push("po_day");
  if (a.siJue) out.push("si_jue");
  if (a.siLi) out.push("si_li");
  return out;
}

export function dayScore(a: DayAlmanac, intent: Intent, natal: NatalFacts): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  if (INTENT_INFO[intent].favouredOfficers.includes(a.officer)) { score += SCORES.officerMatch; reasons.push("officer_match"); }
  const stemEl = STEM_INFO[a.dayPillar.stem].element;
  const branchEl = BRANCH_INFO[a.dayPillar.branch].element;
  if (natal.favourable.includes(stemEl) || natal.favourable.includes(branchEl) || natal.guiRen.includes(a.dayPillar.branch)) {
    score += SCORES.favourableOrGuiRen;
    reasons.push("favourable_or_gui_ren");
  }
  score += a.huangDao ? SCORES.huangDaoDay : SCORES.heiDaoDay;
  reasons.push(a.huangDao ? "huang_dao" : "hei_dao");
  if (a.suiPo) { score += SCORES.suiPo; reasons.push("sui_po"); }
  return { score, reasons };
}

const byScoreThenTime = (x: { score: number; startEpochMs: number }, y: { score: number; startEpochMs: number }) =>
  y.score - x.score || x.startEpochMs - y.startEpochMs;

export function findDates(input: FindDatesInput): FindDatesResult {
  const { start, days, intent, natal, place } = input;
  const scored: ScoredDay[] = [];
  const excluded: FindDatesResult["excluded"] = [];

  for (let i = 0; i < days; i++) {
    const date = addDays(start, i);
    const a = dayAlmanac(date, place.zone, place.config);
    const ex = dayExclusions(a, intent, natal);
    if (ex.length) {
      excluded.push({ date, reasons: ex });
    } else {
      const ds = dayScore(a, intent, natal);
      const windows: ScoredWindow[] = evaluateHours(date, intent, natal, place, a)
        .filter((h) => !h.clashesNatalDay && (input.notBeforeEpochMs === undefined || h.window.endEpochMs > input.notBeforeEpochMs))
        .map((h) => ({
          branch: h.window.branch,
          ...(h.window.part ? { part: h.window.part } : {}),
          startEpochMs: h.window.startEpochMs,
          endEpochMs: h.window.endEpochMs,
          score:
            (h.huangDao && h.qimen.signal === "green" ? SCORES.windowHuangDaoAndQimen : 0) +
            (natal.guiRen.includes(h.hourPillar.branch) ? SCORES.windowGuiRen : 0),
          direction: h.direction,
          qimenSignal: h.qimen.signal,
          huangDao: h.huangDao,
        }))
        .sort(byScoreThenTime);
      if (windows.length) {
        scored.push({
          date, dayPillar: a.dayPillar, officer: a.officer, dayScore: ds.score,
          total: ds.score + windows[0]!.score, reasons: ds.reasons, windows: windows.slice(0, 3),
        });
      }
    }
    input.onProgress?.(i + 1, days);
  }

  scored.sort((x, y) => y.total - x.total || Date.UTC(x.date.year, x.date.month - 1, x.date.day) - Date.UTC(y.date.year, y.date.month - 1, y.date.day));
  return { top: scored.slice(0, 10), excluded, scanned: days };
}
