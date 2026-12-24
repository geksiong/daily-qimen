/** Shi Chen windows, natal helper, scrubber and date finder. Structural + spec-conformance checks. */
import { describe, expect, it } from "vitest";
import { DAY_RULE_POINTS, findDates, evaluateHours, dayExclusions, type NatalFacts } from "../dateFinder";
import { computeNatal, parseBirth } from "../natal";
import { DEFAULT_SCHOOL_CONFIG, type SchoolConfig } from "../schoolConfig";
import { shiChenWindows } from "../shiChen";
import { instantToWall, trueSolarTime } from "../solarTime";
import { dayAlmanac } from "../tongShuEngine";

const cfg = (over: Partial<SchoolConfig> = {}): SchoolConfig => ({ ...DEFAULT_SCHOOL_CONFIG, ...over });
const HOUR = 3_600_000;

describe("shiChenWindows", () => {
  it("zi_2300 without TST: 12 contiguous two-hour blocks from 23:00 the previous evening", () => {
    const w = shiChenWindows({ year: 2026, month: 11, day: 29 }, { zone: "Asia/Singapore", longitude: null, useTrueSolarTime: false, dayStart: "zi_2300" });
    expect(w).toHaveLength(12);
    expect(instantToWall(w[0]!.startEpochMs, "Asia/Singapore")).toMatchObject({ day: 28, hour: 23, minute: 0 });
    for (let i = 0; i < 12; i++) expect(w[i]!.endEpochMs - w[i]!.startEpochMs).toBe(2 * HOUR);
    for (let i = 1; i < 12; i++) expect(w[i]!.startEpochMs).toBe(w[i - 1]!.endEpochMs);
  });
  it("midnight mode: 13 segments with early and late Zi", () => {
    const w = shiChenWindows({ year: 2026, month: 11, day: 29 }, { zone: "Asia/Singapore", longitude: null, useTrueSolarTime: false, dayStart: "midnight" });
    expect(w).toHaveLength(13);
    expect([w[0]!.part, w[12]!.part]).toEqual(["early", "late"]);
    expect(w[12]!.endEpochMs - w[0]!.startEpochMs).toBe(24 * HOUR);
  });
  it("TST shifts block edges in clock time, and each edge reads as an odd hour in TST", () => {
    // Singapore runs on UTC+8 at 103.85°E: longitude −65 min, EoT on 29 Nov ≈ +12 min → TST ≈ clock − 53 min.
    const opts = { zone: "Asia/Singapore", longitude: 103.85, useTrueSolarTime: true, dayStart: "zi_2300" as const };
    const w = shiChenWindows({ year: 2026, month: 11, day: 29 }, opts);
    const wuStart = w[6]!.startEpochMs; // 午 starts 11:00 TST
    expect(instantToWall(wuStart, "Asia/Singapore")).toMatchObject({ hour: 11, minute: 53 });
    const tst = trueSolarTime(wuStart, "Asia/Singapore", 103.85).wall;
    expect(tst.hour * 60 + tst.minute + tst.second / 60).toBeCloseTo(11 * 60, 0);
  });
});

describe("computeNatal", () => {
  it("B01 from birth data, with Gui Ren from the Day Master 戊 (丑未)", () => {
    const n = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" }, cfg({ use_true_solar_time: false }));
    expect([n.pillars.year, n.pillars.month, n.pillars.day, n.pillars.hour].map((p) => p?.hanzi).join(" ")).toBe("己卯 丙子 戊午 戊午");
    expect(n.guiRen).toEqual(["chou", "wei"]);
    expect(n.analysis.yongShen.strength).toBe("strong");
  });
  it("unknown time uses noon and drops the hour pillar", () => {
    const n = computeNatal({ date: "2000-01-01", time: null, zone: "Asia/Shanghai", longitude: 116.4, luckDirectionBasis: "F" }, cfg());
    expect(n.pillars.hour).toBeNull();
    expect(n.timeKnown).toBe(false);
  });
  it("rejects malformed input", () => {
    expect(() => parseBirth("2000-1-1", null)).toThrow();
    expect(() => parseBirth("2000-01-01", "7pm")).toThrow();
  });
});

const NATAL: NatalFacts = { dayBranch: "wu_branch", yearBranch: "mao", favourable: ["wood", "metal", "water"], guiRen: ["chou", "wei"] };
const PLACE = { zone: "Asia/Singapore", longitude: 103.85, config: cfg(), dayStart: "zi_2300" as const };

