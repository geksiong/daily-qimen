/** Signals and the banner state matrix (DOMAIN §5.2–5.3). Pure. */
import { branchesHarm, branchesPunish } from "./baziEngine";
import { STEM_INFO, type Branch, type Element, type Officer } from "./glossary";
import { INTENT_INFO, type Intent } from "./intents";
import { clashes } from "./lookupTables";
import type { Pillar } from "./tymeAdapter";

export type Signal = "green" | "red";

export const BANNER_STATES = [
  "peak_alignment", "await_window", "tactical_window_only", "personal_veto", "personal_veto_fixed",
  "stealth_progress", "quiet_personal", "damage_control", "hard_stop", "hard_stop_fixed", "constructive_release",
] as const;
export type BannerState = (typeof BANNER_STATES)[number];

export type BaziReason = "clash_day_branch" | "clash_year_branch" | "punish_or_harm_with_unfavourable_stem";

/**
 * Personal BaZi signal for a day (DOMAIN §5.2). VERIFY: V2.4
 * Red if today's branch clashes the natal day or year branch, or punishes/harms the natal day branch
 * while today's stem element is unfavourable.
 */
export function baziSignal(
  natal: { dayBranch: Branch; yearBranch: Branch },
  today: Pillar,
  favourable: readonly Element[],
): { signal: Signal; reasons: BaziReason[] } {
  const reasons: BaziReason[] = [];
  if (clashes(today.branch, natal.dayBranch)) reasons.push("clash_day_branch");
  if (clashes(today.branch, natal.yearBranch)) reasons.push("clash_year_branch");
  const afflicts = branchesPunish(today.branch, natal.dayBranch) || branchesHarm(today.branch, natal.dayBranch);
  if (afflicts && !favourable.includes(STEM_INFO[today.stem].element)) reasons.push("punish_or_harm_with_unfavourable_stem");
  return { signal: reasons.length ? "red" : "green", reasons };
}

export interface ResolveInput {
  tongShu: Signal;
  bazi: Signal;
  qimen: Signal;
  intent: Intent;
  officer: Officer;
  isFixedDeadline: boolean;
  /** Later Shi Chen today with their Qimen signals, in time order (for `await_window`). */
  laterQimen?: readonly { branch: Branch; signal: Signal }[];
}

export interface Resolution {
  state: BannerState;
  /** For `await_window`: first later Shi Chen with a green Qimen signal, or null. */
  nextGreenShiChen: Branch | null;
}

const MATRIX: Record<`${Signal}-${Signal}-${Signal}`, BannerState> = {
  "green-green-green": "peak_alignment",
  "green-green-red": "await_window",
  "green-red-green": "tactical_window_only",
  "green-red-red": "personal_veto",
  "red-green-green": "stealth_progress",
  "red-green-red": "quiet_personal",
  "red-red-green": "damage_control",
  "red-red-red": "hard_stop",
};

/** Priority Personal BaZi > Tong Shu > Qimen is encoded in the matrix copy; the release override comes first. */
export function resolveBanner(input: ResolveInput): Resolution {
  if (INTENT_INFO[input.intent].releaseClass && (input.officer === "chu" || input.officer === "po")) {
    return { state: "constructive_release", nextGreenShiChen: null };
  }
  let state = MATRIX[`${input.tongShu}-${input.bazi}-${input.qimen}`];
  if (input.isFixedDeadline && state === "personal_veto") state = "personal_veto_fixed";
  if (input.isFixedDeadline && state === "hard_stop") state = "hard_stop_fixed";
  const nextGreenShiChen = state === "await_window" ? input.laterQimen?.find((h) => h.signal === "green")?.branch ?? null : null;
  return { state, nextGreenShiChen };
}
