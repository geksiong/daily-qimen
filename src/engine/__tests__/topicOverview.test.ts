import { describe, expect, it } from "vitest";
import { INTENTS } from "../intents";
import { computeNatal } from "../natal";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";
import { buildToday } from "../today";
import { TOPIC_GROUPS, buildTopicOverview } from "../topicOverview";

const natal = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: 116.4, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
const at = (d: number, h: number, m = 0) => wallToInstant({ year: 2026, month: 11, day: d, hour: h, minute: m, second: 0 }, "Asia/Singapore").epochMs;
const base = { natal, config: DEFAULT_SCHOOL_CONFIG, zone: "Asia/Singapore", longitude: 103.85, dayStart: "zi_2300" as const };

describe("buildTopicOverview", () => {
  it("lists every topic once and groups those that share a primary symbol", () => {
    expect(TOPIC_GROUPS.flat().sort()).toEqual([...INTENTS].sort());
    expect(TOPIC_GROUPS).toEqual([["general"], ["career", "travel"], ["launch"], ["contract", "negotiation", "relationship"], ["medical"], ["release"]]);
  });
  it("agrees with the Today model for every topic, including after the late-evening rollover", () => {
    for (const epochMs of [at(29, 9), at(29, 15), at(29, 23, 59)]) {
      const o = buildTopicOverview({ ...base, epochMs });
      for (const g of o.groups) for (const { intent, note } of g.topics) {
        const m = buildToday({ ...base, epochMs, intent, isFixedDeadline: false });
        expect(o.currentIndex).toBe(m.currentIndex);
        expect(g.best).toEqual(m.best);
        expect(g.hours.map((h) => [h.window.startEpochMs, h.colour, h.direction])).toEqual(m.hours.map((h) => [h.window.startEpochMs, h.colour, h.direction]));
        expect(note === "constructive_release").toBe(m.resolution.state === "constructive_release");
      }
    }
  });
  it("notes exactly the topics whose almanac signal differs from the day's, over a month", () => {
    const seen = new Set<string>();
    for (let d = 1; d <= 30; d++) {
      const epochMs = at(d, 9);
      const o = buildTopicOverview({ ...base, epochMs });
      for (const { intent, note } of o.groups.flatMap((g) => g.topics)) {
        const { tongShu } = buildToday({ ...base, epochMs, intent, isFixedDeadline: false }).signals;
        if (note !== "constructive_release") expect(tongShu !== o.daySignal).toBe(note === "almanac_suits");
        if (note) seen.add(note);
      }
    }
    expect([...seen].sort()).toEqual(["almanac_suits", "constructive_release"]);
  });
  it("reports the earliest strong window, or null when no topic has one", () => {
    for (const h of [1, 9, 15, 22]) {
      const o = buildTopicOverview({ ...base, epochMs: at(29, h) });
      const best = o.groups.flatMap((g) => (g.best?.strength === "strong" && !g.best.outside ? [g.best.index] : []));
      expect(o.earliestIndex).toBe(best.length ? Math.min(...best) : null);
    }
  });
});
