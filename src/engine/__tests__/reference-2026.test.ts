/**
 * Values published in an independent source: Joey Yap, Thriver's Guide 2026 (booklet PDF). Page numbers are PDF pages.
 * Never update an expected value here from the engine's own output.
 */
import { describe, expect, it } from "vitest";
import { annualSectors } from "../annualSectors";
import { BRANCH_INFO, BRANCHES } from "../glossary";
import { clashes, guiRenOf, horseOf, kongWangOfXun, peachOf, xunOf } from "../lookupTables";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";
import { dayAlmanac } from "../tongShuEngine";
import { computePillars, luckCycles } from "../tymeAdapter";

const zone = "Asia/Kuala_Lumpur"; // The booklet does not name a zone; its author is based in Kuala Lumpur.
const at = (year: number, month: number, day: number, hour: number, minute: number) => wallToInstant({ year, month, day, hour, minute, second: 0 }, zone).epochMs;
const chart = (epochMs: number) => {
  const p = computePillars({ epochMs, zone, longitude: null, timeKnown: true, config: { use_true_solar_time: false, bazi_zi_hour: "split" } });
  return [p.year, p.month, p.day, p.hour!].map((x) => x.hanzi).join(" ");
};

describe("Thriver's Guide 2026", () => {
  it("p. 4: the chart of the year, 4 Feb 2026 04:04", () => {
    expect(chart(at(2026, 2, 4, 4, 4))).toBe("丙午 庚寅 己酉 丙寅");
  });

  it("p. 51: the sample chart, a male born 16 Mar 1995 08:12, with its luck pillars", () => {
    const ms = at(1995, 3, 16, 8, 12);
    expect(chart(ms)).toBe("乙亥 己卯 丙午 壬辰");
    const luck = luckCycles(ms, "M");
    expect(luck.pillars.slice(0, 9).map((p) => p.pillar.hanzi)).toEqual(["戊寅", "丁丑", "丙子", "乙亥", "甲戌", "癸酉", "壬申", "辛未", "庚午"]);
    expect(luck.startOffset.years).toBe(3);
  });

  it("p. 51: Noble People, Sky Horse, Peach Blossom and Void of the sample chart", () => {
    expect([...guiRenOf("bing")].sort()).toEqual(["hai", "you"]);
    expect(horseOf("wu_branch")).toBe("shen");
    expect(peachOf("wu_branch")).toBe("mao");
    expect([...kongWangOfXun(xunOf(42))].sort()).toEqual(["mao", "yin"]); // 丙午 is 42 from 甲子 = 0
  });

  it.each([[10, "Rooster"], [13, "Rat"], [17, "Dragon"], [23, "Dog"], [25, "Rat"], [26, "Ox"]])("pp. 92–94: %i Feb is not suitable for the %s", (day, animal) => {
    const { dayPillar } = dayAlmanac({ year: 2026, month: 2, day }, zone, DEFAULT_SCHOOL_CONFIG);
    expect(BRANCHES.filter((b) => clashes(b, dayPillar.branch)).map((b) => BRANCH_INFO[b].animal)).toEqual([animal]);
  });

  it("p. 77: Five Yellow South, Tai Sui South 2, Sui Po North 2, Three Killings North", () => {
    expect(annualSectors(2026).map((s) => [s.id, s.palace, s.branch])).toEqual([
      ["five_yellow", 9, null], ["tai_sui", 9, "wu_branch"], ["sui_po", 1, "zi"], ["san_sha", 1, null],
    ]);
  });
});
