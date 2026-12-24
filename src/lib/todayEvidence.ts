/**
 * Today's evidence in the order a practitioner weighs it (UI_UX §3.2): almanac, the day against the chart, the hour, then Qimen.
 * Every row says whether the app counted it, so a reader can disagree with the weighing. Adds no judgement of its own.
 */
import { INTERACTION_TEXT, POSITIVE_INTERACTIONS, SLOT_LABEL } from "@/content/interactionCopy";
import { STAR_COPY } from "@/content/annualForecastCopy";
import { HOUR_FAVOURS, ZHU_KE } from "@/content/zhuKeCopy";
import type { Effect } from "@/engine/annualForecast";
import { findInteractions, SLOTS, type PillarRef } from "@/engine/baziEngine";
import {
  BRANCH_INFO, ELEMENT_INFO, OFFICER_INFO, PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, TEN_GOD_INFO, TWELVE_GOD_INFO,
  type Element, type PalaceNumber, type Stem,
} from "@/engine/glossary";
import { INTENT_INFO, type Intent } from "@/engine/intents";
import { hourFavours, type QimenIntentAnalysis, type QimenPlate } from "@/engine/qimenEngine";
import type { Natal } from "@/engine/natal";
import type { SchoolConfig } from "@/engine/schoolConfig";
import type { TodayModel } from "@/engine/today";
import { officerGreen } from "@/engine/tongShuEngine";
import { FORMATION_LABEL, symbolText } from "./format";

/**
 * `reading`: decides the app's reading. `hour`: counts only towards the hour's ✓ ~ ✕ mark. `reference`: shown, never counted.
 * `debated`: schools differ, and this app does not count it here.
 */
export type EvidenceWeight = "reading" | "hour" | "reference" | "debated";
export const EVIDENCE_GROUPS = [
  { id: "almanac", hanzi: "通书", english: "Almanac" }, { id: "chart", hanzi: "八字", english: "The day against your chart" },
  { id: "hour", hanzi: "时辰", english: "The hour" }, { id: "qimen", hanzi: "奇门", english: "Qimen this hour" },
] as const;
export type EvidenceGroup = (typeof EVIDENCE_GROUPS)[number]["id"];

export interface EvidenceRow<G extends string = string> {
  id: string;
  group: G;
  hanzi: string;
  english: string;
  finding: string;
  effect: Effect;
  weight: EvidenceWeight;
  /** Pillar keys (`natal.day`, `transit.year`…) and palaces this row is about. */
  pillars: string[];
  palaces: PalaceNumber[];
}

const palaceName = (p: PalaceNumber) => `${PALACE_INFO[p].hanzi}${p} ${PALACE_INFO[p].direction}`;

