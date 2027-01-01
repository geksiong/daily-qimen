/** Advisor's answer for one moment (UI_UX §3.5): is it a good one, who should move first, and which way to face. Judges nothing new. */
import { HAS_OTHER_SIDE, INTENT_PLAN, LEAD_COPY } from "@/content/dayAnswerCopy";
import { QIMEN_REASON_PLAIN, TOPIC_PLAIN } from "@/content/qimenAnswerCopy";
import { HOUR_FAVOURS } from "@/content/zhuKeCopy";
import type { Stem } from "@/engine/glossary";
import { hourFavours, type QimenIntentAnalysis } from "@/engine/qimenEngine";
import type { ReasonMark } from "./dayAnswer";
import { FORMATION_LABEL } from "./format";

export interface QimenAnswer {
  good: boolean;
  headline: string;
  /** `zh`: the original terms behind the line. */
  why: { mark: ReasonMark; text: string; zh: string[] }[];
  do: string;
  avoid: string;
}

/** The original term for a Qimen reason. */
export const qimenReasonZh = (r: QimenIntentAnalysis["reasons"][number]): string => (r === "not_san_ji_men" ? "非三吉门" : r === "no_door" ? "无门" : FORMATION_LABEL[r].hanzi);

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export function qimenAnswer(a: QimenIntentAnalysis, hourStem: Stem): QimenAnswer {
  const good = a.signal === "green", plan = INTENT_PLAN[a.intent], lead = LEAD_COPY[hourFavours(hourStem)];
  const why: QimenAnswer["why"] = good
    ? [{ mark: "yes", text: "Your topic sits with one of the three most helpful signs, and nothing stands in its way.", zh: ["三吉门"] }]
    : a.reasons.map((r) => ({ mark: "no", text: QIMEN_REASON_PLAIN[r], zh: [qimenReasonZh(r)] }));
  // Timing must never argue against medical care that is needed or already arranged.
  if (a.intent === "medical") return {
    good, why, headline: good ? `A good moment for ${TOPIC_PLAIN.medical}` : "Not the strongest moment, but keep any appointment you have",
    do: `${cap(plan.prepare)}.`, avoid: `${cap(plan.hold)}.`,
  };
  const how = HAS_OTHER_SIDE.includes(a.intent) ? lead.with : lead.alone;
  return {
    good, headline: `${good ? "A good" : "Not a strong"} moment for ${TOPIC_PLAIN[a.intent]}`,
    why: [...why, { mark: "partly", text: lead.sign, zh: [HOUR_FAVOURS[hourFavours(hourStem)].hanzi] }],
    do: good ? `${cap(plan.act)}. ${cap(how)}.` : `${cap(plan.prepare)}. If it cannot wait, ${how}, and keep commitments open.`,
    avoid: good ? "Drifting into other matters." : `${cap(plan.hold)}, unless it cannot wait.`,
  };
}
