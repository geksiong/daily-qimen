import type { QimenDoor } from "@/engine/glossary";

/** Life-topic labels shown beside each door on the reference birth chart. */
export const QIMEN_LIFE_TOPICS: Record<QimenDoor, readonly { hanzi: string; english: string }[]> = {
  sheng: [{ hanzi: "财帛", english: "Finances" }],
  shang: [{ hanzi: "地位", english: "Status" }, { hanzi: "教育", english: "Education" }, { hanzi: "婚姻", english: "Marriage" }],
  du: [{ hanzi: "智慧", english: "Wisdom" }, { hanzi: "母亲", english: "Mother" }, { hanzi: "迁移", english: "Travel and relocation" }],
  xiu: [{ hanzi: "家庭", english: "Family" }, { hanzi: "元辰", english: "Inner self" }],
  jing_view: [{ hanzi: "形象", english: "Image" }, { hanzi: "健康", english: "Health" }, { hanzi: "因果", english: "Cause and effect" }],
  kai: [{ hanzi: "事业", english: "Career" }, { hanzi: "兄弟", english: "Siblings" }],
  jing_fear: [{ hanzi: "心灵", english: "Spirit" }, { hanzi: "父母", english: "Parents" }, { hanzi: "子女", english: "Children" }],
  si_door: [{ hanzi: "田宅", english: "Home and property" }, { hanzi: "父亲", english: "Father" }],
};
