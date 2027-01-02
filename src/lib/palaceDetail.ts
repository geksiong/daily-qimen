/** Everything the full plate shows in one palace, in words (UI_UX §3.6). Replaces hover text, which touch screens cannot reach. */
import { BRANCH_INFO, BRANCHES, ELEMENT_INFO, PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import { hourlyFlyingStars } from "@/engine/hourlyFlyingStars";
import { qimenAgeRanges } from "@/engine/qimenAgeRanges";
import { battleTitle } from "@/engine/qimenBattleTitles";
import { qimenCellAnnotations } from "@/engine/qimenCellAnnotations";
import { starWithHome } from "@/engine/qimenCommon";
import { dayStemPalace, type QimenChart } from "@/engine/qimenEngine";
import { qimenHexagram, qimenMovingLine } from "@/engine/qimenHexagrams";
import { qimenLifeTopics } from "@/engine/qimenLifeTopics";
import { starVitality } from "@/engine/qimenStarVitality";
import { STEM_PAIR_MARKER_GLYPH, STEM_PAIR_MARKER_MEANING, stemPairMarker } from "@/engine/qimenStemPairMarkers";
import { stemVitality } from "@/engine/qimenStemVitality";
import type { QimenYearChart } from "@/engine/qimenYear";

/** Outer plate (外盘) palaces, marked with a grey corner on the plate. */
export const OUTER_PLATE_PALACES = {
  yang: new Set<PalaceNumber>([9, 2, 7, 6]),
  yin: new Set<PalaceNumber>([1, 8, 3, 4]),
};
/** Palaces as drawn, south at the top. */
export const PALACE_LAYOUT: readonly PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const PALACES: PalaceNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface PalaceFact { hanzi: string; english: string; text: string }
/** `core`: the symbols themselves. `marks`: conditions on this palace. `extras`: the smaller annotations. */
export interface PalaceDetail { title: string; branches: string; core: PalaceFact[]; marks: PalaceFact[]; extras: PalaceFact[] }

/** A yearly chart has no month, day or hour pillar, and its plate leaves out the extra marks, so they are left out here too. */
export function palaceDetail(chart: QimenChart | QimenYearChart, p: PalaceNumber, source: "birth" | "moment" | "year"): PalaceDetail {
  const timed = "hour" in chart.pillars ? chart as QimenChart : null;
  const { plate } = chart, cell = plate.palaces[p], info = PALACE_INFO[p];
  const core: PalaceFact[] = [], marks: PalaceFact[] = [], extras: PalaceFact[] = [];
  const stem = (s: keyof typeof STEM_INFO) => `${STEM_INFO[s].hanzi} ${STEM_INFO[s].english}`;

  // ── Symbols ──
  const lead = cell.heavenStems[0] ?? (p === 5 ? cell.earthStem : undefined);
  const strength = lead && timed && stemVitality(lead, timed.pillars.month.branch, p);
  core.push({ hanzi: "天盘", english: "Heaven stem", text: lead
    ? `${(cell.heavenStems.length ? cell.heavenStems : [lead]).map(stem).join(" and ")}.${strength ? ` ${STEM_INFO[lead].hanzi} strength ${strength.dots} of 5 (month ${strength.monthScore}, palace ${strength.palaceScore}).` : ""}` : "None." });
  core.push({ hanzi: "地盘", english: "Earth stem", text: `${stem(cell.earthStem)}.` });
  const door = cell.door && QIMEN_DOOR_INFO[cell.door];
  core.push({ hanzi: "门", english: "Door", text: door ? `${door.hanzi} ${door.english}, ${door.class}. ${door.meaning}` : "None in this palace." });
  const ruiPalace = PALACES.find((x) => plate.palaces[x].stars.includes("rui"));
  const vitality = timed && cell.stars[0] && ruiPalace ? starVitality(cell.stars[0], p, ruiPalace) : null;
  core.push({ hanzi: "星", english: "Star", text: cell.stars.length
    ? `${cell.stars.map((s) => `${QIMEN_STAR_INFO[s].hanzi} ${QIMEN_STAR_INFO[s].english} (${ELEMENT_INFO[QIMEN_STAR_INFO[s].element].english}, home palace ${QIMEN_STAR_INFO[s].home})`).join(" and ")}.${vitality ? ` Strength ${vitality.dots} of 5 (${vitality.state}).` : ""}` : "None in this palace." });
  const deity = cell.deity && QIMEN_DEITY_INFO[cell.deity];
  core.push({ hanzi: "神", english: "Deity", text: deity ? `${deity.hanzi} ${deity.english}. ${deity.meaning ?? ""}`.trim() : "None in this palace." });

  // ── Conditions ──
  const voids = plate.kongWang.filter((b) => BRANCH_INFO[b].palace === p);
  if (voids.length) {
    const present = new Set(Object.values(chart.pillars).map((x) => x.branch)), filled = voids.filter((b) => present.has(b));
    marks.push({ hanzi: "空亡", english: "Void", text: `${voids.map((b) => BRANCH_INFO[b].hanzi).join(" ")}, from the ${plate.voidBasis} pillar.${filled.length ? ` ${filled.map((b) => BRANCH_INFO[b].hanzi).join(" ")} is also in a chart pillar, which fills it.` : ""}` });
  }
  if (cell.yiMa) marks.push({ hanzi: "驿马", english: "Travelling Horse", text: `${BRANCH_INFO[plate.horse].hanzi}, from the ${plate.horseBasis} pillar. Movement.` });
  if (cell.menPo && door) marks.push({ hanzi: "门迫", english: "Door oppression", text: `The door's ${ELEMENT_INFO[door.element].english} controls the palace's ${ELEMENT_INFO[info.element].english}.` });
  if (cell.jiXing.length) marks.push({ hanzi: "击刑", english: "Punishment strike", text: `${cell.jiXing.map((s) => STEM_INFO[s].hanzi).join(" ")} is punished in this palace.` });
  if (cell.heavenStems.includes(plate.xunShou.hiddenYi)) marks.push({ hanzi: "遁甲", english: "Hidden Jia", text: `${plate.xunShou.hanzi} hides under ${STEM_INFO[plate.xunShou.hiddenYi].hanzi} here.` });
  if (p === 5 && plate.layout === "zhuan_pan" && plate.borrowPalace !== null) {
    const host = QIMEN_STAR_INFO[starWithHome(plate.borrowPalace)];
    marks.push({ hanzi: `寄${host.hanzi}`, english: "Centre lodges out", text: `天禽 Bird travels with ${host.hanzi} ${host.english}.` });
  }
  if (source === "birth" && timed && dayStemPalace(plate, timed.pillars.day.index).palace === p) marks.push({ hanzi: "命宫", english: "Life Palace", text: "The birth day stem falls here on the heaven plate." });

  // ── Annotations ──
  const pair = stemPairMarker(lead, cell.earthStem);
  if (lead && timed) extras.push({ hanzi: "十干克应", english: "Stem pair", text: `${STEM_INFO[lead].hanzi} over ${STEM_INFO[cell.earthStem].hanzi}: ${pair === "unknown" ? "" : `${STEM_PAIR_MARKER_GLYPH[pair]} `}${STEM_PAIR_MARKER_MEANING[pair]}.`.replace(/\.\.$/, ".") });
  const star9 = timed && hourlyFlyingStars(timed.pillars.day.branch, timed.pillars.hour.branch, chart.ju.dun)[p];
  if (source === "moment") {
    const named = qimenCellAnnotations(plate, p).map((a) => a.hanzi);
    if (named.length) extras.push({ hanzi: "格局", english: "Patterns", text: `${named.join("、")}.` });
    const battle = battleTitle(lead, cell.earthStem);
    if (battle) extras.push({ hanzi: "百战奇略", english: "Battle title", text: `${battle.hanzi} ${battle.english}, chapter ${battle.chapter}.` });
    extras.push({ hanzi: "流时飞星", english: "Hourly flying star", text: `${star9}.` });
  }
  if (p !== 5 && star9 !== null) {
    const hexagram = qimenHexagram(cell.stars[0] ?? null, cell.door), moving = qimenMovingLine(cell.stars[0] ?? null, cell.door, star9);
    extras.push({ hanzi: "卦", english: "Hexagram", text: hexagram
      ? `${hexagram.name} (${hexagram.number}), ${hexagram.jiaZi}.${moving ? ` Line ${moving.line} moves, changing to ${moving.changed.name} (${moving.changed.number}).` : ""}` : "None: no door, or 天禽 leads this palace." });
  }
  if (p !== 5 && timed) {
    extras.push({ hanzi: OUTER_PLATE_PALACES[chart.ju.dun].has(p) ? "外盘" : "内盘", english: OUTER_PLATE_PALACES[chart.ju.dun].has(p) ? "Outer plate" : "Inner plate", text: OUTER_PLATE_PALACES[chart.ju.dun].has(p) ? "Far and slow." : "Near and quick." });
  }
  if (source === "birth" && timed) {
    for (const t of qimenLifeTopics(timed)[p]) extras.push({ hanzi: t.hanzi, english: t.english, text: `Placed by the ${t.basis}.` });
    const ages = qimenAgeRanges(chart.pillars.year.branch)[p];
    if (ages) extras.push({ hanzi: "大限", english: "Ages", text: `${ages.start} to ${ages.end}, by nominal age.` });
  }
  return {
    title: `${info.hanzi}${p} ${info.direction === "C" ? "Centre" : info.direction} · ${ELEMENT_INFO[info.element].english}`,
    branches: BRANCHES.filter((b) => BRANCH_INFO[b].palace === p).map((b) => BRANCH_INFO[b].hanzi).join(" "),
    core, marks, extras,
  };
}