describe("scrubber colours", () => {
  it("colour equals the count of (huang dao, no clash, Qimen green)", () => {
    for (const h of evaluateHours({ year: 2026, month: 11, day: 29 }, "general", NATAL, PLACE)) {
      const n = Number(h.huangDao) + Number(!h.clashesNatalDay) + Number(h.qimen.signal === "green");
      expect(h.colour).toBe(n === 3 ? "green" : n === 2 ? "amber" : "red");
      expect(h.clashesNatalDay).toBe(h.hourPillar.branch === "zi"); // 子 clashes natal 午
    }
  });
});

describe("findDates", () => {
  const result = findDates({ start: { year: 2026, month: 12, day: 1 }, days: 30, intent: "contract", natal: NATAL, place: PLACE });

  it("scans every day, excludes clash/破/Si Jue/Si Li days, returns ≤ 10 sorted days", () => {
    expect(result.scanned).toBe(30);
    expect(result.top.length).toBeGreaterThan(0);
    expect(result.top.length).toBeLessThanOrEqual(10);
    for (let i = 1; i < result.top.length; i++) expect(result.top[i - 1]!.total).toBeGreaterThanOrEqual(result.top[i]!.total);
    const excludedKeys = new Set(result.excluded.map((e) => `${e.date.month}-${e.date.day}`));
    for (const d of result.top) {
      expect(excludedKeys.has(`${d.date.month}-${d.date.day}`)).toBe(false);
      expect(["zi", "you"]).not.toContain(d.dayPillar.branch); // 子 clashes natal 午, 酉 clashes natal 卯
      expect(d.officer).not.toBe("po");
    }
  });
  it("windows never clash the natal day branch and are at most 3 per day", () => {
    for (const d of result.top) {
      expect(d.windows.length).toBeLessThanOrEqual(3);
      for (const w of d.windows) expect(w.branch).not.toBe("zi");
    }
  });
  it("explains each score: rule points add up, and a red Qimen signal always has a reason", () => {
    for (const d of result.top) {
      expect(d.reasons.reduce((n, r) => n + DAY_RULE_POINTS[r], 0)).toBe(d.dayScore);
      expect(d.dayScore + d.windows[0]!.score).toBe(d.total);
      expect(d.support.length > 0).toBe(d.reasons.includes("favourable_or_gui_ren"));
      for (const w of d.windows) {
        expect(w.qimenReasons.length === 0).toBe(w.qimenSignal === "green");
        expect((w.huangDao && w.qimenSignal === "green" ? 20 : 0) + (w.guiRen ? 10 : 0)).toBe(w.score);
      }
    }
  });
  it("release-class intents keep 破 and clash days", () => {
    const a = dayAlmanac({ year: 2026, month: 12, day: 1 }, "Asia/Singapore", cfg());
    const fake = { ...a, officer: "po" as const };
    expect(dayExclusions(fake, "career", NATAL)).toContain("po_day");
    expect(dayExclusions(fake, "release", NATAL)).not.toContain("po_day");
  });
  it("never offers windows that have already ended", () => {
    const now = Date.UTC(2026, 11, 1, 8); // 16:00 in Singapore on the first day searched
    const r = findDates({ start: { year: 2026, month: 12, day: 1 }, days: 30, intent: "contract", natal: NATAL, place: PLACE, notBeforeEpochMs: now });
    for (const d of r.top) for (const w of d.windows) expect(w.endEpochMs).toBeGreaterThan(now);
  });
  it("offers only daytime times when asked, still ranked by the total shown", () => {
    const r = findDates({ start: { year: 2026, month: 12, day: 1 }, days: 30, intent: "contract", natal: NATAL, place: PLACE, daytimeOnly: true });
    const all = [...r.top, ...r.others];
    for (const d of all) {
      expect(d.dayScore + d.windows[0]!.score).toBe(d.total);
      for (const w of d.windows) {
        const { hour } = instantToWall((w.startEpochMs + w.endEpochMs) / 2, PLACE.zone);
        expect(hour >= 7 && hour < 21).toBe(true);
      }
    }
    for (let i = 1; i < all.length; i++) expect(all[i - 1]!.total).toBeGreaterThanOrEqual(all[i]!.total);
  });
  it("accounts for every day: ranked or excluded", () => {
    expect(result.top.length + result.others.length + result.excluded.length).toBe(30);
  });
  it("reports progress", () => {
    const seen: number[] = [];
    findDates({ start: { year: 2026, month: 12, day: 1 }, days: 30, intent: "general", natal: NATAL, place: PLACE, onProgress: (d) => seen.push(d) });
    expect(seen.at(-1)).toBe(30);
  });
});
