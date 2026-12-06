/**
 * The ONLY module that imports tyme4ts (docs/ARCHITECTURE.md).
 *
 * tyme4ts 1.5.6 findings (DOMAIN §0, checked 2026-11-29):
 * - Solar-term instants are Beijing time (UTC+8): 2024 立春 = 2024-02-04 16:27:07.
 * - SolarTerm.fromName(Y, '冬至') is the 冬至 of December Y−1.
 * - DefaultEightCharProvider advances the DAY at 23:00 (our `unified`);
 *   LunarSect2EightCharProvider keeps the day until 00:00 (our `split`).
 * - Direction index + 1 = Luo Shu palace.
 * - HideHeavenStemType: MAIN = 2, MIDDLE = 1, RESIDUAL = 0.
 */
import {
  ChildLimit,
  DecadeFortune,
  DefaultEightCharProvider,
  EarthBranch,
  Gender,
  HeavenStem,
  LunarHour,
  LunarSect2EightCharProvider,
  SixtyCycle,
  SolarDay,
  SolarTerm,
  SolarTime,
  TwelveStar,
  type EightCharProvider,
} from "tyme4ts";
import { BRANCHES, OFFICERS, STEMS, TWELVE_GODS, type Branch, type Officer, type Stem, type TwelveGod } from "./glossary";
import type { SchoolConfig } from "./schoolConfig";
import { BEIJING_ZONE, beijingWall, instantToWall, trueSolarTime, wallToInstant, type WallTime } from "./solarTime";

export interface Pillar {
  stem: Stem;
  branch: Branch;
  /** 0–59 position in the sixty-cycle (甲子 = 0). */
  index: number;
  /** Hanzi pair, e.g. "甲子". */
  hanzi: string;
}

export function pillarFromSixtyCycle(sc: SixtyCycle): Pillar {
  const stem = STEMS[sc.getHeavenStem().getIndex()];
  const branch = BRANCHES[sc.getEarthBranch().getIndex()];
  if (!stem || !branch) throw new Error(`Unexpected sixty-cycle ${sc.getName()}`);
  return { stem, branch, index: sc.getIndex(), hanzi: sc.getName() };
}

export function pillarFromIndex(index: number): Pillar {
  return pillarFromSixtyCycle(SixtyCycle.fromIndex(((index % 60) + 60) % 60));
}

const solarTimeOf = (w: WallTime) => SolarTime.fromYmdHms(w.year, w.month, w.day, w.hour, w.minute, w.second);

/** Run `fn` with the Zi-hour provider for `ziHour`, always restoring the global provider. */
function withZiHourProvider<T>(ziHour: SchoolConfig["bazi_zi_hour"], fn: () => T): T {
  const previous: EightCharProvider = LunarHour.provider;
  LunarHour.provider = ziHour === "split" ? new LunarSect2EightCharProvider() : new DefaultEightCharProvider();
  try {
    return fn();
  } finally {
    LunarHour.provider = previous;
  }
}

export interface PillarInput {
  epochMs: number;
  zone: string;
  /** null = unknown location → True Solar Time disabled. */
  longitude: number | null;
  /**
   * false = unknown birth time: hour pillar is null, day from the local date.
   * Callers pass the instant of 12:00 local on the birth date (D10).
   */
  timeKnown: boolean;
  config: Pick<SchoolConfig, "use_true_solar_time" | "bazi_zi_hour">;
}

export interface PillarResult {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  /** Wall time used for the Day/Hour pillars (TST or local clock). */
  dayHourWall: WallTime;
  /** UTC+8 wall time used for the Year/Month pillars. */
  yearMonthWall: WallTime;
  tstApplied: boolean;
  /** TST offset from local clock in minutes (0 when not applied). */
  tstOffsetMinutes: number;
}

/**
 * Four pillars using the D8 time sources (DOMAIN §1.3):
 * Year/Month from the UTC instant vs. solar terms (fed to tyme4ts as UTC+8 wall time),
 * Day/Hour from local True Solar Time (or local clock).
 */
export function computePillars(input: PillarInput): PillarResult {
  const { epochMs, zone, longitude, timeKnown, config } = input;
  const tstApplied = config.use_true_solar_time && longitude !== null && timeKnown;

  let dayHourWall: WallTime;
  let tstOffsetMinutes = 0;
  if (tstApplied) {
    const tst = trueSolarTime(epochMs, zone, longitude!);
    dayHourWall = tst.wall;
    tstOffsetMinutes = tst.offsetMinutes;
  } else {
    dayHourWall = instantToWall(epochMs, zone);
  }

  const yearMonthWall = beijingWall(epochMs);
  const ym = withZiHourProvider(config.bazi_zi_hour, () => solarTimeOf(yearMonthWall).getLunarHour().getEightChar());

  let day: Pillar;
  let hour: Pillar | null;
  if (timeKnown) {
    const dh = withZiHourProvider(config.bazi_zi_hour, () => solarTimeOf(dayHourWall).getLunarHour().getEightChar());
    day = pillarFromSixtyCycle(dh.getDay());
    hour = pillarFromSixtyCycle(dh.getHour());
  } else {
    day = pillarFromSixtyCycle(
      SolarDay.fromYmd(dayHourWall.year, dayHourWall.month, dayHourWall.day).getSixtyCycleDay().getSixtyCycle(),
    );
    hour = null;
  }

  return {
    year: pillarFromSixtyCycle(ym.getYear()),
    month: pillarFromSixtyCycle(ym.getMonth()),
    day,
    hour,
    dayHourWall,
    yearMonthWall,
    tstApplied,
    tstOffsetMinutes,
  };
}

