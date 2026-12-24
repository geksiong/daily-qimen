/**
 * Banner copy, colours, seals and icons per state. Source: docs/UI_UX_SPEC.md §2 and §2.1.
 * Practitioner text (the app's reading) uses {tokens} filled by fillTokens().
 */
import type { BannerState } from "@/engine/conflictResolver";

export interface BannerCopy {
  colours: { fg: string; bg: string; fgDark: string; bgDark: string };
  seal: string;
  sealGloss: string;
  icon: "Sparkles" | "Clock" | "Briefcase" | "ShieldAlert" | "EyeOff" | "House" | "LifeBuoy" | "Octagon" | "Scissors";
  /** Plain name, used by the journal and Learn. Advisor mode words its own answer (dayAnswer.ts). */
  label: string;
  practitioner: { title: string; body: string };
}

const C = (fg: string, bg: string, fgDark: string, bgDark: string) => ({ fg, bg, fgDark, bgDark });

type BaseState = Exclude<BannerState, "personal_veto_fixed" | "hard_stop_fixed">;

const COPY: Record<BaseState, BannerCopy> = {
  peak_alignment: {
    colours: C("#0F766E", "#F0FDFA", "#2DD4BF", "#134E4A"), seal: "天时地利", sealGloss: "Right time, right ground", icon: "Sparkles",
    label: "Good day, good hour",
    practitioner: { title: "Triple Support · Almanac, Chart and San Ji Men", body: "Almanac: {almanac}. Chart: {natal}. Hour: {hour}. All three signals are favourable, so carry out primary initiatives within {shiChen}." },
  },
  await_window: {
    colours: C("#0369A1", "#F0F9FF", "#38BDF8", "#082F49"), seal: "待时而动", sealGloss: "Wait for the moment, then move", icon: "Clock",
    label: "Good day, weak hour",
    practitioner: { title: "Day Supported · Hour Unfavourable", body: "Almanac: {almanac}. Chart: {natal}. The day is supported, but {shiChen} is not ({hour}). Best window left today: {bestWindow}." },
  },
  tactical_window_only: {
    colours: C("#B45309", "#FFFBEB", "#FBBF24", "#451A03"), seal: "公事公办", sealGloss: "Keep it to business", icon: "Briefcase",
    label: "Personal clash, good hour",
    practitioner: { title: "Natal Affliction · External Support, Internal Friction", body: "The almanac is favourable ({almanac}) and the hour is open ({hour}), but your chart is afflicted: {natal}. Limit engagement to external transactions within {shiChen}, and avoid binding personal contracts." },
  },
  personal_veto: {
    colours: C("#C2410C", "#FFF7ED", "#FB923C", "#431407"), seal: "按兵不动", sealGloss: "Hold your forces still", icon: "ShieldAlert",
    label: "Personal clash, weak hour",
    practitioner: { title: "Personal Veto · Natal Affliction, Closed Hour", body: "The almanac is favourable ({almanac}), but your chart is afflicted: {natal}. The hour gives no help ({hour}). Defer irreversible commitments; if a deadline is fixed, adopt a passive Host (主 Zhǔ) posture." },
  },
  stealth_progress: {
    colours: C("#4338CA", "#EEF2FF", "#818CF8", "#1E1B4B"), seal: "韬光养晦", sealGloss: "Work out of sight", icon: "EyeOff",
    label: "Quiet day, good hour",
    practitioner: { title: "Yin Consolidation · Rough Almanac, Clear Chart", body: "The almanac is unfavourable for public launches ({almanac}). Chart: {natal}. Hour: {hour}. Put the open hour into private strategy, internal restructuring and 1-on-1 alignment." },
  },
  quiet_personal: {
    colours: C("#6D28D9", "#F5F3FF", "#A78BFA", "#2E1065"), seal: "修身养性", sealGloss: "Tend to yourself", icon: "House",
    label: "Quiet day, weak hour",
    practitioner: { title: "Personal Stability · Rough Almanac, Closed Hour", body: "The almanac is unfavourable ({almanac}) and so is {shiChen} ({hour}). Your chart is not afflicted: {natal}. Consolidate privately and wait for a better day." },
  },
  damage_control: {
    colours: C("#A16207", "#FEFCE8", "#FACC15", "#422006"), seal: "以守为攻", sealGloss: "Defend to advance", icon: "LifeBuoy",
    label: "Difficult day, good hour",
    practitioner: { title: "Tactical Lifeboat · Two Afflictions, One Open Hour", body: "The almanac is unfavourable ({almanac}) and your chart is afflicted: {natal}. Only the hour is open ({hour}). Use {shiChen} for mandatory deadlines alone, hold a defensive Host (主 Zhǔ) stance and keep stakes minimal." },
  },
  hard_stop: {
    colours: C("#B91C1C", "#FEF2F2", "#F87171", "#450A0A"), seal: "休养生息", sealGloss: "Rest and recover", icon: "Octagon",
    label: "Difficult day, weak hour",
    practitioner: { title: "Triple Affliction · Full Structural Resistance", body: "Almanac: {almanac}. Chart: {natal}. Hour: {hour}. All three signals are unfavourable. Halt external expansion and capital deployment; use the day for auditing and internal consolidation." },
  },
  constructive_release: {
    colours: C("#0F766E", "#F0FDFA", "#2DD4BF", "#134E4A"), seal: "除旧布新", sealGloss: "Clear the old, make way for the new", icon: "Scissors",
    label: "Clearing-out day",
    practitioner: { title: "Constructive Chu/Po Alignment · Release Execution", body: "The {officer} officer clears stagnant Qi, which suits ending, removing or decluttering. Chart: {natal}. Hour: {hour}. Choose an hour that does not clash with your day branch, and avoid the San Sha and Five Yellow sectors." },
  },
};

export function bannerCopy(state: BannerState): BannerCopy {
  const base: BaseState = state === "personal_veto_fixed" ? "personal_veto" : state === "hard_stop_fixed" ? "hard_stop" : state;
  return COPY[base];
}

export function fillTokens(template: string, tokens: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => tokens[k] ?? m);
}
