/**
 * Qimen chart assembly (DOMAIN §4): Ju → layout → markers → formations, plus per-intent analysis (§4.8–4.9).
 * Pure: the caller passes the instant.
 */
import {
  BRANCH_INFO, ELEMENT_INFO, PALACE_INFO, QIMEN_DOOR_INFO, SAN_JI_MEN, STEM_INFO,
  type Branch, type Element, type PalaceNumber, type QimenDeity, type QimenDoor, type QimenStar, type Stem, STEMS,
} from "./glossary";
import { INTENT_INFO, type Intent, type QimenSymbol } from "./intents";
import { JI_XING_PALACE, XUN_YI, branchOfIndex, horseOf, kongWangOfXun, stemOfIndex, xunOf } from "./lookupTables";
import { PALACES, earthPlate, hourFacts, markerBasis, starWithHome, type ChartKind, type LayoutConfig, type MarkerBasis, type PlateParams, type Placement } from "./qimenCommon";
import { feiPan } from "./qimenFeiPan";
import { computeJu, type JuResult } from "./qimenJu";
import { zhuanPan } from "./qimenZhuanPan";
import type { SchoolConfig } from "./schoolConfig";
import { computePillars, pillarFromIndex, type Pillar } from "./tymeAdapter";
import { ENGINE_VERSION } from "./version";

export type Formation = "fan_yin" | "fu_yin" | "ji_xing" | "men_po" | "kong_wang";

export interface QimenPalace {
  palace: PalaceNumber;
  earthStem: Stem;
  heavenStems: Stem[];
  stars: QimenStar[];
  door: QimenDoor | null;
  deity: QimenDeity | null;
  kongWang: boolean;
  yiMa: boolean;
  /** Door element controls palace element (门迫). */
  menPo: boolean;
  /** Heaven stems sitting in their punishment palace (六仪击刑). */
  jiXing: Stem[];
}

export interface QimenPlate extends Omit<Placement, "stars" | "heavenStems" | "doors" | "deities"> {
  dun: PlateParams["dun"];
  ju: number;
  layout: LayoutConfig["qimen_layout"];
  /** The pillar that leads the chart: the hour pillar, or the year pillar on a yearly chart. */
  hourPillar: Pillar;
  xunShou: { hanzi: string; hiddenYi: Stem };
  voidBasis: MarkerBasis;
  horseBasis: MarkerBasis;
  kongWang: [Branch, Branch];
  horse: Branch;
  horsePalace: PalaceNumber;
  palaces: Record<PalaceNumber, QimenPalace>;
}

/** Tian Yi: the home star of the palace where Zhi Fu lands, located on the current heaven plate. */
export function tianYi(plate: QimenPlate): { star: QimenStar; palace: PalaceNumber } {
  const star = starWithHome(plate.zhiFuPalace);
  const palace = PALACES.find((p) => plate.palaces[p].stars.includes(star));
  if (!palace) throw new Error(`Tian Yi star ${star} is missing from the plate`);
  return { star, palace };
}