// ── Calendar & almanac labels ───────────────────────────────────────────────

export interface CalendarDayInfo {
  /** e.g. "丙午年 十月廿一" (tyme4ts strings, never hand-built; VERIFY: V5.4). */
  lunarLabel: string;
  /** Solar term the day falls in, e.g. "小雪". */
  solarTerm: string;
  /** 0-based day count within that solar term. */
  solarTermDay: number;
  officer: Officer;
  twelveGod: TwelveGod;
}

/** Calendar/almanac facts for a local civil date. */
export function calendarDay(year: number, month: number, day: number): CalendarDayInfo {
  const sd = SolarDay.fromYmd(year, month, day);
  const ld = sd.getLunarDay();
  const lm = ld.getLunarMonth();
  const scd = sd.getSixtyCycleDay();
  const officer = OFFICERS[scd.getDuty().getIndex()];
  const twelveGod = TWELVE_GODS[scd.getTwelveStar().getIndex()];
  if (!officer || !twelveGod) throw new Error("Unexpected tyme4ts index");
  return {
    lunarLabel: `${lm.getLunarYear().getSixtyCycle().getName()}年 ${lm.getName()}${ld.getName()}`,
    solarTerm: sd.getTerm().getName(),
    solarTermDay: sd.getTermDay().getDayIndex(),
    officer,
    twelveGod,
  };
}

/** Lunar date and traditional hour for a local wall time, e.g. 一九八〇年九月十六日辰时. */
export function lunarDateTimeLabel(wall: WallTime): string {
  const hour = solarTimeOf(wall).getLunarHour();
  const day = hour.getLunarDay();
  const month = day.getLunarMonth();
  const year = String(month.getLunarYear().getYear()).replace(/\d/g, (digit) => "〇一二三四五六七八九"[Number(digit)]!);
  return `${year}年${month.getName()}${day.getName()}日${hour.getName()}`;
}

/** Lunar components used by the traditional bone-weight table. Leap months use their numbered month's weight. */
export function boneWeightLunarDate(year: number, month: number, day: number) {
  const lunarDay = SolarDay.fromYmd(year, month, day).getLunarDay();
  const lunarMonth = lunarDay.getLunarMonth();
  return {
    yearName: lunarMonth.getLunarYear().getSixtyCycle().getName(),
    month: Math.abs(lunarMonth.getMonth()),
    day: lunarDay.getDay(),
    monthName: lunarMonth.getName(),
    dayName: lunarDay.getName(),
    leap: lunarMonth.getMonth() < 0,
  };
}

// ── Solar terms & day cycle (used by the Qimen Ju methods) ──────────────────

export interface SolarTermInfo {
  /** 0–23 in tyme4ts order: 0 冬至 … 11 芒种 (Yang Dun), 12 夏至 … 23 大雪 (Yin Dun). */
  index: number;
  name: string;
  startEpochMs: number;
}

function termInfo(t: SolarTerm): SolarTermInfo {
  const w = t.getJulianDay().getSolarTime();
  const startEpochMs = wallToInstant(
    { year: w.getYear(), month: w.getMonth(), day: w.getDay(), hour: w.getHour(), minute: w.getMinute(), second: w.getSecond() },
    BEIJING_ZONE,
  ).epochMs;
  return { index: t.getIndex(), name: t.getName(), startEpochMs };
}

/** The solar term in effect at an instant (exact to the second, compared in UTC+8 as tyme4ts requires). */
export function solarTermAt(epochMs: number): SolarTermInfo {
  return termInfo(solarTimeOf(beijingWall(epochMs)).getTerm());
}

/** 冬至 in December of `year` (note tyme4ts files it under year + 1). */
export function winterSolstice(year: number): SolarTermInfo {
  return termInfo(SolarTerm.fromName(year + 1, "冬至"));
}

/** 夏至 in June of `year`. */
export function summerSolstice(year: number): SolarTermInfo {
  return termInfo(SolarTerm.fromName(year, "夏至"));
}

/** Sixty-cycle index (0 = 甲子) of a civil date's day pillar. */
export function daySixtyIndex(year: number, month: number, day: number): number {
  return SolarDay.fromYmd(year, month, day).getSixtyCycleDay().getSixtyCycle().getIndex();
}

/** Previous, current and next solar terms around an instant. */
export function solarTermNeighbours(epochMs: number): { previous: SolarTermInfo; current: SolarTermInfo; next: SolarTermInfo } {
  const cur = solarTimeOf(beijingWall(epochMs)).getTerm();
  return { previous: termInfo(cur.next(-1)), current: termInfo(cur), next: termInfo(cur.next(1)) };
}