export function todayEvidence(m: TodayModel, natal: Natal, intent: Intent, config: Pick<SchoolConfig, "tong_shu_day_signal">): EvidenceRow<EvidenceGroup>[] {
  const rows: EvidenceRow<EvidenceGroup>[] = [];
  const add = (group: EvidenceGroup, id: string, hanzi: string, english: string, finding: string, effect: Effect, weight: EvidenceWeight, on: { pillars?: string[]; palaces?: PalaceNumber[] } = {}) =>
    rows.push({ id, group, hanzi, english, finding, effect, weight, pillars: on.pillars ?? [], palaces: on.palaces ?? [] });
  // On a 除 or 破 day a release intent is decided by the officer alone (DOMAIN §5.3 step 1).
  const released = m.resolution.state === "constructive_release";
  const counted = (yes: boolean): EvidenceWeight => (yes && !released ? "reading" : "reference");
  const favourable = natal.analysis.yongShen.favourable;
  const lean = (e: Element): Effect => (favourable.includes(e) ? 1 : natal.analysis.yongShen.unfavourable.includes(e) ? -1 : 0);
  const leanWord = (e: Element) => ({ 1: "favourable", 0: "neither favourable nor unfavourable", [-1]: "unfavourable" })[lean(e)];

  // ── Almanac ──
  const a = m.almanac, basis = config.tong_shu_day_signal;
  const officer = OFFICER_INFO[a.officer], god = TWELVE_GOD_INFO[a.twelveGod];
  const suits = INTENT_INFO[intent].favouredOfficers.includes(a.officer);
  const officerOk = released || officerGreen(a.officer, intent);
  add("almanac", "officer", "建除", "Day officer", `${officer.hanzi} ${officer.english}${suits ? ", favoured for this matter" : ""}. ${officer.meaning}`,
    officerOk ? 1 : -1, released ? "reading" : counted(basis !== "twelve_god"), { pillars: ["transit.month", "transit.day"] });
  add("almanac", "day_path", a.huangDao ? "黄道" : "黑道", a.huangDao ? "Yellow Path day" : "Black Path day", `${god.hanzi} ${god.english}`,
    a.huangDao ? 1 : -1, counted(basis !== "officer_verse"), { pillars: ["transit.day"] });
  if (a.siJue) add("almanac", "si_jue", "四绝", "Four Extinctions", "The eve of a new season. Overrides a favourable officer.", -1, counted(true));
  if (a.siLi) add("almanac", "si_li", "四离", "Four Separations", "The eve of a solstice or equinox. Overrides a favourable officer.", -1, counted(true));
  if (a.suiPo) add("almanac", "sui_po", "岁破", "Year Breaker", "The day opposes the year.", -1, "reference", { pillars: ["transit.year", "transit.day"] });

  // ── The day against the natal chart ──
  const { stem, branch } = a.dayPillar;
  const dayGod = TEN_GOD_INFO[m.transit.tenGod], stemEl = STEM_INFO[stem].element, branchEl = BRANCH_INFO[branch].element;
  add("chart", "day_stem", "日干", "Day stem", `${STEM_INFO[stem].hanzi} is your ${dayGod.hanzi} ${dayGod.english}. ${ELEMENT_INFO[stemEl].english} is ${leanWord(stemEl)} for you.`,
    lean(stemEl), "reference", { pillars: ["transit.day", "natal.day"] });
  add("chart", "day_branch", "日支", "Day branch", `${BRANCH_INFO[branch].hanzi} ${BRANCH_INFO[branch].animal}. ${ELEMENT_INFO[branchEl].english} is ${leanWord(branchEl)} for you.`,
    lean(branchEl), "reference", { pillars: ["transit.day"] });

  const today: PillarRef = { key: "transit.day", pillar: a.dayPillar };
  const slots = SLOTS.filter((s) => natal.pillars[s]);
  const natalRefs = slots.map((s): PillarRef => ({ key: `natal.${s}`, pillar: natal.pillars[s]! }));
  if (m.signals.bazi === "green") {
    add("chart", "no_clash", "无冲", "No counted conflict", "The day clashes with neither your day nor your year branch, and brings no punishment or harm that counts.", 1, counted(true), { pillars: ["transit.day", "natal.day", "natal.year"] });
  }
  // Pair by pair, so each contact names one natal pillar. Full groups need the whole chart and follow below.
  for (const s of slots) {
    for (const it of findInteractions([{ key: `natal.${s}`, pillar: natal.pillars[s]! }, today])) {
      if (it.type === "three_harmony") continue;
      const t = INTERACTION_TEXT[it.type];
      const isStem = it.members[0]!.part === "stem";
      const [from, to] = isStem ? [STEM_INFO[stem].hanzi, STEM_INFO[natal.pillars[s]!.stem].hanzi] : [BRANCH_INFO[branch].hanzi, BRANCH_INFO[natal.pillars[s]!.branch].hanzi];
      const strained = it.type === "punishment" || it.type === "six_harm";
      const counts = (it.type === "six_clash" && (s === "day" || s === "year")) || (strained && s === "day" && m.signals.baziReasons.includes("punish_or_harm_with_unfavourable_stem"));
      add("chart", `${it.type}_${s}`, t.hanzi, t.english, `Day ${from} with your ${SLOT_LABEL[s][1].toLowerCase()} ${isStem ? "stem" : "branch"} ${to}`,
        POSITIVE_INTERACTIONS.has(it.type) ? 0 : -1, counts ? counted(true) : strained ? "debated" : "reference", { pillars: ["transit.day", `natal.${s}`] });
    }
  }
  for (const it of findInteractions([...natalRefs, today])) {
    if ((it.type !== "three_harmony" && it.type !== "directional") || it.partial || !it.members.some((x) => x.key === "transit.day")) continue;
    const t = INTERACTION_TEXT[it.type];
    add("chart", `${it.type}_${it.element}`, t.hanzi, t.english, `The day completes a full group of ${ELEMENT_INFO[it.element!].english}, ${leanWord(it.element!)} for you.`,
      lean(it.element!), "reference", { pillars: [...new Set(it.members.map((x) => x.key))] });
  }
  if (natal.guiRen.includes(branch)) add("chart", "day_gui_ren", "贵人", "Nobleman day", `${BRANCH_INFO[branch].hanzi} is one of your Nobleman branches.`, 1, "reference", { pillars: ["transit.day", "natal.day"] });
  const star = STAR_COPY[m.yearStar];
  add("chart", "year_star", star.hanzi, star.english, `This year's main star for your ${BRANCH_INFO[natal.pillars.year.branch].animal} year branch. Background only.`, 0, "reference", { pillars: ["transit.year", "natal.year"] });

  // ── The selected hour ──
  const h = m.selected, hourBranch = h.hourPillar.branch;
  add("hour", "hour_path", h.huangDao ? "黄道" : "黑道", h.huangDao ? "Yellow Path hour" : "Black Path hour", "The hour's own Twelve God.", h.huangDao ? 1 : -1, "hour", { pillars: ["transit.hour", "transit.day"] });
  add("hour", "hour_clash", h.clashesNatalDay ? "时冲" : "无冲", h.clashesNatalDay ? "Hour clash" : "No hour clash",
    `Hour ${BRANCH_INFO[hourBranch].hanzi} ${h.clashesNatalDay ? "clashes" : "does not clash"} with your day branch ${BRANCH_INFO[natal.pillars.day.branch].hanzi}`, h.clashesNatalDay ? -1 : 1, "hour", { pillars: ["transit.hour", "natal.day"] });
  if (natal.guiRen.includes(hourBranch)) add("hour", "hour_gui_ren", "贵人", "Nobleman hour", `${BRANCH_INFO[hourBranch].hanzi} is one of your Nobleman branches.`, 1, "reference", { pillars: ["transit.hour", "natal.day"] });

  // Qimen always feeds the hour's mark; on a release day that is all it does.
  rows.push(...qimenEvidence(m.chart.plate, h.qimen, h.hourPillar.stem, released ? "hour" : "reading"));
  return rows;
}

