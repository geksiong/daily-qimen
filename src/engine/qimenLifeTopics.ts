import type { PalaceNumber, QimenDoor } from "./glossary";
import { dayStemPalace, type QimenChart } from "./qimenEngine";

export interface LifeTopic {
  hanzi: string;
  english: string;
  /** What places the topic in its palace. */
  basis: string;
}

/** Each door's own topic, constant across the sample birth charts. */
export const DOOR_LIFE_TOPIC: Record<QimenDoor, Omit<LifeTopic, "basis">> = {
  xiu: { hanzi: "家庭", english: "Family" },
  sheng: { hanzi: "财帛", english: "Finances" },
  shang: { hanzi: "地位", english: "Status" },
  du: { hanzi: "智慧", english: "Wisdom" },
  jing_view: { hanzi: "形象", english: "Image" },
  si_door: { hanzi: "田宅", english: "Home and property" },
  jing_fear: { hanzi: "心灵", english: "Spirit" },
  kai: { hanzi: "事业", english: "Career" },
};

type PlacedTopic = LifeTopic & { palace: (chart: QimenChart) => PalaceNumber | undefined };
const PALACES: readonly PalaceNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const find = ({ plate }: QimenChart, test: (cell: QimenChart["plate"]["palaces"][PalaceNumber]) => boolean) => PALACES.find((p) => test(plate.palaces[p]));
// dayStemPalace locates any pillar's stem on the heaven plate from its sixty-cycle index.
const pillarStem = (pillar: "year" | "month" | "hour") => (chart: QimenChart) => dayStemPalace(chart.plate, chart.pillars[pillar].index).palace;

/**
 * Topics that follow a chart item, in the order the samples print them. Inferred from nine birth charts.
 * 元辰 also appears in the samples but is left out because its rule is unknown.
 */
export const PLACED_LIFE_TOPICS: readonly PlacedTopic[] = [
  // VERIFY: V3.13 — printed in two samples only, where 太阴 and 值符 share these palaces.
  { hanzi: "母亲", english: "Mother", basis: "palace 2 (坤)", palace: () => 2 },
  { hanzi: "父亲", english: "Father", basis: "palace 6 (乾)", palace: () => 6 },
  { hanzi: "健康", english: "Health", basis: "天芮 star", palace: (chart) => find(chart, (cell) => cell.stars.includes("rui")) },
  { hanzi: "教育", english: "Education", basis: "天辅 star", palace: (chart) => find(chart, (cell) => cell.stars.includes("fu_star")) },
  { hanzi: "婚姻", english: "Marriage", basis: "六合 deity", palace: (chart) => find(chart, (cell) => cell.deity === "liu_he") },
  { hanzi: "因果", english: "Cause and effect", basis: "lead palace (旬首)", palace: (chart) => chart.plate.leadPalace },
  { hanzi: "迁移", english: "Travel and relocation", basis: "Travelling Horse (驿马)", palace: (chart) => chart.plate.horsePalace },
  { hanzi: "父母", english: "Parents", basis: "year stem on the heaven plate", palace: pillarStem("year") },
  { hanzi: "兄弟", english: "Siblings", basis: "month stem on the heaven plate", palace: pillarStem("month") },
  { hanzi: "子女", english: "Children", basis: "hour stem on the heaven plate", palace: pillarStem("hour") },
];

/** Life topics per palace for a birth chart: the door's own topic first, then those that follow other items. */
export function qimenLifeTopics(chart: QimenChart): Record<PalaceNumber, LifeTopic[]> {
  const placed = PLACED_LIFE_TOPICS.map(({ palace, ...topic }) => ({ topic, palace: palace(chart) }));
  return Object.fromEntries(PALACES.map((p) => {
    const door = chart.plate.palaces[p].door;
    return [p, [
      ...(door ? [{ ...DOOR_LIFE_TOPIC[door], basis: "door" }] : []),
      ...placed.filter((item) => item.palace === p).map((item) => item.topic),
    ]];
  })) as Record<PalaceNumber, LifeTopic[]>;
}
