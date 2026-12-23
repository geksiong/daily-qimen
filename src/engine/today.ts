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
  /** Index into `hours` of `resolution.nextGreenShiChen`, if any. */
  nextGreenIndex: number | null;
  /** First window from now on whose scrubber colour is green (DOMAIN §8), whatever is selected; null if none is left. */
  bestIndex: number | null;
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

/** First window from now on whose scrubber colour is green (DOMAIN §8); null if none is left. */
export function firstGreenIndex(hours: readonly HourEvaluation[], currentIndex: number): number | null {
  const best = hours.findIndex((h, i) => i >= currentIndex && h.colour === "green");
  return best >= 0 ? best : null;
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
  const later = hours.slice(selectedIndex + 1).map((h) => ({ branch: h.window.branch, signal: h.qimen.signal }));
  const resolution = resolveBanner({
    tongShu, bazi: bz.signal, qimen: selected.qimen.signal, intent, officer: almanac.officer,
    isFixedDeadline: input.isFixedDeadline, laterQimen: later,
  });
  const nextGreenIndex = resolution.nextGreenShiChen
    ? hours.findIndex((h, i) => i > selectedIndex && h.qimen.signal === "green")
    : null;

  const rel = transitRelation(natal.pillars.day.stem, almanac.dayPillar.stem);
  return {
    date, almanac, hours, currentIndex, selectedIndex, selected, chart,
    signals: { tongShu, bazi: bz.signal, baziReasons: bz.reasons, qimen: selected.qimen.signal },
    resolution,
    nextGreenIndex: nextGreenIndex !== null && nextGreenIndex >= 0 ? nextGreenIndex : null,
    bestIndex: firstGreenIndex(hours, currentIndex),
    yearStar: annualStars(natal.pillars.year.branch, yearPillarOf(baziYearAt(epochMs)).branch).cycle,
    transit: { today: almanac.dayPillar, ...rel },
  };
}
