/** Plain wording for Advisor's Qimen answer (UI_UX §3.5). The app's own: no terms, and no promised results. VERIFY: V6.8 */
import type { Intent } from "@/engine/intents";
import type { QimenIntentAnalysis } from "@/engine/qimenEngine";

/** Reads after "A good moment for". */
export const TOPIC_PLAIN: Record<Intent, string> = {
  general: "taking a step", career: "a career step", launch: "a launch or opening", contract: "signing", negotiation: "a negotiation or sale",
  relationship: "a relationship matter", travel: "travel or a move", medical: "a routine appointment", release: "letting something go",
};

export const QIMEN_REASON_PLAIN: Record<QimenIntentAnalysis["reasons"][number], string> = {
  not_san_ji_men: "Your topic does not sit with one of the three most helpful signs.",
  no_door: "Your topic sits where there is no clear opening.",
  kong_wang: "Your topic sits in an empty spot, traditionally a sign that something is not ready yet.",
  men_po: "There is pressure around your topic.",
  ji_xing: "There is friction around your topic.",
  fan_yin: "The whole pattern is turned around, traditionally a sign of back and forth.",
  fu_yin: "The whole pattern is standing still, traditionally a sign of slow movement.",
};

export const QIMEN_MEDICAL_NOTE = "Use this for a routine appointment or check-up only. If something is urgent, get care now and do not wait for a better moment.";
