/**
 * Smart Date Finder (DOMAIN §9) and per-hour scrubber colours (DOMAIN §8). Pure; the UI runs
 * findDates in a Web Worker (src/workers/dateFinder.worker.ts). VERIFY: V2.6 (weights).
 */
import { optimalDirection, type DirectionAdvice } from "./direction";
import { BRANCH_INFO, STEM_INFO, TWELVE_GOD_INFO, type Branch, type Element, type Officer, type PalaceNumber, type QimenDoor } from "./glossary";
import { INTENT_INFO, type Intent } from "./intents";
import { clashes } from "./lookupTables";
import { analyseIntent, castQimen, type QimenIntentAnalysis } from "./qimenEngine";
import type { SchoolConfig } from "./schoolConfig";
import { shiChenWindows, type CivilDate, type ShiChenWindow } from "./shiChen";
import { instantToWall } from "./solarTime";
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
  /** Door in the matter palace. */
  matterDoor: QimenDoor | null;
  direction: DirectionAdvice | null;
  /** Scrubber colour: count of (huang dao, no clash, Qimen green). */
  colour: "green" | "amber" | "red";
  /** The middle of the window falls from 07:00 to 21:00 local time. Not a judgement: it only decides which times are practical to offer. */
  daytime: boolean;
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
      window, hourPillar, dayPillar, daytime: isDaytime(window, place.zone), huangDao, clashesNatalDay, qimen, matterDoor: chart.plate.palaces[qimen.matterPalace].door,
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
  hourPillar: Pillar;
  /** The hour branch is one of the natal Gui Ren. */
  guiRen: boolean;
  matterPalace: PalaceNumber;
  matterDoor: QimenDoor | null;
  /** Why the Qimen signal is red (empty when green). */
  qimenReasons: QimenIntentAnalysis["reasons"];
}

export type DayRule = "officer_match" | "favourable_or_gui_ren" | "huang_dao" | "hei_dao" | "sui_po";
export type DaySupport = "favourable_stem" | "favourable_branch" | "gui_ren";
export const DAY_RULE_POINTS: Record<DayRule, number> = {
  officer_match: SCORES.officerMatch,
  favourable_or_gui_ren: SCORES.favourableOrGuiRen,
  huang_dao: SCORES.huangDaoDay,
  hei_dao: SCORES.heiDaoDay,
  sui_po: SCORES.suiPo,
};

export interface ScoredDay {
  date: CivilDate;
  dayPillar: Pillar;
  officer: Officer;
  dayScore: number;
  total: number;
  /** Rules that applied; `dayScore` is the sum of their DAY_RULE_POINTS. */
  reasons: DayRule[];
  /** Which facts met the favourable_or_gui_ren rule. */
  support: DaySupport[];
  windows: ScoredWindow[];
}

export type Exclusion = "clash_natal" | "po_day" | "si_jue" | "si_li";

export interface FindDatesInput {
  start: CivilDate;
  days: 30 | 60 | 90;
  intent: Intent;
  natal: NatalFacts;
  place: PlaceOptions;
  /** Offer only times whose middle falls from 07:00 to 21:00 local time. Days are then ranked on those times. */
  daytimeOnly?: boolean;
  /** Windows ending at or before this instant are dropped (pass "now" so today's past hours are never offered). */
  notBeforeEpochMs?: number;
  /** Optional progress callback (worker posts it to the UI). */
  onProgress?: (done: number, total: number) => void;
}

export interface FindDatesResult {
  top: ScoredDay[];
  /** Qualifying days ranked below `top`. */
  others: ScoredDay[];
  excluded: { date: CivilDate; dayPillar: Pillar; officer: Officer; reasons: Exclusion[] }[];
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

export function dayScore(a: DayAlmanac, intent: Intent, natal: NatalFacts): { score: number; reasons: DayRule[]; support: DaySupport[] } {
  const { stem, branch } = a.dayPillar;
  const support: DaySupport[] = [];
  if (natal.favourable.includes(STEM_INFO[stem].element)) support.push("favourable_stem");
  if (natal.favourable.includes(BRANCH_INFO[branch].element)) support.push("favourable_branch");
  if (natal.guiRen.includes(branch)) support.push("gui_ren");

  const reasons: DayRule[] = [];
  if (INTENT_INFO[intent].favouredOfficers.includes(a.officer)) reasons.push("officer_match");
  if (support.length) reasons.push("favourable_or_gui_ren");
  reasons.push(a.huangDao ? "huang_dao" : "hei_dao");
  if (a.suiPo) reasons.push("sui_po");
  return { score: reasons.reduce((n, r) => n + DAY_RULE_POINTS[r], 0), reasons, support };
}

const isDaytime = (w: ShiChenWindow, zone: string) => {
  const { hour } = instantToWall(w.midEpochMs, zone);
  return hour >= 7 && hour < 21;
};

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
      excluded.push({ date, dayPillar: a.dayPillar, officer: a.officer, reasons: ex });
    } else {
      const ds = dayScore(a, intent, natal);
      const windows: ScoredWindow[] = evaluateHours(date, intent, natal, place, a)
        .filter((h) => !h.clashesNatalDay && (!input.daytimeOnly || h.daytime) && (input.notBeforeEpochMs === undefined || h.window.endEpochMs > input.notBeforeEpochMs))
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
          hourPillar: h.hourPillar,
          guiRen: natal.guiRen.includes(h.hourPillar.branch),
          matterPalace: h.qimen.matterPalace,
          matterDoor: h.matterDoor,
          qimenReasons: h.qimen.reasons,
        }))
        .sort(byScoreThenTime);
      if (windows.length) {
        scored.push({
          date, dayPillar: a.dayPillar, officer: a.officer, dayScore: ds.score,
          total: ds.score + windows[0]!.score, reasons: ds.reasons, support: ds.support, windows: windows.slice(0, 3),
        });
      }
    }
    input.onProgress?.(i + 1, days);
  }

  scored.sort((x, y) => y.total - x.total || Date.UTC(x.date.year, x.date.month - 1, x.date.day) - Date.UTC(y.date.year, y.date.month - 1, y.date.day));
  return { top: scored.slice(0, 10), others: scored.slice(10), excluded, scanned: days };
}
