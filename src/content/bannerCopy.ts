/**
 * Banner copy, colours, seals and icons per state. Source: docs/UI_UX_SPEC.md §2 and §2.1.
 * Practitioner text uses {tokens} filled by fillTokens().
 */
import type { BannerState } from "@/engine/conflictResolver";

export interface BannerCopy {
  colours: { fg: string; bg: string; fgDark: string; bgDark: string };
  seal: string;
  sealGloss: string;
  icon: "Sparkles" | "Clock" | "Briefcase" | "ShieldAlert" | "EyeOff" | "House" | "LifeBuoy" | "Octagon" | "Scissors";
  advisor: { title: string; body: string };
  practitioner: { title: string; body: string };
}

const C = (fg: string, bg: string, fgDark: string, bgDark: string) => ({ fg, bg, fgDark, bgDark });

type BaseState = Exclude<BannerState, "personal_veto_fixed" | "hard_stop_fixed">;

const COPY: Record<BaseState, BannerCopy> = {
  peak_alignment: {
    colours: C("#0F766E", "#F0FDFA", "#2DD4BF", "#134E4A"), seal: "天时地利", sealGloss: "Right time, right ground", icon: "Sparkles",
    advisor: { title: "Peak Alignment · High Momentum", body: "Personal timing, public momentum, and real-time tactical energy are all working in your favor today. Step forward on high-stakes launches, pitches, or contract signings during your highlighted Qimen window while facing your optimal compass direction." },
    practitioner: { title: "Triple Support · Almanac, Chart and San Ji Men", body: "Almanac: {almanac}. Chart: {natal}. Hour: {hour}. All three signals are favourable, so carry out primary initiatives within {shiChen}." },
  },
  await_window: {
    colours: C("#0369A1", "#F0F9FF", "#38BDF8", "#082F49"), seal: "待时而动", sealGloss: "Wait for the moment, then move", icon: "Clock",
    advisor: { title: "Good Day · Wait for Your Window", body: "Your personal timing and the general calendar both support action today, but this particular 2-hour window is not. Hold important moves until {nextWindow}, and use the time now for preparation." },
    practitioner: { title: "Day Supported · Hour Unfavourable", body: "Almanac: {almanac}. Chart: {natal}. The day is supported, but {shiChen} is not ({hour}). Defer execution until {nextWindow}." },
  },
  tactical_window_only: {
    colours: C("#B45309", "#FFFBEB", "#FBBF24", "#451A03"), seal: "公事公办", sealGloss: "Keep it to business", icon: "Briefcase",
    advisor: { title: "Tactical Window Only · Keep It Transactional", body: "General conditions look supportive, but a personal clash in your chart creates internal friction or miscommunication today. Handle routine external business strictly inside your green Qimen window, and postpone binding personal commitments or emotional discussions." },
    practitioner: { title: "Natal Affliction · External Support, Internal Friction", body: "The almanac is favourable ({almanac}) and the hour is open ({hour}), but your chart is afflicted: {natal}. Limit engagement to external transactions within {shiChen}, and avoid binding personal contracts." },
  },
  personal_veto: {
    colours: C("#C2410C", "#FFF7ED", "#FB923C", "#431407"), seal: "按兵不动", sealGloss: "Hold your forces still", icon: "ShieldAlert",
    advisor: { title: "Personal Veto · Deceptive Green Light", body: "Although the general almanac looks favorable, today's energy clashes directly with your personal chart and lacks tactical support. Reschedule major negotiations or irreversible decisions for another day, and stick to low-stakes administrative tasks." },
    practitioner: { title: "Personal Veto · Natal Affliction, Closed Hour", body: "The almanac is favourable ({almanac}), but your chart is afflicted: {natal}. The hour gives no help ({hour}). Defer irreversible commitments; if a deadline is fixed, adopt a passive Host (主 Zhǔ) posture." },
  },
  stealth_progress: {
    colours: C("#4338CA", "#EEF2FF", "#818CF8", "#1E1B4B"), seal: "韬光养晦", sealGloss: "Work out of sight", icon: "EyeOff",
    advisor: { title: "Stealth Mode · Best for Private Strategy", body: "Broad market and public conditions are turbulent today, making it a poor day for public launches or big announcements. However, your personal chart and Qimen window are sharp—use this time behind the scenes for deep planning, research, and 1-on-1 alignment." },
    practitioner: { title: "Yin Consolidation · Rough Almanac, Clear Chart", body: "The almanac is unfavourable for public launches ({almanac}). Chart: {natal}. Hour: {hour}. Put the open hour into private strategy, internal restructuring and 1-on-1 alignment." },
  },
  quiet_personal: {
    colours: C("#6D28D9", "#F5F3FF", "#A78BFA", "#2E1065"), seal: "修身养性", sealGloss: "Tend to yourself", icon: "House",
    advisor: { title: "Quiet Day · Personal Work Only", body: "Public conditions are rough and this hour gives no tactical edge, though nothing in your own chart is working against you. Keep a low profile: focus on personal tasks, learning, and maintenance rather than outreach." },
    practitioner: { title: "Personal Stability · Rough Almanac, Closed Hour", body: "The almanac is unfavourable ({almanac}) and so is {shiChen} ({hour}). Your chart is not afflicted: {natal}. Consolidate privately and wait for a better day." },
  },
  damage_control: {
    colours: C("#A16207", "#FEFCE8", "#FACC15", "#422006"), seal: "以守为攻", sealGloss: "Defend to advance", icon: "LifeBuoy",
    advisor: { title: "Damage Control · Act Only If Required", body: "Both the general calendar and your personal transit signal heavy resistance today, so avoid initiating anything optional. If you have a fixed deadline you cannot move, confine your action strictly to the 2-hour Qimen window and adopt a defensive, listening posture." },
    practitioner: { title: "Tactical Lifeboat · Two Afflictions, One Open Hour", body: "The almanac is unfavourable ({almanac}) and your chart is afflicted: {natal}. Only the hour is open ({hour}). Use {shiChen} for mandatory deadlines alone, hold a defensive Host (主 Zhǔ) stance and keep stakes minimal." },
  },
  hard_stop: {
    colours: C("#B91C1C", "#FEF2F2", "#F87171", "#450A0A"), seal: "休养生息", sealGloss: "Rest and recover", icon: "Octagon",
    advisor: { title: "Hard Stop · Rest, Audit & Declutter", body: "Personal timing, collective terrain, and immediate tactical indicators all advise against pushing forward today. Cancel non-essential meetings, hold off on financial commitments, and channel the energy into clearing backlogs, resting, or wrapping up loose ends." },
    practitioner: { title: "Triple Affliction · Full Structural Resistance", body: "Almanac: {almanac}. Chart: {natal}. Hour: {hour}. All three signals are unfavourable. Halt external expansion and capital deployment; use the day for auditing and internal consolidation." },
  },
  constructive_release: {
    colours: C("#0F766E", "#F0FDFA", "#2DD4BF", "#134E4A"), seal: "除旧布新", sealGloss: "Clear the old, make way for the new", icon: "Scissors",
    advisor: { title: "Constructive Release · Ideal for Clearing Out", body: "While today's almanac warns against starting new ventures, its clearing energy is tailor-made for ending commitments, medical treatments, or decluttering. Proceed confidently with cutting dead weight during your highlighted Qimen window." },
    practitioner: { title: "Constructive Chu/Po Alignment · Release Execution", body: "The {officer} officer clears stagnant Qi, which suits ending, removing or decluttering. Chart: {natal}. Hour: {hour}. Choose an hour that does not clash with your day branch, and avoid the San Sha and Five Yellow sectors." },
  },
};

export const FIXED_DEADLINE_NOTE =
  "Fixed Deadline Override: Treat unavoidable meetings as fact-gathering sessions, keep commitments non-binding, and stick to prepared notes.";

export function bannerCopy(state: BannerState): BannerCopy & { fixedDeadline: boolean } {
  const fixed = state === "personal_veto_fixed" || state === "hard_stop_fixed";
  const base: BaseState = state === "personal_veto_fixed" ? "personal_veto" : state === "hard_stop_fixed" ? "hard_stop" : state;
  return { ...COPY[base], fixedDeadline: fixed };
}

export function fillTokens(template: string, tokens: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => tokens[k] ?? m);
}
