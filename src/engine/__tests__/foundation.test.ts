import { describe, expect, it } from "vitest";
import { Duty, EarthBranch, HeavenStem, TenStar, TwelveStar } from "tyme4ts";
import {
  BRANCHES, BRANCH_INFO, OFFICERS, OFFICER_INFO, STEMS, STEM_INFO, TEN_GODS, TEN_GOD_INFO,
  TERMS, TERM_COUNT, TWELVE_GODS, TWELVE_GOD_INFO,
} from "../glossary";
import { DEFAULT_SCHOOL_CONFIG, changedSettings, resetSettings, configChip, parseSchoolConfig } from "../schoolConfig";
import { equationOfTimeMinutes, formatOffsetBadge, trueSolarTime, wallToInstant } from "../solarTime";
import { computePillars, type PillarInput } from "../tymeAdapter";

const hanzi = (p: { hanzi: string }) => p.hanzi;

describe("glossary", () => {
  it("has unique ids across all categories", () => {
    expect(Object.keys(TERMS).length).toBe(TERM_COUNT);
  });
  it("stem/branch/officer/twelve-god/ten-god order matches tyme4ts indices", () => {
    expect(STEMS.map((s) => STEM_INFO[s].hanzi)).toEqual(HeavenStem.NAMES);
    expect(BRANCHES.map((b) => BRANCH_INFO[b].hanzi)).toEqual(EarthBranch.NAMES);
    expect(OFFICERS.map((o) => OFFICER_INFO[o].hanzi)).toEqual(Duty.NAMES);
    expect(TWELVE_GODS.map((g) => TWELVE_GOD_INFO[g].hanzi)).toEqual(TwelveStar.NAMES);
    expect(TEN_GODS.map((t) => TEN_GOD_INFO[t].hanzi)).toEqual(TenStar.NAMES);
  });
});

describe("schoolConfig", () => {
  it("defaults to the first option of every setting", () => {
    expect(DEFAULT_SCHOOL_CONFIG).toMatchObject({
      bazi_zi_hour: "split", qimen_layout: "zhuan_pan", qimen_ju_method: "zhi_run",
      qimen_center_borrow: "kun_2", five_yellow_basis: "annual", san_sha_basis: "day",
      qimen_void_basis: "by_chart", qimen_horse_basis: "by_chart",
    });
  });
  it("drops invalid values and unknown keys, keeps valid ones", () => {
    const c = parseSchoolConfig('{"qimen_layout":"fei_pan","qimen_ju_method":"bogus","extra":1}');
    expect(c.qimen_layout).toBe("fei_pan");
    expect(c.qimen_ju_method).toBe("zhi_run");
    expect(c).not.toHaveProperty("extra");
  });
  it("survives malformed JSON", () => {
    expect(parseSchoolConfig("{not json")).toEqual(DEFAULT_SCHOOL_CONFIG);
  });
  it("lists and resets changed settings, for all keys or only some", () => {
    const c = parseSchoolConfig({ use_true_solar_time: true, qimen_layout: "fei_pan", bazi_yong_shen_method: "manual", bazi_manual_favourable: ["fire"] });
    expect(changedSettings(DEFAULT_SCHOOL_CONFIG)).toEqual([]);
    expect(changedSettings(c).sort()).toEqual(["bazi_yong_shen_method", "qimen_layout", "use_true_solar_time"]);
    expect(resetSettings(c)).toEqual(DEFAULT_SCHOOL_CONFIG);
    expect(resetSettings(c, ["use_true_solar_time", "qimen_layout"])).toEqual({ ...DEFAULT_SCHOOL_CONFIG, bazi_yong_shen_method: "manual", bazi_manual_favourable: ["fire"] });
  });
  it("keeps True Solar Time as saved, and off when unset", () => {
    expect(parseSchoolConfig({ use_true_solar_time: true }).use_true_solar_time).toBe(true);
    expect(parseSchoolConfig({}).use_true_solar_time).toBe(false);
  });
  it("moves profiles saved with the old day default to by_chart", () => {
    expect(parseSchoolConfig({ qimen_void_basis: "day", qimen_horse_basis: "day" })).toEqual(DEFAULT_SCHOOL_CONFIG);
  });
  it("moves profiles saved with the old deity default, but keeps other deity choices", () => {
    const pair = (qimen_deity_pair: string) => parseSchoolConfig({ qimen_deity_pair }).qimen_deity_pair;
    expect(pair("bai_hu_xuan_wu")).toBe("yang_gou_chen_zhu_que");
    expect(pair("yin_gou_chen_zhu_que")).toBe("yin_gou_chen_zhu_que");
    expect(pair("always_bai_hu_xuan_wu")).toBe("always_bai_hu_xuan_wu");
  });
  it("parses independent hour-based Qimen marker overrides", () => {
    const c = parseSchoolConfig({ qimen_void_basis: "hour", qimen_horse_basis: "hour" });
    expect(c.qimen_void_basis).toBe("hour");
    expect(c.qimen_horse_basis).toBe("hour");
    expect(configChip(c)).toBe("转盘 · 置闰 · 寄坤 · 时空 · 时马");
  });
  it("reads the deity setting saved under its old name", () => {
    expect(parseSchoolConfig({ qimen_yin_dun_deities: "gou_chen_zhu_que" }).qimen_deity_pair).toBe("yin_gou_chen_zhu_que");
    expect(parseSchoolConfig({ qimen_yin_dun_deities: "bai_hu_xuan_wu" }).qimen_deity_pair).toBe("yang_gou_chen_zhu_que");
    expect(parseSchoolConfig({ qimen_yin_dun_deities: "gou_chen_zhu_que", qimen_deity_pair: "yang_gou_chen_zhu_que" }).qimen_deity_pair).toBe("yang_gou_chen_zhu_que");
  });
  it("falls back from manual Yong Shen when no elements are chosen", () => {
    expect(parseSchoolConfig({ bazi_yong_shen_method: "manual" }).bazi_yong_shen_method).toBe("strength");
    const c = parseSchoolConfig({ bazi_yong_shen_method: "manual", bazi_manual_favourable: ["fire", "fire", "plasma"] });
    expect(c.bazi_yong_shen_method).toBe("manual");
    expect(c.bazi_manual_favourable).toEqual(["fire"]);
  });
  it("renders the config chip", () => {
    expect(configChip(DEFAULT_SCHOOL_CONFIG)).toBe("转盘 · 置闰 · 寄坤");
  });
});

