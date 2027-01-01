/**
 * Advisor's one answer for the day (UI_UX §3.1): what to do, what to avoid, the best time left, three plain reasons, and the day's theme.
 * It restates the engine's signals and judges nothing new. The day decides the advice, so it does not flip with the hour.
 */
import { TEN_GOD_THEME } from "@/content/annualForecastCopy";
import { DAY_KIND_COPY, DOOR_SIGN, HAS_OTHER_SIDE, INTENT_PLAN, LEAD_COPY, type DayKind } from "@/content/dayAnswerCopy";
import { INTERACTION_TEXT } from "@/content/interactionCopy";
import { HOUR_FAVOURS } from "@/content/zhuKeCopy";
import { QIMEN_REASON_PLAIN } from "@/content/qimenAnswerCopy";
import { resolveBanner, type BannerState, type Signal } from "@/engine/conflictResolver";
import type { HourEvaluation } from "@/engine/dateFinder";
import { findInteractions } from "@/engine/baziEngine";
import { BRANCH_INFO, OFFICER_INFO, QIMEN_DOOR_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import { INTENT_INFO, type Intent } from "@/engine/intents";
import type { Natal } from "@/engine/natal";
import { hourFavours } from "@/engine/qimenEngine";
import type { BestWindow, TodayModel } from "@/engine/today";
import { formatRange, formatTime, shiChenHanzi } from "./format";
import { qimenReasonZh } from "./qimenAnswer";

export type ReasonMark = "yes" | "partly" | "no";
/** Any hour can be a fixed one, so unlike the best window it may also be `mixed` (amber without favourable Qimen) or `weak`. */
export type TimeStrength = BestWindow["strength"] | "mixed" | "weak";
/** `outside`: the best time left is early or late, because no good daytime window is left. Never set for a fixed time. */
export interface AnswerTime { index: number; strength: TimeStrength; outside: BestWindow["outside"]; now: boolean; range: string }
export interface DayAnswer {
  kind: DayKind;
  tone: "green" | "amber" | "red";
  headline: string;
  do: string;
  avoid: string;
  /** The time the answer is about: the person's fixed time, else the best one left. */
  time: AnswerTime | null;
  isFixed: boolean;
  why: { source: "almanac" | "chart" | "time"; mark: ReasonMark; text: string; /** The original terms behind the line. */ zh: string[] }[];
  /** What today brings for this person, from the day stem's Ten God. Background only: it never changes the answer. */
  theme: string;
  themeZh: string;
}

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

const KIND: Record<`${Signal}-${Signal}`, DayKind> = { "green-green": "good", "green-red": "gentle", "red-green": "quiet", "red-red": "rest" };

export function dayAnswer(m: TodayModel, natal: Natal, intent: Intent, zone: string, fixedIndex: number | null = null): DayAnswer {
  const kind = m.resolution.state === "constructive_release" ? "release" : KIND[`${m.signals.tongShu}-${m.signals.bazi}`];
  const plan = INTENT_PLAN[intent];
  const isFixed = fixedIndex !== null;
  const picked = isFixed ? { index: fixedIndex, strength: strengthOf(m, fixedIndex), outside: null } : m.best;
  const w = picked && m.hours[picked.index]!.window;
  const start = w && formatTime(w.startEpochMs, zone), end = w && formatTime(w.endEpochMs, zone);
  const best: AnswerTime | null = picked && w ? { ...picked, now: picked.index === m.currentIndex, range: formatRange(w.startEpochMs, w.endEpochMs, zone) } : null;
  const strong = best?.strength === "strong";
  const open = kind === "good" || kind === "release";

  if (best && isFixed) return fixedAnswer(m, natal, intent, kind, best, start!);

  const headline = kind !== "good" ? DAY_KIND_COPY[kind].headline
    : !best ? "Good day, but no good time left"
    : best.outside ? (best.now ? `Good day, but it is ${best.outside} now` : `Good day, but only ${best.outside === "early" ? "an early" : "a late"} time is left`)
    : best.now ? (strong ? "Good time to act now" : "Good day, and a fair time now")
    : `Good day, ${strong ? "best" : "with a fair time"} from ${start}`;

  let todo: string;
  if (open) {
    todo = intent === "medical" && (!best || best.outside) ? `${cap(plan.prepare)}. Keep any appointment you already have.`
      : !best ? `${cap(plan.prepare)}, and act on another day.`
      : best.outside ? `${cap(plan.prepare)}, and act on another day if you can. If not, ${plan.act} ${best.now ? `before ${end}` : `from ${start}`}.`
      : best.now ? `${cap(plan.act)} now, before ${end}.`
      : `First, ${plan.prepare}. Then, from ${start}, ${plan.act}.`;
  } else {
    todo = kind === "gentle" ? `Keep to routine matters, and use the day to ${plan.prepare}.`
      : kind === "quiet" ? `Work in the background: ${plan.prepare}.`
      : `Keep the day light: ${plan.prepare}.`;
  }
  // Never suggest that medical care should wait for a time.
  const avoid = intent === "medical" ? `${cap(plan.hold)}.`
    : open && best?.outside ? `${cap(plan.hold)} just to use this time.`
    : open && best?.now ? `Leaving it until after ${end}.`
    : open && best ? `Until ${start}, ${plan.hold}.`
    : `${cap(plan.hold)} today.`;

  return {
    kind, headline, do: todo, avoid, time: best, isFixed,
    tone: kind === "rest" ? "red" : kind === "gentle" || kind === "quiet" || !strong || best?.outside ? "amber" : "green",
    why: [almanacReason(m, intent, kind), chartReason(m, natal), timeReason(m, best)],
    theme: TEN_GOD_THEME[m.transit.tenGod].theme, themeZh: TEN_GOD_INFO[m.transit.tenGod].hanzi,
  };
}

function strengthOf(m: TodayModel, index: number): TimeStrength {
  const h = m.hours[index]!;
  return h.colour === "green" ? "strong" : h.colour === "red" ? "weak" : h.qimen.signal === "green" ? "usable" : "mixed";
}

const FIXED_HEADLINE: Record<TimeStrength, string> = {
  strong: "Good day, and your time is strong", usable: "Good day, and your time is fair",
  mixed: "Good day, but your time is mixed", weak: "Good day, but your time is weak",
};
const FIXED_REASON: Record<TimeStrength, { mark: ReasonMark; text: string }> = {
  strong: { mark: "yes", text: "Your time is strong for this." },
  usable: { mark: "partly", text: "Your time is usable, not strong." },
  mixed: { mark: "partly", text: "Your time is mixed." },
  weak: { mark: "no", text: "Your time is weak for this." },
};

/** The same day, answered for a time the person cannot change: how to handle it instead of when to act. */
function fixedAnswer(m: TodayModel, natal: Natal, intent: Intent, kind: DayKind, time: AnswerTime, start: string): DayAnswer {
  const plan = INTENT_PLAN[intent];
  const lead = LEAD_COPY[hourFavours(m.hours[time.index]!.hourPillar.stem)];
  const how = HAS_OTHER_SIDE.includes(intent) ? lead.with : lead.alone;
  const clear = (kind === "good" || kind === "release") && (time.strength === "strong" || time.strength === "usable");
  const reason = FIXED_REASON[time.strength];
  return {
    kind, time, isFixed: true,
    headline: kind === "good" ? FIXED_HEADLINE[time.strength] : DAY_KIND_COPY[kind].headline,
    tone: kind === "rest" ? "red" : clear && time.strength === "strong" ? "green" : "amber",
    do: clear
      ? `${time.now ? `${cap(plan.act)} now` : `First, ${plan.prepare}. Then, from ${start}, ${plan.act}`}. ${cap(how)}.`
      : `${time.now ? cap(how) : `Before your time, ${plan.prepare}. When it comes, ${how}`}. Keep commitments open.`,
    avoid: clear ? (time.now ? "Drifting into other matters." : `Until ${start}, ${plan.hold}.`) : `${cap(plan.hold)}, unless that is what you cannot move.`,
    why: [almanacReason(m, intent, kind), chartReason(m, natal), { source: "time", mark: reason.mark, text: `${reason.text} ${hourBasis(m.hours[time.index]!)} ${lead.sign}`, zh: [...hourZh(m.hours[time.index]!), HOUR_FAVOURS[hourFavours(m.hours[time.index]!.hourPillar.stem)].hanzi] }],
    theme: TEN_GOD_THEME[m.transit.tenGod].theme, themeZh: TEN_GOD_INFO[m.transit.tenGod].hanzi,
  };
}

function almanacReason({ almanac: a, signals }: TodayModel, intent: Intent, kind: DayKind): DayAnswer["why"][number] {
  const topic = intent === "general" ? "" : ` for ${INTENT_INFO[intent].label.toLowerCase()}`;
  const officer = `${OFFICER_INFO[a.officer].hanzi}日`, green = signals.tongShu === "green";
  // The day path is named only when it points the same way as the line.
  const zh = kind === "release" || a.huangDao !== green ? [officer] : [officer, a.huangDao ? "黄道" : "黑道"];
  if (kind === "release") return { source: "almanac", zh, mark: "yes", text: "The traditional calendar marks today for clearing out and ending things." };
  if (green) return { source: "almanac", zh, mark: "yes", text: `The traditional calendar supports today${topic}.` };
  if (a.siJue || a.siLi) return { source: "almanac", zh: [a.siJue ? "四绝" : "四离"], mark: "no", text: "Today is the eve of a seasonal turning point, traditionally a day to hold still." };
  return { source: "almanac", zh, mark: "no", text: `The traditional calendar does not favour today${topic}.` };
}

function chartReason({ almanac, signals }: TodayModel, natal: Natal): DayAnswer["why"][number] {
  const day = BRANCH_INFO[almanac.dayPillar.branch].hanzi;
  if (signals.bazi === "green") return { source: "chart", zh: [`${almanac.dayPillar.hanzi}日`, "无冲"], mark: "yes", text: "Nothing in your birth chart pulls strongly against today." };
  const today = BRANCH_INFO[almanac.dayPillar.branch].animal;
  const against = [
    ...(signals.baziReasons.includes("clash_year_branch") ? [`the ${BRANCH_INFO[natal.pillars.year.branch].animal} of your birth year`] : []),
    ...(signals.baziReasons.includes("clash_day_branch") ? [`the ${BRANCH_INFO[natal.pillars.day.branch].animal} of your birth day`] : []),
  ];
  const clashing = [...(signals.baziReasons.includes("clash_year_branch") ? [natal.pillars.year] : []), ...(signals.baziReasons.includes("clash_day_branch") ? [natal.pillars.day] : [])];
  const strained = findInteractions([{ key: "natal.day", pillar: natal.pillars.day }, { key: "transit.day", pillar: almanac.dayPillar }]).filter((i) => i.type === "punishment" || i.type === "six_harm");
  return {
    source: "chart", mark: "no",
    zh: [`${almanac.dayPillar.hanzi}日`, ...new Set(clashing.length ? clashing.map((p) => `${day}冲${BRANCH_INFO[p.branch].hanzi}`) : strained.map((i) => INTERACTION_TEXT[i.type].hanzi))],
    text: against.length ? `Today is a ${today} day, the opposite of ${against.join(" and ")}.`
      : `Today is a ${today} day, which sits uneasily with the ${BRANCH_INFO[natal.pillars.day.branch].animal} of your birth day.`,
  };
}

/** The terms behind `hourBasis`: the hour, then what it names. */
function hourZh(h: HourEvaluation): string[] {
  const hour = shiChenHanzi(h.window.branch, h.window.part), door = h.matterDoor ? [QIMEN_DOOR_INFO[h.matterDoor].hanzi] : [];
  if (h.qimen.signal === "red") return [hour, qimenReasonZh(h.qimen.reasons[0]!)];
  return [hour, ...door, ...(h.huangDao ? [] : ["黑道"]), ...(h.clashesNatalDay ? ["时冲"] : [])];
}

/** Why an hour is strong or not, from the same three checks as its colour (DOMAIN §8). */
function hourBasis(h: HourEvaluation): string {
  if (h.qimen.signal === "red") return QIMEN_REASON_PLAIN[h.qimen.reasons[0]!];
  const against = [
    ...(h.huangDao ? [] : ["the traditional calendar counts the hour as less lucky"]),
    ...(h.clashesNatalDay ? ["the hour is at odds with your birth day"] : []),
  ];
  return `${DOOR_SIGN[h.matterDoor!]} sits with your topic, ${against.length ? `but ${against.join(" and ")}` : "and nothing stands in its way"}.`;
}

function timeReason(m: TodayModel, best: AnswerTime | null): DayAnswer["why"][number] {
  if (!best) {
    const signLeft = m.hours.slice(m.currentIndex).some((h) => h.qimen.signal === "green");
    return {
      source: "time", mark: "no", zh: signLeft ? ["黑道", "时冲"] : ["非三吉门"],
      text: `No good time is left today for this. ${signLeft ? "Where a helpful sign sits with your topic, the traditional calendar and your birth day are both against the hour."
        : "In the hours left, no helpful sign sits clearly with your topic."}`,
    };
  }
  const reason = timeVerdict(best);
  return { ...reason, zh: hourZh(m.hours[best.index]!), text: `${reason.text} ${hourBasis(m.hours[best.index]!)}` };
}

function timeVerdict(best: AnswerTime): Omit<DayAnswer["why"][number], "zh"> {
  if (best.outside) return {
    source: "time", mark: "partly",
    text: best.now ? `This time is ${best.strength === "strong" ? "strong" : "usable"} but ${best.outside}, and no good daytime is left today.`
      : `Only ${best.outside === "early" ? "an early" : "a late"} time is left today: ${best.range}.${best.strength === "usable" ? " It is usable, not strong." : ""}`,
  };
  if (best.now) return best.strength === "strong"
    ? { source: "time", mark: "yes", text: "This is a strong time for it." }
    : { source: "time", mark: "partly", text: "This time is usable, not strong, and nothing stronger is left today." };
  return { source: "time", mark: "partly", text: `Now is not the best time. ${best.range} is ${best.strength === "strong" ? "strong" : "usable, though not strong"}.` };
}

/** The hour Advisor's answer is about, and the journal state for it, so what is saved matches what was shown. */
export function answeredHour(m: TodayModel, intent: Intent, fixedIndex: number | null): { index: number; state: BannerState } {
  const index = fixedIndex ?? m.best?.index ?? m.currentIndex;
  const { state } = resolveBanner({
    tongShu: m.signals.tongShu, bazi: m.signals.bazi, qimen: m.hours[index]!.qimen.signal, intent, officer: m.almanac.officer, isFixedDeadline: fixedIndex !== null,
  });
  return { index, state };
}
