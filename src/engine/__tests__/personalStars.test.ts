import { describe, expect, it } from "vitest";
import { personalStarRule } from "@/lib/starRule";
import { annualForecast, forecastExport, yearSummary } from "../annualForecast";
import { computeNatal } from "../natal";
import { personalStarBranches, personalStarsAt } from "../personalStars";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";

/** B01: 己卯 丙子 戊午 戊午. */
const birth = { date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" as const };
const natal = computeNatal(birth, DEFAULT_SCHOOL_CONFIG);

describe("personal stars (DOMAIN §3.7)", () => {
  it("places each star from the right natal pillar", () => {
    expect(personalStarBranches(natal)).toEqual({
      gui_ren: { day: ["chou", "wei"] }, // 甲戊庚牛羊
      yi_ma: { year: ["si"], day: ["shen"] }, // 亥卯未在巳, 寅午戌在申
      tao_hua: { year: ["zi"], day: ["mao"] }, // 亥卯未子, 寅午戌卯
      kong_wang: { day: ["zi", "chou"] }, // 戊午 is in the 甲寅 xun
    });
  });

  it("reports every star on a branch, with the pillars that place it", () => {
    expect(personalStarsAt(natal, "zi")).toEqual([{ star: "tao_hua", from: ["year"] }, { star: "kong_wang", from: ["day"] }]);
    expect(personalStarsAt(natal, "you")).toEqual([]);
  });

  it("merges the year and day branches when they agree", () => {
    const same = { ...natal, pillars: { ...natal.pillars, year: natal.pillars.day } };
    expect(personalStarsAt(same, "shen")).toEqual([{ star: "yi_ma", from: ["year", "day"] }]);
  });

  it("appears on the year, its months and the export", () => {
    const f = annualForecast(natal, 2027);
    expect(f.personal).toEqual([{ star: "gui_ren", from: ["day"] }]); // 未
    const nobleman = f.months.filter((m) => m.personal.some((h) => h.star === "gui_ren")).map((m) => m.pillar.branch);
    expect(nobleman).toEqual(["wei", "chou"]);
    expect(forecastExport(f).personal_stars).toEqual(["gui_ren: from natal.day"]);
  });

  it("does not need a birth time", () => {
    const n = computeNatal({ ...birth, time: null }, DEFAULT_SCHOOL_CONFIG);
    expect(annualForecast(n, 2027).personal).toEqual(annualForecast(natal, 2027).personal);
  });

  it("states the placement rule", () => {
    expect(personalStarRule("gui_ren", natal)).toBe("From the Day Master: 戊 → 丑, 未.");
    expect(personalStarRule("yi_ma", natal)).toContain("year 卯 → 巳; day 午 → 申");
    expect(personalStarRule("kong_wang", natal)).toContain("戊午 → 子, 丑");
  });
});

describe("year summary", () => {
  it("lists exactly the months with a full outlook, or the leaning ones when there are none", () => {
    for (let y = 2000; y < 2060; y++) {
      const f = annualForecast(natal, y), s = yearSummary(f);
      for (const [group, outlook] of [[s.strong, "supportive"], [s.careful, "challenging"]] as const) {
        const full = f.months.filter((m) => m.outlook === outlook).length;
        expect(group.leaning).toBe(full === 0);
        if (full) expect(group.months).toHaveLength(full);
        for (const i of group.months) expect(group.leaning ? f.months[i]!.lean : f.months[i]!.outlook).toBe(outlook);
      }
      expect(s.strong.months.some((i) => s.careful.months.includes(i))).toBe(false);
    }
  });

  it("takes the theme from the stem, or from the branch when the stem has little effect", () => {
    const f = annualForecast(natal, 2027);
    const stem = f.reasons.find((r) => r.rule === "stem")!;
    expect(yearSummary(f).theme).toEqual({ god: "zheng_yin", favourable: false });
    const bound = { ...f, reasons: f.reasons.map((r) => (r === stem ? { ...stem, limit: "bound" as const } : r)) };
    expect(yearSummary(bound).theme).toEqual({ god: "jie_cai", favourable: false });
  });
});
