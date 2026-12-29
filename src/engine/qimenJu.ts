/**
 * Term label, Yuan and Ju (DOMAIN §4.2): Chai Bu (拆补) and Zhi Run (置闰).
 * VERIFY: V3.2 (Zhi Run anchor rule).
 */
import {
  SOLAR_TERM_NAMES, branchOfIndex, dunOfTermIndex, fuTouIndex, juFor, yuanOfBranch, type Dun, type Yuan,
} from "./lookupTables";
import type { SchoolConfig } from "./schoolConfig";
import { instantToWall } from "./solarTime";
import { daySixtyIndex, solarTermAt, solarTermNeighbours, summerSolstice, winterSolstice } from "./tymeAdapter";

export interface CivilDate { year: number; month: number; day: number }

export interface JuInput {
  epochMs: number;
  /** Zone used to turn solar-term instants into local dates (Zhi Run). */
  zone: string;
  /** Local civil date of the chart (TST date when TST applies). From 23:00 under `unified`, the day pillar is one day ahead. */
  date: CivilDate;
  /** Sixty-cycle index of the chart's day pillar. */
  dayIndex: number;
}

export interface JuResult {
  method: SchoolConfig["qimen_ju_method"];
  /** Astronomical solar term in effect. */
  termIndex: number;
  termName: string;
  /** Term whose Ju table row is used (differs from the astronomical term under Zhi Run). */
  labelIndex: number;
  labelName: string;
  dun: Dun;
  yuan: Yuan;
  ju: number;
  /** Sixty-cycle index of the Fu Tou day. */
  fuTouIndex: number;
  /** Zhi Run only: inside a repeated (闰) 芒种 or 大雪 block. */
  isIntercalary: boolean;
  /**
   * Zhi Run only: block start minus the labelled term's local start date, in days.
   * < 0 超神 (Fu Tou ahead of the term), > 0 接气, 0 正授.
   */
  zhiRunOffsetDays: number | null;
}

const DAY_MS = 86_400_000;
const dayNumber = (d: CivilDate) => Math.round(Date.UTC(d.year, d.month - 1, d.day) / DAY_MS);
const fromDayNumber = (n: number): CivilDate => {
  const dt = new Date(n * DAY_MS);
  return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
};
const localDayNumber = (epochMs: number, zone: string) => dayNumber(instantToWall(epochMs, zone));

export function chaiBu(input: JuInput): JuResult {
  const term = solarTermAt(input.epochMs);
  const fu = fuTouIndex(input.dayIndex);
  const yuan = yuanOfBranch(branchOfIndex(fu));
  return {
    method: "chai_bu",
    termIndex: term.index, termName: term.name,
    labelIndex: term.index, labelName: term.name,
    dun: dunOfTermIndex(term.index), yuan, ju: juFor(term.index, yuan),
    fuTouIndex: fu, isIntercalary: false, zhiRunOffsetDays: null,
  };
}

interface Anchor { day: number; dun: Dun }

/** A(S): latest upper-Yuan Fu Tou day ≤ S if within 9 days, else the next one (DOMAIN §4.2.2 step 1). */
function anchorFor(solsticeDay: number): number {
  const d = fromDayNumber(solsticeDay);
  const idx = daySixtyIndex(d.year, d.month, d.day);
  const f = solsticeDay - (idx % 15);
  return solsticeDay - f <= 9 ? f : f + 15;
}

export function zhiRun(input: JuInput): JuResult {
  const term = solarTermAt(input.epochMs);
  // Count from the day pillar's own day, which is the next civil day after 23:00 under `unified`.
  const { year, month, day } = input.date;
  const D = dayNumber(input.date) + ((input.dayIndex - daySixtyIndex(year, month, day) + 60) % 60);

  const anchors: Anchor[] = [];
  for (let y = input.date.year - 1; y <= input.date.year + 1; y++) {
    anchors.push({ day: anchorFor(localDayNumber(summerSolstice(y).startEpochMs, input.zone)), dun: "yin" });
    anchors.push({ day: anchorFor(localDayNumber(winterSolstice(y).startEpochMs, input.zone)), dun: "yang" });
  }
  anchors.sort((a, b) => a.day - b.day);
  const a0 = [...anchors].reverse().find((a) => a.day <= D);
  if (!a0) throw new Error("Zhi Run: no anchor found");

  const block = Math.floor((D - a0.day) / 15);
  const pos = (D - a0.day) % 15;
  if (block > 12) throw new Error(`Zhi Run: block ${block} out of range`); // spans are 180 or 195 days
  const isIntercalary = block === 12;
  const labelIndex = (a0.dun === "yang" ? 0 : 12) + Math.min(block, 11);
  const yuan: Yuan = pos < 5 ? "upper" : pos < 10 ? "middle" : "lower";

  // Offset of this block from the labelled term's own start (nearest instance).
  const blockStart = a0.day + block * 15;
  const bs = fromDayNumber(blockStart);
  const near = solarTermNeighbours(Date.UTC(bs.year, bs.month - 1, bs.day, 12));
  const candidates = [near.previous, near.current, near.next].filter((t) => t.index === labelIndex);
  const labelled = candidates.sort(
    (x, y) => Math.abs(localDayNumber(x.startEpochMs, input.zone) - blockStart) - Math.abs(localDayNumber(y.startEpochMs, input.zone) - blockStart),
  )[0];
  const zhiRunOffsetDays = labelled ? blockStart - localDayNumber(labelled.startEpochMs, input.zone) : null;

  return {
    method: "zhi_run",
    termIndex: term.index, termName: term.name,
    labelIndex, labelName: SOLAR_TERM_NAMES[labelIndex]!,
    dun: dunOfTermIndex(labelIndex), yuan, ju: juFor(labelIndex, yuan),
    fuTouIndex: fuTouIndex(input.dayIndex), isIntercalary, zhiRunOffsetDays,
  };
}

export function computeJu(input: JuInput, method: SchoolConfig["qimen_ju_method"]): JuResult {
  return method === "zhi_run" ? zhiRun(input) : chaiBu(input);
}