// ── BaZi helpers ─────────────────────────────────────────────────────────────

export type HiddenType = "main" | "middle" | "residual";
export interface HiddenStem { stem: Stem; type: HiddenType }

const HIDDEN_TYPE: Record<number, HiddenType> = { 2: "main", 1: "middle", 0: "residual" };
const hiddenCache = new Map<Branch, HiddenStem[]>();

/** Hidden stems (藏干) of a branch, main first. */
export function hiddenStemsOf(branch: Branch): HiddenStem[] {
  const cached = hiddenCache.get(branch);
  if (cached) return cached;
  const list = EarthBranch.fromIndex(BRANCHES.indexOf(branch))
    .getHideHeavenStems()
    .map((h) => ({ stem: STEMS[h.getHeavenStem().getIndex()]!, type: HIDDEN_TYPE[h.getType()]! }))
    .sort((a, b) => ["main", "middle", "residual"].indexOf(a.type) - ["main", "middle", "residual"].indexOf(b.type));
  hiddenCache.set(branch, list);
  return list;
}

export interface LuckPillar {
  pillar: Pillar;
  /** Nominal (虚岁) ages as tyme4ts reports them. */
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
}

export interface LuckCycles {
  forward: boolean;
  /** Time from birth until the first luck pillar begins. */
  startOffset: { years: number; months: number; days: number };
  startEpochMs: number;
  pillars: LuckPillar[];
}

/**
 * Da Yun via ChildLimit. Fed the UTC+8 wall time of the birth instant, since it measures
 * distances to solar terms (D8). `basis` is the luck-direction basis (D11).
 */
export function luckCycles(birthEpochMs: number, basis: "M" | "F", count = 10): LuckCycles {
  const cl = ChildLimit.fromSolarTime(solarTimeOf(beijingWall(birthEpochMs)), basis === "M" ? Gender.MAN : Gender.WOMAN);
  const end = cl.getEndTime();
  const pillars: LuckPillar[] = [];
  for (let i = 0; i < count; i++) {
    const d = DecadeFortune.fromChildLimit(cl, i);
    pillars.push({
      pillar: pillarFromSixtyCycle(d.getSixtyCycle()),
      startAge: d.getStartAge(),
      endAge: d.getEndAge(),
      startYear: d.getStartSixtyCycleYear().getYear(),
      endYear: d.getEndSixtyCycleYear().getYear(),
    });
  }
  return {
    forward: cl.isForward(),
    startOffset: { years: cl.getYearCount(), months: cl.getMonthCount(), days: cl.getDayCount() },
    startEpochMs: wallToInstant(
      { year: end.getYear(), month: end.getMonth(), day: end.getDay(), hour: end.getHour(), minute: end.getMinute(), second: end.getSecond() },
      BEIJING_ZONE,
    ).epochMs,
    pillars,
  };
}

// ── Almanac helpers ──────────────────────────────────────────────────────────

/** Twelve God (黄道/黑道) of an hour, given day and hour sixty-cycle indices. */
export function hourTwelveGod(dayIndex: number, hourIndex: number): TwelveGod {
  const g = TWELVE_GODS[TwelveStar.fromHour(SixtyCycle.fromIndex(dayIndex), SixtyCycle.fromIndex(hourIndex)).getIndex()];
  if (!g) throw new Error("Unexpected TwelveStar index");
  return g;
}

/** Monthly flying-star center (1–9) at an instant (jie-based months). */
export function monthCenterStar(epochMs: number): number {
  return solarTimeOf(beijingWall(epochMs)).getSixtyCycleHour().getSixtyCycleDay().getSixtyCycleMonth().getNineStar().getIndex() + 1;
}

/** Daily flying-star center (1–9) for a civil date. */
export function dayCenterStar(year: number, month: number, day: number): number {
  return SolarDay.fromYmd(year, month, day).getSixtyCycleDay().getNineStar().getIndex() + 1;
}

/** Joy God and Wealth God directions for a stem, as Luo Shu palaces (Direction index + 1). */
export function stemDirections(stem: Stem): { joy: number; wealth: number } {
  const hs = HeavenStem.fromIndex(STEMS.indexOf(stem));
  return { joy: hs.getJoyDirection().getIndex() + 1, wealth: hs.getWealthDirection().getIndex() + 1 };
}

/** Almanac 宜 (suitable) and 忌 (avoid) activity names for a civil date, in Chinese. VERIFY: V5.2 (no English glossary yet). */
export function dayTaboos(year: number, month: number, day: number): { recommends: string[]; avoids: string[] } {
  const d = SolarDay.fromYmd(year, month, day).getSixtyCycleDay();
  return { recommends: d.getRecommends().map((t) => t.getName()), avoids: d.getAvoids().map((t) => t.getName()) };
}

/** The 24 solar terms that start within Gregorian `year`, in time order. */
export function solarTermsInYear(year: number): SolarTermInfo[] {
  const out: SolarTermInfo[] = [];
  let t = SolarTerm.fromName(year, "小寒"); // first term of each Gregorian year (early January)
  for (let i = 0; i < 24; i++, t = t.next(1)) out.push(termInfo(t));
  return out;
}
