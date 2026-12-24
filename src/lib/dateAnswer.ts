/** Advisor's words for one found date (UI_UX §3.9). Restates the finder's score and judges nothing new. */
import { DAY_RULE_PLAIN } from "@/content/dateAnswerCopy";
import { TOPIC_PLAIN } from "@/content/qimenAnswerCopy";
import { SCORES, type ScoredDay, type ScoredWindow } from "@/engine/dateFinder";
import type { Intent } from "@/engine/intents";
import type { ReasonMark } from "./dayAnswer";

/** A strong time has both a Yellow Path hour and favourable Qimen. */
export const isStrongTime = (w: ScoredWindow) => w.score >= SCORES.windowHuangDaoAndQimen;

export interface DateAnswer {
  /** The day itself scores above zero. */
  goodDay: boolean;
  strongTime: boolean;
  headline: string;
  why: { mark: ReasonMark; text: string }[];
}

export function dateAnswer(d: ScoredDay, intent: Intent): DateAnswer {
  const strongTime = isStrongTime(d.windows[0]!), goodDay = d.dayScore > 0;
  return {
    goodDay, strongTime,
    headline: goodDay ? `A good date for ${TOPIC_PLAIN[intent]}, at a ${strongTime ? "strong" : "fair"} time` : `A usable date for ${TOPIC_PLAIN[intent]}`,
    why: [
      ...d.reasons.map((r) => DAY_RULE_PLAIN[r]),
      strongTime ? { mark: "yes", text: "The time is strong for this." } : { mark: "partly", text: "The time is fair, not strong." },
    ],
  };
}
