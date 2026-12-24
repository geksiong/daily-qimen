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
      expect(m.selected.window.branch).toBe("wei"); // 未 runs 13:00–15:00
      expect(m.almanac.officer).toBe("cheng");
      expect(m.signals.qimen).toBe(m.selected.qimen.signal);
      expect(m.resolution.state).toBeTruthy();
    }
  });
  it("rolls over to the next day once the late-evening Zi window starts", () => {
    expect(buildToday({ ...base, epochMs: at(29, 22, 59) }).date.day).toBe(29);
    // With True Solar Time, Zi starts at 23:00 by the sun ≈ 23:53 clock in Singapore.
    expect(buildToday({ ...base, config: { ...DEFAULT_SCHOOL_CONFIG, use_true_solar_time: true }, epochMs: at(29, 23, 30) }).date.day).toBe(29);
    expect(buildToday({ ...base, epochMs: at(29, 23, 30) }).date.day).toBe(30);
    const late = buildToday({ ...base, epochMs: at(29, 23, 59) });
    expect(late.date.day).toBe(30);
    expect(late.selected.window.branch).toBe("zi");
  });
  it("honours a scrubber selection", () => {
    expect(buildToday({ ...base, epochMs: at(29, 9), selectedIndex: 2 }).selectedIndex).toBe(2);
  });
  it("describes the transit: 丁 day vs 戊 Day Master is a Direct Resource (nourishes)", () => {
    const m = buildToday({ ...base, epochMs: at(29, 14) });
    expect(m.transit).toMatchObject({ relation: "nourishes", tenGod: "zheng_yin" });
  });
  it("offers one best window from now on, whatever the scrubber shows, and never a red one", () => {
    const seen = new Set<string>();
    let outside = 0;
    for (const intent of INTENTS) for (let day = 20; day <= 29; day++) for (const hour of [1, 9, 15, 22]) {
      const m = buildToday({ ...base, intent, epochMs: at(day, hour) });
      const ahead = m.hours.flatMap((h, i) => (i >= m.currentIndex ? [{ h, i }] : []));
      const good = ahead.filter(({ h }) => h.colour === "green" || (h.colour === "amber" && h.qimen.signal === "green"));
      const inDay = good.filter(({ h }) => h.daytime), pool = inDay.length ? inDay : good;
      const pick = pool.find(({ h }) => h.colour === "green") ?? pool[0];
      expect(m.best && { index: m.best.index, strength: m.best.strength }).toEqual(pick ? { index: pick.i, strength: pick.h.colour === "green" ? "strong" : "usable" } : null);
      if (pick) expect(m.best!.outside === null).toBe(pick.h.daytime);
      if (m.best?.outside === "early") expect(pick!.h.window.branch).toBe("mao"); // about 05:00–07:00
      seen.add(m.best?.strength ?? "none");
      if (m.best?.outside) outside++;
      if (day === 29) expect(buildToday({ ...base, intent, epochMs: at(day, hour), selectedIndex: 0 }).best).toEqual(m.best);
    }
    expect([...seen].sort()).toEqual(["none", "strong", "usable"]);
    expect(outside).toBeGreaterThan(0);
  });
  it("changes the year star at Li Chun, not on 1 January or at Lunar New Year", () => {
    const ox = computeNatal({ date: "1997-06-15", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
    const star = (epochMs: number) => buildToday({ ...base, natal: ox, epochMs }).yearStar;
    expect(star(Date.UTC(2027, 0, 15))).toBe("long_de"); // still 丙午
    expect(star(liChunOf(2027) - 1000)).toBe("long_de");
    expect(star(liChunOf(2027))).toBe("sui_po"); // 丁未; Lunar New Year is 6 February
  });
});
