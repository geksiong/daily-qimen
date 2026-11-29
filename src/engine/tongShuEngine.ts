/**
 * Tong Shu almanac (DOMAIN §5.2 Tong Shu signal, §6.2–6.4). Pure: the caller supplies the date and zone.
 */
import { OFFICER_INFO, TWELVE_GOD_INFO, type Branch, type Officer, type PalaceNumber, type TwelveGod } from "./glossary";
import { INTENT_INFO, type Intent } from "./intents";
import { branchOfIndex, clashes } from "./lookupTables";
import type { SchoolConfig } from "./schoolConfig";
import { instantToWall, wallToInstant } from "./solarTime";
import {
  calendarDay, computePillars, dayCenterStar, monthCenterStar, solarTermAt, type Pillar,
} from "./tymeAdapter";

export interface CivilDate { year: number; month: number; day: number }

export interface DayAlmanac {
  date: CivilDate;
  dayPillar: Pillar;
  /** Li Chun-based year pillar at local noon. */
  yearPillar: Pillar;
  officer: Officer;
  twelveGod: TwelveGod;
  huangDao: boolean;
  lunarLabel: string;
  solarTerm: string;
  siJue: boolean;
  siLi: boolean;
  suiPo: boolean;
  /** San Sha palaces per `san_sha_basis` (1 = N, 3 = E, 7 = W, 9 = S). */
  sanSha: PalaceNumber[];
  fiveYellow: { annual: PalaceNumber | null; monthly: PalaceNumber | null; daily: PalaceNumber | null };
  /** Palaces excluded from direction advice under the config (San Sha + selected Five Yellow). */
  excludedPalaces: PalaceNumber[];
}

const FLY_PATH: readonly PalaceNumber[] = [5, 6, 7, 8, 9, 1, 2, 3, 4];

/** Palace holding star 5 when `center` sits in the middle; null when it is the center itself. */
export function fiveYellowPalace(center: number): PalaceNumber | null {
  const p = FLY_PATH[(((5 - center) % 9) + 9) % 9]!;
  return p === 5 ? null : p;
}

/** Annual flying-star center from the Li Chun year (DOMAIN §6.3). */
export const annualCenter = (liChunYear: number): number => ((((10 - (liChunYear % 9)) % 9) + 9) % 9) + 1;

/** San Sha direction from a branch triad: 申子辰→S, 寅午戌→N, 巳酉丑→E, 亥卯未→W. */
export function sanShaPalace(b: Branch): PalaceNumber {
  switch (b) {
    case "shen": case "zi": case "chen": return 9;
    case "yin": case "wu_branch": case "xu": return 1;
    case "si": case "you": case "chou": return 3;
    default: return 7;
  }
}

const SI_JUE_TERMS = new Set(["立春", "立夏", "立秋", "立冬"]);
const SI_LI_TERMS = new Set(["春分", "夏至", "秋分", "冬至"]);

const addDays = (d: CivilDate, n: number): CivilDate => {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + n));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
};
const sameDate = (a: CivilDate, b: CivilDate) => a.year === b.year && a.month === b.month && a.day === b.day;

/** Name of the solar term that starts on local date `d`, if any. */
function termStartingOn(d: CivilDate, zone: string): string | null {
  const endOfDay = wallToInstant({ ...d, hour: 23, minute: 59, second: 59 }, zone).epochMs;
  const t = solarTermAt(endOfDay);
  return sameDate(instantToWall(t.startEpochMs, zone), d) ? t.name : null;
}

export function dayAlmanac(date: CivilDate, zone: string, config: Pick<SchoolConfig, "san_sha_basis" | "five_yellow_basis">): DayAlmanac {
  const noon = wallToInstant({ ...date, hour: 12, minute: 0, second: 0 }, zone).epochMs;
  const p = computePillars({ epochMs: noon, zone, longitude: null, timeKnown: true, config: { use_true_solar_time: false, bazi_zi_hour: "split" } });
  const cal = calendarDay(date.year, date.month, date.day);

  const yearIdx = p.year.index;
  const liChunYear = (((date.year - 4) % 60) + 60) % 60 === yearIdx ? date.year : date.year - 1;
  const fiveYellow = {
    annual: fiveYellowPalace(annualCenter(liChunYear)),
    monthly: fiveYellowPalace(monthCenterStar(noon)),
    daily: fiveYellowPalace(dayCenterStar(date.year, date.month, date.day)),
  };

  const dayBranch = p.day.branch;
  const yearBranch = branchOfIndex(yearIdx);
  const sanSha: PalaceNumber[] =
    config.san_sha_basis === "year" ? [sanShaPalace(yearBranch)]
    : config.san_sha_basis === "year_and_day" ? [...new Set([sanShaPalace(yearBranch), sanShaPalace(dayBranch)])]
    : [sanShaPalace(dayBranch)];

  const yellowExcluded =
    config.five_yellow_basis === "daily" ? [fiveYellow.daily]
    : config.five_yellow_basis === "annual_monthly" ? [fiveYellow.annual, fiveYellow.monthly]
    : [fiveYellow.annual];

  const tomorrowTerm = termStartingOn(addDays(date, 1), zone);
  return {
    date,
    dayPillar: p.day,
    yearPillar: p.year,
    officer: cal.officer,
    twelveGod: cal.twelveGod,
    huangDao: TWELVE_GOD_INFO[cal.twelveGod].path === "huang_dao",
    lunarLabel: cal.lunarLabel,
    solarTerm: cal.solarTerm,
    siJue: tomorrowTerm !== null && SI_JUE_TERMS.has(tomorrowTerm),
    siLi: tomorrowTerm !== null && SI_LI_TERMS.has(tomorrowTerm),
    suiPo: clashes(dayBranch, yearBranch),
    sanSha,
    fiveYellow,
    excludedPalaces: [...new Set([...sanSha, ...yellowExcluded.filter((x): x is PalaceNumber => x !== null)])].sort(),
  };
}

/** Officer green under the verse, widened by the intent's favoured officers (DOMAIN §5.2). VERIFY: V2.8 */
export function officerGreen(officer: Officer, intent: Intent): boolean {
  const info = INTENT_INFO[intent];
  if (OFFICER_INFO[officer].baseSignal === "green") return true;
  if (!info.favouredOfficers.includes(officer)) return false;
  return officer === "po" || officer === "bi" ? info.releaseClass : true;
}

export function tongShuSignal(a: DayAlmanac, intent: Intent, config: Pick<SchoolConfig, "tong_shu_day_signal">): "green" | "red" {
  if (a.siJue || a.siLi) return "red";
  const og = officerGreen(a.officer, intent);
  switch (config.tong_shu_day_signal) {
    case "twelve_god": return a.huangDao ? "green" : "red";
    case "both": return og && a.huangDao ? "green" : "red";
    default: return og ? "green" : "red";
  }
}