/** Qimen evidence for one plate and matter, shared by Today and the Qimen page. */
export function qimenEvidence(plate: QimenPlate, q: QimenIntentAnalysis, hourStem: Stem, weight: EvidenceWeight): EvidenceRow<"qimen">[] {
  const rows: EvidenceRow<"qimen">[] = [];
  const add = (id: string, hanzi: string, english: string, finding: string, effect: Effect, w: EvidenceWeight, on: { pillars?: string[]; palaces?: PalaceNumber[] } = {}) =>
    rows.push({ id, group: "qimen", hanzi, english, finding, effect, weight: w, pillars: on.pillars ?? [], palaces: on.palaces ?? [] });
  const info = INTENT_INFO[q.intent];
  const matter = plate.palaces[q.matterPalace], door = matter.door && QIMEN_DOOR_INFO[matter.door];
  const lucky = !q.reasons.includes("not_san_ji_men") && !q.reasons.includes("no_door");
  add("matter_door", "用神", "Matter palace door", `${symbolText(info.qimenPrimary)} falls in ${palaceName(q.matterPalace)}, with ${door ? `${door.hanzi} ${door.english}, ${lucky ? "one of" : "not one of"} the 三吉门` : "no door"}.`,
    lucky ? 1 : -1, weight, { palaces: [q.matterPalace] });
  for (const f of q.formations) add(f, FORMATION_LABEL[f].hanzi, FORMATION_LABEL[f].english, f === "fan_yin" || f === "fu_yin" ? "Applies to the whole plate." : "In the matter palace.", -1, weight, { palaces: f === "fan_yin" || f === "fu_yin" ? [] : [q.matterPalace] });
  if (!q.formations.length) add("no_formation", "无凶格", "No adverse formation", "No void, oppression, punishment, reversal or stagnation.", 1, weight, { palaces: [q.matterPalace] });
  const star9 = matter.stars.map((s) => `${QIMEN_STAR_INFO[s].hanzi} ${QIMEN_STAR_INFO[s].english}`), deity = matter.deity && QIMEN_DEITY_INFO[matter.deity];
  if (star9.length || deity) add("matter_star_deity", "星神", "Star and deity", `${[...star9, ...(deity ? [`${deity.hanzi} ${deity.english}`] : [])].join(" · ")} in the matter palace`, 0, "reference", { palaces: [q.matterPalace] });
  const self = plate.palaces[q.selfPalace];
  add("self", "日干", "You", `${palaceName(q.selfPalace)}${self.door ? `, with ${QIMEN_DOOR_INFO[self.door].hanzi} ${QIMEN_DOOR_INFO[self.door].english}` : ""}${q.selfPalace === q.matterPalace ? ". Same palace as the matter" : ""}${self.kongWang ? ". Void" : ""}`, 0, "reference", { palaces: [q.selfPalace] });
  const favours = HOUR_FAVOURS[hourFavours(hourStem)];
  add("hour_favours", favours.hanzi, favours.english, `Hour stem ${STEM_INFO[hourStem].hanzi} ${favours.text}`, 0, "reference", { pillars: ["transit.hour"] });
  add("zhu_ke", "主客", "Host and guest by palace stems", `${ZHU_KE[q.zhuKe]} This app's extension of the classical rule.`, 0, "reference", { palaces: [q.matterPalace] });
  if (q.secondaryPalaces.length) {
    add("secondary", "次用神", "Secondary symbols", `${info.qimenSecondary.map(symbolText).join(", ")}: ${q.secondaryPalaces.map((p) => {
      const d = plate.palaces[p].door;
      return `${palaceName(p)}${d ? ` ${QIMEN_DOOR_INFO[d].hanzi}` : ""}${plate.palaces[p].kongWang ? " (void)" : ""}`;
    }).join("; ")}`, 0, "reference", { palaces: q.secondaryPalaces });
  }
  return rows;
}
