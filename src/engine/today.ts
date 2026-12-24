/**
 * Assembles the Today hub (UI_UX §3, DOMAIN §5): almanac, hour evaluations, the three signals,
 * the banner resolution and the transit relation. Pure; the caller passes the instant.
 */
import { baziYearAt, yearPillarOf } from "./annualForecast";
import { annualStars, type YearCycleStar } from "./annualStars";
import { transitRelation, type TransitRelation } from "./baziEngine";
import { baziSignal, resolveBanner, type BaziReason, type Resolution, type Signal } from "./conflictResolver";
import { evaluateHours, type HourEvaluation } from "./dateFinder";
import type { TenGod } from "./glossary";
import type { Intent } from "./intents";
import type { Natal } from "./natal";
import { castQimen, type QimenChart } from "./qimenEngine";
import type { SchoolConfig } from "./schoolConfig";
import type { CivilDate } from "./shiChen";
import { instantToWall } from "./solarTime";
import { dayAlmanac, tongShuSignal, type DayAlmanac } from "./tongShuEngine";
import type { Pillar } from "./tymeAdapter";

export interface DayInput {
  epochMs: number;
  natal: Natal;
  config: SchoolConfig;
  zone: string;
  longitude: number | null;
  dayStart: "zi_2300" | "midnight";
}

export interface TodayInput extends DayInput {
  intent: Intent;
  isFixedDeadline: boolean;
  /** Window to inspect (scrubber); defaults to the one containing `epochMs`. */
  selectedIndex?: number;
}

export interface TodayModel {
  date: CivilDate;
  almanac: DayAlmanac;
  hours: HourEvaluation[];
  currentIndex: number;
  selectedIndex: number;
  selected: HourEvaluation;
  /** Chart for the selected window (cast at `epochMs` when it is the current window). */
  chart: QimenChart;
  signals: { tongShu: Signal; bazi: Signal; baziReasons: BaziReason[]; qimen: Signal };
  resolution: Resolution;
  /** The one best time left today (DOMAIN §8), whatever is selected. Every part of the app must use this. */
  best: BestWindow | null;
  /** The year's main star on the birth-year animal (DOMAIN §3.6). Shown only; not a signal. */
  yearStar: YearCycleStar;
  transit: { today: Pillar; relation: TransitRelation; tenGod: TenGod };
}

const nextDate = (d: CivilDate): CivilDate => {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + 1));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
};

/** The day containing the instant, with its hours evaluated for one intent. */
export function evaluateDay(input: DayInput, intent: Intent): Pick<TodayModel, "date" | "almanac" | "hours" | "currentIndex"> {
  const { epochMs, natal, config, zone, longitude } = input;
  const place = { zone, longitude, config, dayStart: input.dayStart };
  const natalFacts = { dayBranch: natal.pillars.day.branch };

  let date: CivilDate = instantToWall(epochMs, zone);
  date = { year: date.year, month: date.month, day: date.day };
  let almanac = dayAlmanac(date, zone, config);
  let hours = evaluateHours(date, intent, natalFacts, place, almanac);
  // After the last window ends (e.g. 23:00 TST in zi_2300 mode) the next day's Zi has begun.
  if (epochMs >= hours[hours.length - 1]!.window.endEpochMs) {
    date = nextDate(date);
    almanac = dayAlmanac(date, zone, config);
    hours = evaluateHours(date, intent, natalFacts, place, almanac);
  }

  const found = hours.findIndex((h) => epochMs >= h.window.startEpochMs && epochMs < h.window.endEpochMs);
  return { date, almanac, hours, currentIndex: found >= 0 ? found : 0 };
}

/**
 * `usable`: favourable Qimen, but only one of the other two hour checks holds.
 * `outside`: set when no good daytime window is left, so the time offered is early or late.
 */
export interface BestWindow { index: number; strength: "strong" | "usable"; outside: "early" | "late" | null }

/**
 * The best window from now on (DOMAIN §8). Daytime first: the first green one, else the first amber one with favourable Qimen.
 * Only when the daytime has neither, the same again among the early and late windows.
 * A red window is never offered, even with favourable Qimen, so the advice cannot contradict the timeline.
 */
export function bestWindow(hours: readonly HourEvaluation[], currentIndex: number, zone: string): BestWindow | null {
  for (const daytime of [true, false]) {
    const first = (ok: (h: HourEvaluation) => boolean) => hours.findIndex((h, i) => i >= currentIndex && h.daytime === daytime && ok(h));
    const strong = first((h) => h.colour === "green");
    const index = strong >= 0 ? strong : first((h) => h.colour === "amber" && h.qimen.signal === "green");
    if (index < 0) continue;
    const { hour } = instantToWall(hours[index]!.window.midEpochMs, zone);
    return { index, strength: strong >= 0 ? "strong" : "usable", outside: daytime ? null : hour >= 5 && hour < 12 ? "early" : "late" };
  }
  return null;
}

export function buildToday(input: TodayInput): TodayModel {
  const { epochMs, natal, config, zone, longitude, intent } = input;
  const { date, almanac, hours, currentIndex } = evaluateDay(input, intent);
  const selectedIndex = input.selectedIndex !== undefined && hours[input.selectedIndex] ? input.selectedIndex : currentIndex;
  const selected = hours[selectedIndex]!;
  const chart = castQimen({ epochMs: selectedIndex === currentIndex ? epochMs : selected.window.midEpochMs, zone, longitude, config });

  const tongShu = tongShuSignal(almanac, intent, config);
  const bz = baziSignal(
    { dayBranch: natal.pillars.day.branch, yearBranch: natal.pillars.year.branch },
    almanac.dayPillar,
    natal.analysis.yongShen.favourable,
  );
  const resolution = resolveBanner({
    tongShu, bazi: bz.signal, qimen: selected.qimen.signal, intent, officer: almanac.officer,
    isFixedDeadline: input.isFixedDeadline,
  });

  const rel = transitRelation(natal.pillars.day.stem, almanac.dayPillar.stem);
  return {
    date, almanac, hours, currentIndex, selectedIndex, selected, chart,
    signals: { tongShu, bazi: bz.signal, baziReasons: bz.reasons, qimen: selected.qimen.signal },
    resolution,
    best: bestWindow(hours, currentIndex, zone),
    yearStar: annualStars(natal.pillars.year.branch, yearPillarOf(baziYearAt(epochMs)).branch).cycle,
    transit: { today: almanac.dayPillar, ...rel },
  };
}
