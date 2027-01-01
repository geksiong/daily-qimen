/**
 * Plain wording for Advisor's answer on Today (UI_UX §3.1). The app's own wording: no technical terms (the Chinese ones are added beside it, §0.6), no promised
 * results, and nothing that suggests delaying medical care. VERIFY: V6.7
 */
import type { QimenDoor } from "@/engine/glossary";
import type { Intent } from "@/engine/intents";

/** `act` and `prepare` read as instructions; `hold` reads after "Avoid". */
export const INTENT_PLAN: Record<Intent, { act: string; prepare: string; hold: string }> = {
  career: { act: "apply, interview or ask for what you want", prepare: "polish your application and rehearse what you will say", hold: "accepting, resigning or pressing for an answer" },
  launch: { act: "open, launch or announce", prepare: "test everything and finish your checklist", hold: "a public launch or big announcement" },
  contract: { act: "agree terms and sign", prepare: "read the terms and list your questions", hold: "signing anything you cannot undo" },
  negotiation: { act: "make your offer or ask for the sale", prepare: "gather your facts and set your limits", hold: "giving a final price or an ultimatum" },
  relationship: { act: "reach out, meet or have the talk", prepare: "think through what you want to say", hold: "big promises or heated conversations" },
  travel: { act: "set off, book or move", prepare: "check your route, papers and bookings", hold: "trips or moves that can wait" },
  medical: { act: "go to a routine appointment or check-up", prepare: "gather your records and write down your questions", hold: "putting off care you need" },
  release: { act: "clear out, cancel or bring something to a close", prepare: "list what can go and sort it", hold: "ending something you cannot undo" },
  general: { act: "take the step that matters most", prepare: "plan, tidy up and finish what is open", hold: "big commitments you cannot undo" },
};

/** The day itself, whatever the hour. `good` is worded by the time left (dayAnswer.ts). */
export type DayKind = "good" | "release" | "gentle" | "quiet" | "rest";

export const DAY_KIND_COPY: Record<Exclude<DayKind, "good">, { headline: string }> = {
  release: { headline: "A day for clearing out" },
  gentle: { headline: "Take it gently today" },
  quiet: { headline: "Better for quiet work" },
  rest: { headline: "Rest and finish things off" },
};

/** The three lucky doors in plain words. Reads before "sits with your topic". */
export const DOOR_SIGN: Partial<Record<QimenDoor, string>> = { kai: "The sign of opening", xiu: "The sign of rest and ease", sheng: "The sign of growth" };

/** When the time is fixed: what the hour favours (V2.16), then this app's reading of it. `with` is for topics with another side. */
export const LEAD_COPY = {
  guest: { sign: "This hour favours making the first move.", with: "say what you want early", alone: "start promptly rather than wait for others" },
  host: { sign: "This hour favours responding over making the first move.", with: "let the other side speak first, then answer", alone: "let others go first, then act on what you see" },
} as const;
export const HAS_OTHER_SIDE: readonly Intent[] = ["career", "contract", "negotiation", "relationship"];