describe("solarTime", () => {
  it("approximates the Equation of Time extremes", () => {
    expect(equationOfTimeMinutes(42)).toBeCloseTo(-14.2, 0); // ~11 Feb
    expect(equationOfTimeMinutes(307)).toBeCloseTo(16.4, 0); // ~3 Nov
  });
  it("applies longitude correction against the zone meridian", () => {
    const { epochMs } = wallToInstant({ year: 2024, month: 6, day: 15, hour: 12, minute: 0, second: 0 }, "Asia/Shanghai");
    expect(trueSolarTime(epochMs, "Asia/Shanghai", 116.4).longitudeCorrectionMinutes).toBeCloseTo(-14.4, 5);
  });
  it("uses the DST offset as the reference meridian", () => {
    const { epochMs, offsetMinutes } = wallToInstant({ year: 2024, month: 7, day: 1, hour: 12, minute: 0, second: 0 }, "America/New_York");
    expect(offsetMinutes).toBe(-240);
    expect(trueSolarTime(epochMs, "America/New_York", -74.006).longitudeCorrectionMinutes).toBeCloseTo(-56.02, 1);
  });
  it("flags wall times inside a DST gap", () => {
    expect(wallToInstant({ year: 2024, month: 3, day: 10, hour: 2, minute: 30, second: 0 }, "America/New_York").shiftedFromGap).toBe(true);
    expect(wallToInstant({ year: 2024, month: 3, day: 10, hour: 4, minute: 30, second: 0 }, "America/New_York").shiftedFromGap).toBe(false);
  });
  it("rejects unknown zones", () => {
    expect(() => wallToInstant({ year: 2024, month: 1, day: 1, hour: 0, minute: 0, second: 0 }, "Mars/Olympus")).toThrow();
  });
  it("formats the offset badge", () => {
    expect(formatOffsetBadge(-18.4)).toBe("−18 min");
    expect(formatOffsetBadge(0.2)).toBe("±0 min");
    expect(formatOffsetBadge(7.6)).toBe("+8 min");
  });
});

const at = (zone: string, y: number, mo: number, d: number, h: number, mi = 0) =>
  wallToInstant({ year: y, month: mo, day: d, hour: h, minute: mi, second: 0 }, zone).epochMs;

const pillars = (over: Partial<PillarInput> & Pick<PillarInput, "epochMs" | "zone">) =>
  computePillars({
    longitude: null,
    timeKnown: true,
    config: { use_true_solar_time: false, bazi_zi_hour: "split" },
    ...over,
  });

