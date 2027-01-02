/**
 * Yearly Qimen chart (年家奇门, DOMAIN §4.10). Pure.
 * One Ju lasts sixty years, always Yin Dun; the year pillar takes the place the hour pillar has in an hour chart.
 */
import { liChunOf, yearPillarOf } from "./annualForecast";
import { SAN_JI_MEN, type PalaceNumber, type QimenDoor, type Stem } from "./glossary";
import type { Yuan } from "./lookupTables";
import { PALACES } from "./qimenCommon";
import { buildPlate, type Formation, type QimenPalace, type QimenPlate } from "./qimenEngine";
import type { SchoolConfig } from "./schoolConfig";
import type { Pillar } from "./tymeAdapter";
import { ENGINE_VERSION } from "./version";

/** A 甲子 year that opens an upper cycle (上元). */
const UPPER_CYCLE_START = 1864;
const YEAR_JU = [["upper", 1], ["middle", 4], ["lower", 7]] as const satisfies readonly (readonly [Yuan, number])[];

export interface YearJu { dun: "yin"; yuan: Yuan; ju: number; /** First and last Li Chun year that share this Ju. */ from: number; to: number }

export interface QimenYearChart {
  engineVersion: string;
  /** Li Chun year. */
  year: number;
  startEpochMs: number;
  endEpochMs: number;
  config: SchoolConfig;
  pillars: { year: Pillar };
  ju: YearJu;
  /** `hourPillar` holds the year pillar, which leads this chart. */
  plate: QimenPlate;
}

export function yearJu(year: number): YearJu {
  const cycle = Math.floor((year - UPPER_CYCLE_START) / 60);
  const [yuan, ju] = YEAR_JU[((cycle % 3) + 3) % 3]!;
  const from = UPPER_CYCLE_START + cycle * 60;
  return { dun: "yin", yuan, ju, from, to: from + 59 };
}

/** `year` is a Li Chun year. The Ju method and the Void and Horse settings do not apply: both markers follow the year pillar. */
export function castQimenYear(year: number, config: SchoolConfig): QimenYearChart {
  const pillar = yearPillarOf(year), ju = yearJu(year);
  return {
    engineVersion: ENGINE_VERSION,
    year, startEpochMs: liChunOf(year), endEpochMs: liChunOf(year + 1),
    config, pillars: { year: pillar }, ju,
    plate: buildPlate({ dun: ju.dun, ju: ju.ju, hourIndex: pillar.index, config, chart: "year" }),
  };
}

export interface YearDoorDirection {
  palace: PalaceNumber;
  door: QimenDoor;
  /** 乙 丙 丁 on the heaven plate in the same palace. */
  wonders: Stem[];
  /** What weakens the door here. */
  faults: Extract<Formation, "kong_wang" | "men_po" | "ji_xing">[];
}

/** What weakens a palace: Void, Door Oppression, Punishment Strike. */
export function palaceFaults(cell: QimenPalace): YearDoorDirection["faults"] {
  return [...(cell.kongWang ? ["kong_wang" as const] : []), ...(cell.menPo ? ["men_po" as const] : []), ...(cell.jiXing.length ? ["ji_xing" as const] : [])];
}

/** Directions that hold one of the three lucky doors (得奇门到者吉). The centre is left out: it is no direction. */
export function yearDoorDirections(plate: QimenPlate): YearDoorDirection[] {
  return SAN_JI_MEN.flatMap((door) => {
    const palace = PALACES.find((p) => plate.palaces[p].door === door);
    if (palace === undefined || palace === 5) return [];
    const cell = plate.palaces[palace];
    return [{ palace, door, wonders: cell.heavenStems.filter((s) => s === "yi" || s === "bing" || s === "ding"), faults: palaceFaults(cell) }];
  });
}