/** Build the plate from Dun, Ju and hour (no clock, no tyme4ts time lookups). */
export function buildPlate(params: PlateParams): QimenPlate {
  const placement = params.config.qimen_layout === "fei_pan" ? feiPan(params) : zhuanPan(params);
  const earth = earthPlate(params.dun, params.ju);
  const hourPillar = pillarFromIndex(params.hourIndex);
  const xun = xunOf(params.hourIndex);
  const dayIndex = params.dayIndex;
  const chart = params.chart ?? "moment";
  const voidBasis = markerBasis(params.config.qimen_void_basis, chart);
  const horseBasis = markerBasis(params.config.qimen_horse_basis, chart);
  if ((voidBasis === "day" || horseBasis === "day") && dayIndex === undefined) {
    throw new Error("Day pillar index is required for day-based Qimen markers");
  }
  const voidIndex = voidBasis === "day" ? dayIndex! : params.hourIndex;
  const horseIndex = horseBasis === "day" ? dayIndex! : params.hourIndex;
  const kongWang = kongWangOfXun(xunOf(voidIndex));
  const kongPalaces = new Set(kongWang.map((b) => BRANCH_INFO[b].palace));
  const horse = horseOf(branchOfIndex(horseIndex));
  const horsePalace = BRANCH_INFO[horse].palace;

  const palaces = {} as Record<PalaceNumber, QimenPalace>;
  for (const p of PALACES) {
    const door = placement.doors[p];
    const heavenStems = placement.heavenStems[p];
    const palaceEl = PALACE_INFO[p].element;
    palaces[p] = {
      palace: p,
      earthStem: earth[p],
      heavenStems,
      stars: placement.stars[p],
      door,
      deity: placement.deities[p],
      kongWang: kongPalaces.has(p),
      yiMa: horsePalace === p,
      menPo: door !== null && ELEMENT_INFO[QIMEN_DOOR_INFO[door].element].controls === palaceEl,
      jiXing: heavenStems.filter((s) => JI_XING_PALACE[s] === p),
    };
  }

  return {
    zhiFuStar: placement.zhiFuStar,
    zhiShiDoor: placement.zhiShiDoor,
    zhiFuPalace: placement.zhiFuPalace,
    zhiShiPalace: placement.zhiShiPalace,
    leadPalace: placement.leadPalace,
    borrowPalace: placement.borrowPalace,
    starFuYin: placement.starFuYin,
    starFanYin: placement.starFanYin,
    doorFuYin: placement.doorFuYin,
    doorFanYin: placement.doorFanYin,
    dun: params.dun,
    ju: params.ju,
    layout: params.config.qimen_layout,
    hourPillar,
    voidBasis,
    horseBasis,
    xunShou: { hanzi: pillarFromIndex(xun * 10).hanzi, hiddenYi: XUN_YI[xun]! },
    kongWang,
    horse,
    horsePalace,
    palaces,
  };
}

// ── Casting from an instant ─────────────────────────────────────────────────

export interface QimenCastInput {
  epochMs: number;
  zone: string;
  longitude: number | null;
  config: SchoolConfig;
  /** Pass "birth" for a birth chart: it can change the Void and Horse pillar. Default: moment. */
  chart?: Exclude<ChartKind, "year">;
}

export interface QimenChart {
  engineVersion: string;
  epochMs: number;
  zone: string;
  config: SchoolConfig;
  pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar };
  tstOffsetMinutes: number;
  ju: JuResult;
  plate: QimenPlate;
}

export function castQimen(input: QimenCastInput): QimenChart {
  const p = computePillars({
    epochMs: input.epochMs, zone: input.zone, longitude: input.longitude, timeKnown: true, config: input.config,
  });
  if (!p.hour) throw new Error("Qimen needs an hour pillar");
  const ju = computeJu(
    { epochMs: input.epochMs, zone: input.zone, date: p.dayHourWall, dayIndex: p.day.index },
    input.config.qimen_ju_method,
  );
  const plate = buildPlate({ dun: ju.dun, ju: ju.ju, hourIndex: p.hour.index, dayIndex: p.day.index, config: input.config, chart: input.chart });
  return {
    engineVersion: ENGINE_VERSION,
    epochMs: input.epochMs,
    zone: input.zone,
    config: input.config,
    pillars: { year: p.year, month: p.month, day: p.day, hour: p.hour },
    tstOffsetMinutes: p.tstOffsetMinutes,
    ju,
    plate,
  };
}

// ── Intent analysis (§4.8–4.9) ──────────────────────────────────────────────

export type ZhuKe = "host_advantage" | "guest_advantage" | "host_supports_guest" | "guest_supports_host" | "balanced";

export interface QimenIntentAnalysis {
  intent: Intent;
  selfPalace: PalaceNumber;
  matterPalace: PalaceNumber;
  secondaryPalaces: PalaceNumber[];
  zhuKe: ZhuKe;
  signal: "green" | "red";
  /** Why the signal is red (empty when green). */
  reasons: (Formation | "not_san_ji_men" | "no_door")[];
  formations: Formation[];
  /** Copy token: first formation by priority, or null. */
  formation: Formation | null;
}

