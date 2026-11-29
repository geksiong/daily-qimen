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
    practitioner: { title: "Triple Resonance · Jian Chu + Yong Shen + San Ji Men", body: "An auspicious Jian Chu officer ({officer}) aligns with a supportive Day Transit carrying your Yong Shen or Gui Ren. Execute primary initiatives during the active San Ji Men ({door}) window, backing your {deity} palace." },
  },
  await_window: {
    colours: C("#0369A1", "#F0F9FF", "#38BDF8", "#082F49"), seal: "待时而动", sealGloss: "Wait for the moment, then move", icon: "Clock",
    advisor: { title: "Good Day · Wait for Your Window", body: "Your personal timing and the general calendar both support action today, but this particular 2-hour window is not. Hold important moves until {nextWindow}, and use the time now for preparation." },
    practitioner: { title: "Day Supported · Hour Unfavourable", body: "A favourable {officer} officer and a clean Day Transit, but the current {shiChen} places {door} in your matter palace ({formation}). Defer execution to the next San Ji Men hour ({nextWindow})." },
  },
  tactical_window_only: {
    colours: C("#B45309", "#FFFBEB", "#FBBF24", "#451A03"), seal: "公事公办", sealGloss: "Keep it to business", icon: "Briefcase",
    advisor: { title: "Tactical Window Only · Keep It Transactional", body: "General conditions look supportive, but a personal clash in your chart creates internal friction or miscommunication today. Handle routine external business strictly inside your green Qimen window, and postpone binding personal commitments or emotional discussions." },
    practitioner: { title: "Ri Chong Override · External Support, Internal Friction", body: "Despite a favorable {officer} officer, today's {dayBranch} triggers a direct Ri Chong against your natal chart, destabilizing personal execution. Limit engagement strictly to external transactions within the {shiChen} ({door} in {palace}), avoiding binding personal contracts." },
  },
  personal_veto: {
    colours: C("#C2410C", "#FFF7ED", "#FB923C", "#431407"), seal: "按兵不动", sealGloss: "Hold your forces still", icon: "ShieldAlert",
    advisor: { title: "Personal Veto · Deceptive Green Light", body: "Although the general almanac looks favorable, today's energy clashes directly with your personal chart and lacks tactical support. Reschedule major negotiations or irreversible decisions for another day, and stick to low-stakes administrative tasks." },
    practitioner: { title: "Personal Veto · Ri Chong + Inauspicious Door", body: "Do not be misled by a favorable general {officer} day: your natal Day Branch suffers a direct Ri Chong while the active Qimen hour falls into {door} or {formation}. Defer irreversible commitments; if a deadline is fixed, adopt a passive Host (Zhu) posture." },
  },
  stealth_progress: {
    colours: C("#4338CA", "#EEF2FF", "#818CF8", "#1E1B4B"), seal: "韬光养晦", sealGloss: "Work out of sight", icon: "EyeOff",
    advisor: { title: "Stealth Mode · Best for Private Strategy", body: "Broad market and public conditions are turbulent today, making it a poor day for public launches or big announcements. However, your personal chart and Qimen window are sharp—use this time behind the scenes for deep planning, research, and 1-on-1 alignment." },
    practitioner: { title: "Yin Consolidation · Rough Jian Chu, Strong Natal Sync", body: "A turbulent {officer} officer signals collective headwinds for public launches, yet your Day Master receives strong Yong Shen support. Channel the {door} into private strategy, internal restructuring, and 1-on-1 alignment." },
  },
  quiet_personal: {
    colours: C("#6D28D9", "#F5F3FF", "#A78BFA", "#2E1065"), seal: "修身养性", sealGloss: "Tend to yourself", icon: "House",
    advisor: { title: "Quiet Day · Personal Work Only", body: "Public conditions are rough and this hour gives no tactical edge, though nothing in your own chart is working against you. Keep a low profile: focus on personal tasks, learning, and maintenance rather than outreach." },
    practitioner: { title: "Personal Stability · Rough Terrain, Closed Window", body: "The {officer} officer brings collective headwinds and the {shiChen} hour shows {door} without support. Your Day Master is not afflicted; consolidate privately and wait for a better Jian Chu day." },
  },
  damage_control: {
    colours: C("#A16207", "#FEFCE8", "#FACC15", "#422006"), seal: "以守为攻", sealGloss: "Defend to advance", icon: "LifeBuoy",
    advisor: { title: "Damage Control · Act Only If Required", body: "Both the general calendar and your personal transit signal heavy resistance today, so avoid initiating anything optional. If you have a fixed deadline you cannot move, confine your action strictly to the 2-hour Qimen window and adopt a defensive, listening posture." },
    practitioner: { title: "Tactical Lifeboat · Dual Clash Mitigated by Qimen", body: "Both the {officer} officer and a natal Ri Chong indicate structural resistance across the day. Treat the active {door} Shi Chen purely as a tactical shield for mandatory deadlines—maintain a defensive Host (Zhu) stance and keep stakes minimal." },
  },
  hard_stop: {
    colours: C("#B91C1C", "#FEF2F2", "#F87171", "#450A0A"), seal: "休养生息", sealGloss: "Rest and recover", icon: "Octagon",
    advisor: { title: "Hard Stop · Rest, Audit & Declutter", body: "Personal timing, collective terrain, and immediate tactical indicators all advise against pushing forward today. Cancel non-essential meetings, hold off on financial commitments, and channel the energy into clearing backlogs, resting, or wrapping up loose ends." },
    practitioner: { title: "Triple Affliction · Full Structural Resistance", body: "An unfavorable {officer} officer, personal Ri Chong, and stagnant/reversing Qimen structure ({formation}) converge simultaneously. Halt external expansion and capital deployment; use the day strictly for auditing and internal consolidation." },
  },
  constructive_release: {
    colours: C("#0F766E", "#F0FDFA", "#2DD4BF", "#134E4A"), seal: "除旧布新", sealGloss: "Clear the old, make way for the new", icon: "Scissors",
    advisor: { title: "Constructive Release · Ideal for Clearing Out", body: "While today's almanac warns against starting new ventures, its clearing energy is tailor-made for ending commitments, medical treatments, or decluttering. Proceed confidently with cutting dead weight during your highlighted Qimen window." },
    practitioner: { title: "Constructive Chu/Po Alignment · Release Execution", body: "The {officer} officer naturally clears stagnant Qi, aligning directly with termination, medical intervention, or decluttering workflows. Execute cleanly during a non-clashing Shi Chen while avoiding the daily Sha and Five Yellow sectors." },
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
