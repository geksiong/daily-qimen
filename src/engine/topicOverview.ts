/** Every focus topic side by side for the Today overview (UI_UX §3). Pure; the caller passes the instant. */
import { resolveBanner, type Signal } from "./conflictResolver";
import { evaluateHours, type HourEvaluation } from "./dateFinder";
import { INTENTS, INTENT_INFO, type Intent } from "./intents";
import { evaluateDay, firstGreenIndex, type DayInput } from "./today";
import { tongShuSignal, type DayAlmanac } from "./tongShuEngine";

/**
 * How a topic's day differs from the day as a whole. An intent's favoured officers can only turn a red
 * almanac signal green (DOMAIN §5.2), so the exception is always in the topic's favour.
 */
export type TopicNote = "constructive_release" | "almanac_suits";

export interface TopicGroup {
  /** Topics that share a primary Qimen symbol, and therefore the same hours and directions. */
  topics: { intent: Intent; note: TopicNote | null }[];
  hours: HourEvaluation[];
  /** First window from now on that is green on the scrubber; null if none is left. */
  bestIndex: number | null;
}

export interface TopicOverviewModel {
  almanac: DayAlmanac;
  /** Almanac signal before any topic-specific favour. */
  daySignal: Signal;
  currentIndex: number;
  /** In INTENTS order of each group's first topic; never sorted by result, so rows stay put from day to day. */
  groups: TopicGroup[];
  /** Earliest `bestIndex` across the groups. */
  earliestIndex: number | null;
}

/** Topics that look for the same primary symbol always get the same hours (DOMAIN §4.9, §8). */
export const TOPIC_GROUPS: readonly (readonly Intent[])[] = (() => {
  const bySymbol = new Map<string, Intent[]>();
  for (const intent of INTENTS) {
    const key = JSON.stringify(INTENT_INFO[intent].qimenPrimary);
    bySymbol.set(key, [...(bySymbol.get(key) ?? []), intent]);
  }
  return [...bySymbol.values()];
})();

export function buildTopicOverview(input: DayInput): TopicOverviewModel {
  const { natal, config, zone, longitude, dayStart } = input;
  const { date, almanac, hours: generalHours, currentIndex } = evaluateDay(input, "general");
  const daySignal = tongShuSignal(almanac, "general", config);

  const noteFor = (intent: Intent): TopicNote | null => {
    const tongShu = tongShuSignal(almanac, intent, config);
    const { state } = resolveBanner({ tongShu, bazi: "green", qimen: "green", intent, officer: almanac.officer, isFixedDeadline: false });
    if (state === "constructive_release") return state;
    return daySignal === "red" && tongShu === "green" ? "almanac_suits" : null;
  };

  const groups = TOPIC_GROUPS.map((intents): TopicGroup => {
    const hours = intents.includes("general")
      ? generalHours
      : evaluateHours(date, intents[0]!, { dayBranch: natal.pillars.day.branch }, { zone, longitude, config, dayStart }, almanac);
    return { topics: intents.map((intent) => ({ intent, note: noteFor(intent) })), hours, bestIndex: firstGreenIndex(hours, currentIndex) };
  });
  const best = groups.flatMap((g) => (g.bestIndex === null ? [] : [g.bestIndex]));
  return { almanac, daySignal, currentIndex, groups, earliestIndex: best.length ? Math.min(...best) : null };
}
