/** Shared Qimen types and plate helpers (DOMAIN §4.4–4.6). */
import type { PalaceNumber, QimenDeity, QimenDoor, QimenStar, Stem } from "./glossary";
import { PALACE_RING, QIMEN_DOOR_INFO, QIMEN_STAR_INFO } from "./glossary";
import { EARTH_PLATE_ORDER, XUN_YI, stemOfIndex, xunOf, type Dun } from "./lookupTables";
import type { SchoolConfig } from "./schoolConfig";

export const PALACES: readonly PalaceNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export type LayoutConfig = Pick<
  SchoolConfig,
  "qimen_layout" | "qimen_center_borrow" | "qimen_deity_pair" | "qimen_fei_pan_direction" | "qimen_void_basis" | "qimen_horse_basis"
>;

export type ChartKind = "birth" | "moment" | "year";
export type MarkerBasis = "day" | "hour" | "year";

/** The pillar a Void or Horse setting means for this kind of chart. A yearly chart has only its year pillar. */
export const markerBasis = (setting: SchoolConfig["qimen_void_basis"], chart: ChartKind): MarkerBasis =>
  chart === "year" ? "year" : setting === "hour" || (setting === "by_chart" && chart === "moment") ? "hour" : "day";

export interface PlateParams {
  dun: Dun;
  ju: number;
  /** Sixty-cycle index of the hour pillar, or of the year pillar on a yearly chart. */
  hourIndex: number;
  /** Birth and moment charts can take Void and Horse from different pillars. Default: moment. */
  chart?: ChartKind;
  /** Day pillar index, required when either marker uses the day basis. */
  dayIndex?: number;
  config: LayoutConfig;
}

/** What a layout (Zhuan Pan / Fei Pan) produces. */
export interface Placement {
  stars: Record<PalaceNumber, QimenStar[]>;
  heavenStems: Record<PalaceNumber, Stem[]>;
  doors: Record<PalaceNumber, QimenDoor | null>;
  deities: Record<PalaceNumber, QimenDeity | null>;
  zhiFuStar: QimenStar;
  zhiShiDoor: QimenDoor;
  /** Palace of the hour stem's Yi on the earth plate (where the Zhi Fu star moves to). */
  zhiFuPalace: PalaceNumber;
  /** Palace the Zhi Shi door moves to. */
  zhiShiPalace: PalaceNumber;
  /** Earth-plate palace of the hour's hidden Yi (L), before any borrowing. */
  leadPalace: PalaceNumber;
  /** Palace standing in for 5, or null when nothing was borrowed (Fei Pan stars). */
  borrowPalace: PalaceNumber | null;
  starFuYin: boolean;
  starFanYin: boolean;
  doorFuYin: boolean;
  doorFanYin: boolean;
}

export const emptyRecord = <T,>(make: () => T): Record<PalaceNumber, T> =>
  Object.fromEntries(PALACES.map((p) => [p, make()])) as Record<PalaceNumber, T>;

export const ringIndex = (p: PalaceNumber): number => {
  const i = PALACE_RING.indexOf(p);
  if (i < 0) throw new Error(`Palace ${p} is not on the ring`);
  return i;
};
export const ringAt = (i: number): PalaceNumber => PALACE_RING[((i % 8) + 8) % 8]!;

/** Numeric Luo Shu step through all nine palaces: fly(p, n) with wrapping. */
export const fly = (p: PalaceNumber, n: number): PalaceNumber => ((((p - 1 + n) % 9) + 9) % 9 + 1) as PalaceNumber;

export const opposite = (p: PalaceNumber): PalaceNumber => (10 - p) as PalaceNumber;

/** Earth plate (地盘): 戊 at palace Ju, then 己 庚 辛 壬 癸 丁 丙 乙, forward (Yang) or backward (Yin). */
export function earthPlate(dun: Dun, ju: number): Record<PalaceNumber, Stem> {
  if (!Number.isInteger(ju) || ju < 1 || ju > 9) throw new Error(`Bad Ju ${ju}`);
  const dir = dun === "yang" ? 1 : -1;
  const out = {} as Record<PalaceNumber, Stem>;
  EARTH_PLATE_ORDER.forEach((s, i) => { out[fly(ju as PalaceNumber, i * dir)] = s; });
  return out;
}

export function palaceOfEarthStem(plate: Record<PalaceNumber, Stem>, s: Stem): PalaceNumber {
  const p = PALACES.find((q) => plate[q] === s);
  if (!p) throw new Error(`Stem ${s} not on earth plate`);
  return p;
}

/** Hour facts shared by both layouts. */
export function hourFacts(hourIndex: number) {
  const xun = xunOf(hourIndex);
  const hiddenYi = XUN_YI[xun]!;
  const hourStem = stemOfIndex(hourIndex);
  /** The stem used to find the target palace: the hour stem, or its hidden Yi when the hour stem is 甲. */
  const targetStem: Stem = hourStem === "jia" ? hiddenYi : hourStem;
  const steps = ((hourIndex % 10) + 10) % 10;
  return { xun, hiddenYi, hourStem, targetStem, steps };
}

export const starWithHome = (home: PalaceNumber): QimenStar =>
  (Object.values(QIMEN_STAR_INFO).find((s) => s.home === home)!.id);
export const doorWithHome = (home: PalaceNumber): QimenDoor => {
  const d = Object.values(QIMEN_DOOR_INFO).find((x) => x.home === home);
  if (!d) throw new Error(`No door has home palace ${home}`);
  return d.id;
};
