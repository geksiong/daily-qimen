/**
 * What to do with a chosen date, by its day officer. The app's own wording, built on the officer meanings in the glossary.
 * Shown only: it never affects a day's score or signal. Each line must still make sense when the officer does not favour
 * the chosen intent, so none of them promises a result or says to cancel the task. VERIFY: V6.5
 */
import type { Officer } from "@/engine/glossary";
import type { Intent } from "@/engine/intents";

export const OFFICER_ACTION: Record<Officer, string> = {
  jian: "Set the direction: agree the goal, the first step and who does what.",
  chu: "Clear the way: settle something outstanding, or drop what you no longer need.",
  man: "Round something off and mark the progress, but stop before you overcommit.",
  ping: "Even things out: compare terms, share the work fairly and settle small differences.",
  ding_officer: "Make it last: confirm the details, write them down and set a routine.",
  zhi_officer: "Pick one task, hold on to it and follow it through.",
  po: "End or take apart what is finished with, and leave new beginnings for another day.",
  wei_officer: "Go step by step: check the details and have a fallback ready.",
  cheng: "Take the main step you have prepared for, and aim to finish it.",
  shou: "Gather in: collect replies and results, and tidy up before starting more.",
  kai_officer: "Open things up: make the call, send the proposal or take the first step.",
  bi: "Keep it small and private: finish off, file away or prepare.",
};

/** Health never waits for a date, so a medical search gets this once above its results instead of a line per day. */
export const MEDICAL_NOTE = "Use these dates for a routine appointment or check-up. If something is urgent, get care now and do not wait for a date.";

export const dateAction = (officer: Officer, intent: Intent): string | null => (intent === "medical" ? null : OFFICER_ACTION[officer]);
