import { describe, expect, it } from "vitest";
import { liChunOf } from "../annualForecast";
import { INTENTS } from "../intents";
import { computeNatal } from "../natal";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";
import { buildToday } from "../today";

const natal = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: 116.4, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
const at = (d: number, h: number, m = 0) => wallToInstant({ year: 2026, month: 11, day: d, hour: h, minute: m, second: 0 }, "Asia/Singapore").epochMs;
const base = { natal, config: DEFAULT_SCHOOL_CONFIG, zone: "Asia/Singapore", longitude: 103.85, intent: "general" as const, isFixedDeadline: false, dayStart: "zi_2300" as const };

describe("buildToday", () => {
  it("selects the window containing now and resolves a banner for every intent", () => {
    for (const intent of INTENTS) {
      const m = buildToday({ ...base, intent, epochMs: at(29, 14, 30) });
      expect(m.date).toEqual({ year: 2026, month: 11, day: 29 });
      expect(m.selected.window.branch).toBe("wei"); // 14:30 clock ≈ 13:37 TST → 未
      expect(m.almanac.officer).toBe("cheng");
      expect(m.signals.qimen).toBe(m.selected.qimen.signal);
      expect(m.resolution.state).toBeTruthy();
    }
  });
  it("rolls over to the next day once the late-evening Zi window starts", () => {
    // Zi starts 23:00 TST ≈ 23:53 clock in Singapore.
    expect(buildToday({ ...base, epochMs: at(29, 23, 30) }).date.day).toBe(29);
    const late = buildToday({ ...base, epochMs: at(29, 23, 59) });
    expect(late.date.day).toBe(30);
    expect(late.selected.window.branch).toBe("zi");
  });
  it("honours a scrubber selection and reports the next green window after it", () => {
    const m = buildToday({ ...base, epochMs: at(29, 9), selectedIndex: 2 });
    expect(m.selectedIndex).toBe(2);
    if (m.resolution.state === "await_window" && m.nextGreenIndex !== null) {
      expect(m.nextGreenIndex).toBeGreaterThan(2);
      expect(m.hours[m.nextGreenIndex]!.qimen.signal).toBe("green");
    }
  });
  it("describes the transit: 丁 day vs 戊 Day Master is a Direct Resource (nourishes)", () => {
    const m = buildToday({ ...base, epochMs: at(29, 14) });
    expect(m.transit).toMatchObject({ relation: "nourishes", tenGod: "zheng_yin" });
  });
  it("offers the first green window from now on, whatever the scrubber shows", () => {
    let found = 0, none = 0;
    for (const intent of INTENTS) for (const hour of [1, 9, 15, 22]) {
      const m = buildToday({ ...base, intent, epochMs: at(29, hour) });
      expect(buildToday({ ...base, intent, epochMs: at(29, hour), selectedIndex: 0 }).bestIndex).toBe(m.bestIndex);
      const green = m.hours.flatMap((h, i) => (i >= m.currentIndex && h.colour === "green" ? [i] : []));
      expect(m.bestIndex).toBe(green[0] ?? null);
      if (m.bestIndex === null) none++; else found++;
    }
    expect(found).toBeGreaterThan(0);
    expect(none).toBeGreaterThan(0);
  });
  it("changes the year star at Li Chun, not on 1 January or at Lunar New Year", () => {
    const ox = computeNatal({ date: "1997-06-15", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
    const star = (epochMs: number) => buildToday({ ...base, natal: ox, epochMs }).yearStar;
    expect(star(Date.UTC(2027, 0, 15))).toBe("long_de"); // still 丙午
    expect(star(liChunOf(2027) - 1000)).toBe("long_de");
    expect(star(liChunOf(2027))).toBe("sui_po"); // 丁未; Lunar New Year is 6 February
  });
});
