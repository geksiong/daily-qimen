/** Advisor's answer for one moment (UI_UX §3.5): is it a good one, who should move first, and which way to face. Judges nothing new. */
import { HAS_OTHER_SIDE, INTENT_PLAN, LEAD_COPY } from "@/content/dayAnswerCopy";
import { QIMEN_REASON_PLAIN, TOPIC_PLAIN } from "@/content/qimenAnswerCopy";
import type { Stem } from "@/engine/glossary";
import { hourFavours, type QimenIntentAnalysis } from "@/engine/qimenEngine";
import type { ReasonMark } from "./dayAnswer";

export interface QimenAnswer {
  good: boolean;
  headline: string;
  why: { mark: ReasonMark; text: string }[];
  do: string;
  avoid: string;
}

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export function qimenAnswer(a: QimenIntentAnalysis, hourStem: Stem): QimenAnswer {
  const good = a.signal === "green", plan = INTENT_PLAN[a.intent], lead = LEAD_COPY[hourFavours(hourStem)];
  const why: QimenAnswer["why"] = good
    ? [{ mark: "yes", text: "Your topic sits with one of the three most helpful signs, and nothing stands in its way." }]
    : a.reasons.map((r) => ({ mark: "no", text: QIMEN_REASON_PLAIN[r] }));
  // Timing must never argue against medical care that is needed or already arranged.
  if (a.intent === "medical") return {
    good, why, headline: good ? `A good moment for ${TOPIC_PLAIN.medical}` : "Not the strongest moment, but keep any appointment you have",
    do: `${cap(plan.prepare)}.`, avoid: `${cap(plan.hold)}.`,
  };
  const how = HAS_OTHER_SIDE.includes(a.intent) ? lead.with : lead.alone;
  return {
    good, headline: `${good ? "A good" : "Not a strong"} moment for ${TOPIC_PLAIN[a.intent]}`,
    why: [...why, { mark: "partly", text: lead.sign }],
    do: good ? `${cap(plan.act)}. ${cap(how)}.` : `${cap(plan.prepare)}. If it cannot wait, ${how}, and keep commitments open.`,
    avoid: good ? "Drifting into other matters." : `${cap(plan.hold)}, unless it cannot wait.`,
  };
}