const four = (r: ReturnType<typeof computePillars>) => [r.year, r.month, r.day, r.hour].map((p) => (p ? hanzi(p) : null)).join(" ");

describe("computePillars", () => {
  it("B01 sanity: 2000-01-01 12:00 Beijing", () => {
    expect(four(pillars({ epochMs: at("Asia/Shanghai", 2000, 1, 1, 12), zone: "Asia/Shanghai" }))).toBe("己卯 丙子 戊午 戊午");
  });

  it("Zi hour: split keeps the day, unified advances it (corrected provider mapping)", () => {
    const epochMs = at("Asia/Shanghai", 2024, 3, 10, 23, 30);
    expect(four(pillars({ epochMs, zone: "Asia/Shanghai" }))).toBe("甲辰 丁卯 癸酉 甲子");
    expect(four(pillars({ epochMs, zone: "Asia/Shanghai", config: { use_true_solar_time: false, bazi_zi_hour: "unified" } })))
      .toBe("甲辰 丁卯 甲戌 甲子");
  });

  it("year and month change at the Li Chun instant (2024-02-04 16:27 UTC+8)", () => {
    expect(four(pillars({ epochMs: at("Asia/Shanghai", 2024, 2, 4, 16), zone: "Asia/Shanghai" })).slice(0, 5)).toBe("癸卯 乙丑");
    expect(four(pillars({ epochMs: at("Asia/Shanghai", 2024, 2, 4, 17), zone: "Asia/Shanghai" })).slice(0, 5)).toBe("甲辰 丙寅");
  });

  it("D8: London births compare the UTC instant with Li Chun (08:27 UTC)", () => {
    // 09:00 London wall time is after Li Chun. Feeding 09:00 to tyme4ts naively (as if Beijing) would give 癸卯.
    expect(pillars({ epochMs: at("Europe/London", 2024, 2, 4, 8), zone: "Europe/London" }).year.hanzi).toBe("癸卯");
    expect(pillars({ epochMs: at("Europe/London", 2024, 2, 4, 9), zone: "Europe/London" }).year.hanzi).toBe("甲辰");
  });

  it("True Solar Time can move the hour pillar (Kashgar on Beijing clock)", () => {
    const epochMs = at("Asia/Shanghai", 2024, 6, 1, 12, 30);
    const clock = pillars({ epochMs, zone: "Asia/Shanghai", longitude: 75.99 });
    const tst = pillars({ epochMs, zone: "Asia/Shanghai", longitude: 75.99, config: { use_true_solar_time: true, bazi_zi_hour: "split" } });
    expect(clock.hour?.branch).toBe("wu_branch");
    expect(tst.tstApplied).toBe(true);
    expect(tst.tstOffsetMinutes).toBeLessThan(-170);
    expect(tst.hour?.branch).toBe("si");
  });

  it("unknown birth time: no hour pillar, TST not applied", () => {
    const r = pillars({
      epochMs: at("Asia/Shanghai", 2000, 1, 1, 12), zone: "Asia/Shanghai", longitude: 116.4, timeKnown: false,
      config: { use_true_solar_time: true, bazi_zi_hour: "split" },
    });
    expect(r.hour).toBeNull();
    expect(r.tstApplied).toBe(false);
    expect(r.day.hanzi).toBe("戊午");
  });

  it("leaves the global tyme4ts provider untouched", async () => {
    const { LunarHour } = await import("tyme4ts");
    const before = LunarHour.provider;
    pillars({ epochMs: at("Asia/Shanghai", 2024, 3, 10, 23, 30), zone: "Asia/Shanghai" });
    expect(LunarHour.provider).toBe(before);
  });
});

describe("calendarDay", () => {
  it("labels 2026-11-29 (cross-checked against tyme4ts probes)", async () => {
    const { calendarDay } = await import("../tymeAdapter");
    expect(calendarDay(2026, 11, 29)).toEqual({
      lunarLabel: "丙午年 十月廿一", solarTerm: "小雪", solarTermDay: 7, officer: "cheng", twelveGod: "ming_tang",
    });
  });
  it("formats the reference chart's lunar date and hour", async () => {
    const { lunarDateTimeLabel } = await import("../tymeAdapter");
    expect(lunarDateTimeLabel({ year: 1980, month: 10, day: 24, hour: 8, minute: 25, second: 0 }))
      .toBe("一九八〇年九月十六日辰时");
  });
});