function palaceWith(plate: QimenPlate, pred: (p: QimenPalace) => boolean): PalaceNumber | null {
  return PALACES.find((p) => pred(plate.palaces[p])) ?? null;
}

/** Locate the day stem on the heaven plate; 甲 uses its hidden 六仪 stem. */
export function dayStemPalace(plate: QimenPlate, dayIndex: number): { stem: Stem; plateStem: Stem; palace: PalaceNumber } {
  const stem = stemOfIndex(dayIndex);
  const plateStem = stem === "jia" ? XUN_YI[xunOf(dayIndex)]! : stem;
  const palace = palaceWith(plate, (p) => p.heavenStems.includes(plateStem));
  if (palace === null) throw new Error(`Cannot locate day stem ${stem} on Qimen plate`);
  return { stem, plateStem, palace };
}

function locate(plate: QimenPlate, sym: QimenSymbol): PalaceNumber | null {
  switch (sym.kind) {
    case "door": return palaceWith(plate, (p) => p.door === sym.id);
    case "deity": return palaceWith(plate, (p) => p.deity === sym.id);
    case "star": return palaceWith(plate, (p) => p.stars.includes(sym.id));
    case "heaven_stem": return palaceWith(plate, (p) => p.heavenStems.includes(sym.id));
    case "yi_ma": return plate.horsePalace;
    case "zhi_shi": return plate.zhiShiPalace;
    case "hour_stem": {
      const { targetStem } = hourFacts(plate.hourPillar.index);
      return palaceWith(plate, (p) => p.heavenStems.includes(targetStem));
    }
  }
}

/**
 * Which side an hour favours by its stem (五阳时利为客, 五阴时利为主): 甲乙丙丁戊 the guest, who moves first; 己庚辛壬癸 the host, who responds.
 * The "five yang" are the first five stems, not the yang-polarity ones. VERIFY: V2.16
 */
export const hourFavours = (hourStem: Stem): "guest" | "host" => (STEMS.indexOf(hourStem) < 5 ? "guest" : "host");

function zhuKeOf(host: Element, guest: Element): ZhuKe {
  if (host === guest) return "balanced";
  if (ELEMENT_INFO[host].controls === guest) return "host_advantage";
  if (ELEMENT_INFO[guest].controls === host) return "guest_advantage";
  if (ELEMENT_INFO[host].produces === guest) return "host_supports_guest";
  return "guest_supports_host";
}

/**
 * Yong Shen palaces, Host/Guest and the Qimen green/red signal for an intent.
 * `dayIndex` is the sixty-cycle index of the querent's day pillar (the chart's day).
 * VERIFY: V2.5 (green rule).
 */
export function analyseIntent(plate: QimenPlate, intent: Intent, dayIndex: number): QimenIntentAnalysis {
  const info = INTENT_INFO[intent];
  const selfPalace = dayStemPalace(plate, dayIndex).palace;
  const matterPalace = locate(plate, info.qimenPrimary);
  if (matterPalace === null) throw new Error(`Cannot locate Yong Shen for ${intent}`);
  const secondaryPalaces = [...new Set(info.qimenSecondary.map((s) => locate(plate, s)).filter((p): p is PalaceNumber => p !== null))];

  const m = plate.palaces[matterPalace];
  const guest = m.heavenStems[0];
  const zhuKe = guest ? zhuKeOf(STEM_INFO[m.earthStem].element, STEM_INFO[guest].element) : "balanced";

  const formations: Formation[] = [];
  if (plate.starFanYin) formations.push("fan_yin");
  if (plate.starFuYin) formations.push("fu_yin");
  if (m.jiXing.length > 0) formations.push("ji_xing");
  if (m.menPo) formations.push("men_po");
  if (m.kongWang) formations.push("kong_wang");

  const reasons: QimenIntentAnalysis["reasons"] = [...formations];
  if (m.door === null) reasons.push("no_door");
  else if (!SAN_JI_MEN.includes(m.door)) reasons.push("not_san_ji_men");

  return {
    intent, selfPalace, matterPalace, secondaryPalaces, zhuKe,
    signal: reasons.length === 0 ? "green" : "red",
    reasons,
    formations,
    formation: formations[0] ?? null,
  };
}
