/** Advisor's words for one found date (UI_UX §3.9). Restates the finder's score and judges nothing new. */
import { DAY_RULE_PLAIN } from "@/content/dateAnswerCopy";
import { TOPIC_PLAIN } from "@/content/qimenAnswerCopy";
import { SCORES, type DayRule, type ScoredDay, type ScoredWindow } from "@/engine/dateFinder";
import { OFFICER_INFO, QIMEN_DOOR_INFO } from "@/engine/glossary";
import type { Intent } from "@/engine/intents";
import type { ReasonMark } from "./dayAnswer";
import { shiChenHanzi } from "./format";
import { qimenReasonZh } from "./qimenAnswer";

/** A strong time has both a Yellow Path hour and favourable Qimen. */
export const isStrongTime = (w: ScoredWindow) => w.score >= SCORES.windowHuangDaoAndQimen;

export interface DateAnswer {
  /** The day itself scores above zero. */
  goodDay: boolean;
  strongTime: boolean;
  headline: string;
  /** `zh`: the original terms behind the line. */
  why: { mark: ReasonMark; text: string; zh: string[] }[];
}

function ruleZh(r: DayRule, d: ScoredDay): string[] {
  switch (r) {
    case "officer_match": return [`${OFFICER_INFO[d.officer].hanzi}日`];
    case "favourable_or_gui_ren": return [...(d.support.some((s) => s !== "gui_ren") ? ["喜用"] : []), ...(d.support.includes("gui_ren") ? ["贵人"] : [])];
    case "huang_dao": return ["黄道"];
    case "hei_dao": return ["黑道"];
    case "sui_po": return ["岁破"];
  }
}

const timeZh = (w: ScoredWindow) => [
  shiChenHanzi(w.branch, w.part), w.huangDao ? "黄道" : "黑道",
  ...(w.qimenSignal === "green" ? (w.matterDoor ? [QIMEN_DOOR_INFO[w.matterDoor].hanzi] : []) : w.qimenReasons.slice(0, 1).map(qimenReasonZh)),
];

export function dateAnswer(d: ScoredDay, intent: Intent): DateAnswer {
  const strongTime = isStrongTime(d.windows[0]!), goodDay = d.dayScore > 0;
  return {
    goodDay, strongTime,
    headline: goodDay ? `A good date for ${TOPIC_PLAIN[intent]}, at a ${strongTime ? "strong" : "fair"} time` : `A usable date for ${TOPIC_PLAIN[intent]}`,
    why: [
      ...d.reasons.map((r) => ({ ...DAY_RULE_PLAIN[r], zh: ruleZh(r, d) })),
      strongTime ? { mark: "yes", text: "The time is strong for this.", zh: timeZh(d.windows[0]!) } : { mark: "partly", text: "The time is fair, not strong.", zh: timeZh(d.windows[0]!) },
    ],
  };
}
