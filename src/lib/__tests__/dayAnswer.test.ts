/** Advisor's answer must be plain, stable through the day, and agree with the engine. */
import { describe, expect, it } from "vitest";
import { INTENTS } from "@/engine/intents";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { wallToInstant } from "@/engine/solarTime";
import { buildToday } from "@/engine/today";
import { answeredHour, dayAnswer } from "../dayAnswer";

const zone = "Asia/Singapore";
const natal = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: 116.4, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
const at = (day: number, hour: number) => wallToInstant({ year: 2026, month: 11, day: 1, hour, minute: 30, second: 0 }, zone).epochMs + (day - 1) * 86_400_000;
const cases = INTENTS.flatMap((intent) => Array.from({ length: 24 }, (_, d) => [9, 20].map((hour) => {
  const m = buildToday({ epochMs: at(d + 1, hour), natal, config: DEFAULT_SCHOOL_CONFIG, zone, longitude: 103.85, intent, isFixedDeadline: false, dayStart: "zi_2300" });
  return { intent, day: d, m, a: dayAnswer(m, natal, intent, zone) };
})));

describe("dayAnswer", () => {
  it("covers every kind of day", () => {
    expect(new Set(cases.flat().map((c) => c.a.kind))).toEqual(new Set(["good", "release", "gentle", "quiet", "rest"]));
  });
  it("uses no Chinese or technical terms in its sentences, and gives the Chinese terms beside them", () => {
    for (const { a } of cases.flat()) {
      const text = [a.headline, a.do, a.avoid, a.theme, ...a.why.map((w) => w.text)].join(" ");
      expect(text).not.toMatch(/\p{Script=Han}|qimen|palace|officer|pillar|branch|\bstem|shi chen|tactical|energy|undefined|null/iu);
      for (const t of [a.themeZh, ...a.why.flatMap((w) => w.zh)]) expect(t).toMatch(/^\p{Script=Han}+( \p{Script=Han}+)*$/u);
      for (const w of a.why) expect(w.zh.length, w.text).toBeGreaterThan(0);
    }
  });
  it("keeps the same kind of day whatever the hour, and names only the engine's best window", () => {
    for (const [morning, evening] of cases) {
      expect(morning!.a.kind).toBe(evening!.a.kind);
      for (const { a, m } of [morning!, evening!]) {
        expect(a.time?.index).toBe(m.best?.index);
        expect(a.why.map((w) => w.source)).toEqual(["almanac", "chart", "time"]);
        expect(a.why[1]!.mark === "yes").toBe(m.signals.bazi === "green");
      }
    }
  });
  it("says so when only an early or late time is left, and never presents it as a green light", () => {
    const outside = cases.flat().filter((c) => c.a.time?.outside);
    expect(outside.length).toBeGreaterThan(0);
    for (const { a } of outside) {
      expect(a.tone).not.toBe("green");
      expect(a.why[2]!.text).toMatch(/early|late/);
      if (a.kind === "good") expect(a.headline).toMatch(/early|late/);
    }
  });
  it("says why the time is good, or what is missing when none is left", () => {
    // Late evening too, so that some days have no good time left.
    const late = INTENTS.flatMap((intent) => Array.from({ length: 24 }, (_, d) => {
      const m = buildToday({ epochMs: at(d + 1, 22), natal, config: DEFAULT_SCHOOL_CONFIG, zone, longitude: 103.85, intent, isFixedDeadline: false, dayStart: "zi_2300" });
      return { m, a: dayAnswer(m, natal, intent, zone) };
    }));
    const seen = new Set<string>();
    for (const { a, m } of [...cases.flat(), ...late]) {
      const text = a.why[2]!.text;
      seen.add(a.time?.strength ?? "none");
      if (!a.time) { expect(text).toMatch(/no helpful sign|both against/); continue; }
      const h = m.hours[a.time.index]!;
      expect(text).toMatch(/The sign of (opening|rest and ease|growth) sits with your topic/);
      expect(text.includes("nothing stands in its way")).toBe(a.time.strength === "strong");
      expect(text.includes("less lucky")).toBe(!h.huangDao);
      expect(text.includes("at odds with your birth day")).toBe(h.clashesNatalDay);
    }
    expect([...seen].sort()).toEqual(["none", "strong", "usable"]);
  });
  it("gives the day a theme that stays the same whatever the hour or topic", () => {
    for (const [morning, evening] of cases) {
      expect(morning!.a.theme).toBe(evening!.a.theme);
      expect(morning!.a.theme).toBe(cases[morning!.day]![0]!.a.theme);
    }
    expect(new Set(cases.flat().map((c) => c.a.theme)).size).toBe(10);
  });
  it("never tells anyone to put off medical care", () => {
    for (const { a } of cases.flat().filter((c) => c.intent === "medical")) {
      expect(a.avoid).toBe("Putting off care you need.");
      expect(a.do).not.toMatch(/another day/);
    }
  });
  it("answers for a fixed time: that hour, its strength, and first move or response by the hour stem", () => {
    const seen = new Set<string>();
    for (const { m, intent } of cases.flat()) {
      if (intent === "medical") continue;
      for (let i = m.currentIndex; i < m.hours.length; i++) {
        const a = dayAnswer(m, natal, intent, zone, i), h = m.hours[i]!;
        expect(a.time!.index).toBe(i);
        expect(answeredHour(m, intent, i).index).toBe(i);
        expect({ strong: "green", usable: "amber", mixed: "amber", weak: "red" }[a.time!.strength]).toBe(h.colour);
        const first = ["jia", "yi", "bing", "ding", "wu"].includes(h.hourPillar.stem);
        expect(a.why[2]!.text).toContain(first ? "favours making the first move" : "favours responding");
        expect(a.kind).toBe(dayAnswer(m, natal, intent, zone).kind);
        expect([a.headline, a.do, a.avoid, a.theme, ...a.why.map((w) => w.text)].join(" ")).not.toMatch(/\p{Script=Han}|qimen|palace|\bstem|\bhost|\bguest|undefined|null/iu);
        seen.add(a.time!.strength);
      }
    }
    expect([...seen].sort()).toEqual(["mixed", "strong", "usable", "weak"]);
  });
  it("saves the hour the answer is about", () => {
    for (const { m, intent } of cases.flat()) {
      const { index, state } = answeredHour(m, intent, null);
      expect(index).toBe(m.best?.index ?? m.currentIndex);
      if (m.best && m.signals.tongShu === "green" && m.signals.bazi === "green" && state !== "constructive_release") expect(state).toBe("peak_alignment");
    }
  });
});
