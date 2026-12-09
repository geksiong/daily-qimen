import { describe, expect, it } from "vitest";
import { BRANCHES, BRANCH_INFO, STEMS, STEM_INFO, type PalaceNumber } from "../glossary";
import { stemVitality } from "../qimenStemVitality";

const LAYOUT: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];

/** Transcribed from sample charts: month branch, then heaven stem + dot count per palace in LAYOUT order. */
const SAMPLES = [
  ["birth 1", "戌", "癸1 壬1 乙3 戊3 辛5 丁2 丙1 庚3 己4"],
  ["birth 2", "戌", "己3 癸1 丁1 辛4 丙1 庚5 乙3 戊5 壬2"],
  ["birth 3", "巳", "戊2 壬3 庚2 己2 乙2 丁5 癸1 辛1 丙5"],
  ["birth 4", "巳", "丁5 己5 庚2 乙4 辛2 丙5 壬1 癸5 戊3"],
  ["birth 5", "戌", "壬1 癸1 己5 戊3 丁1 辛5 庚5 丙1 乙1"],
  ["birth 6", "亥", "辛2 乙3 己5 庚2 壬3 丁1 丙1 戊3 癸5"],
  ["birth 7", "卯", "丁5 乙4 壬1 己1 庚4 辛5 戊3 癸4 丙4"],
  ["birth 8", "丑", "癸1 己5 辛5 壬1 丁1 乙1 戊5 庚3 丙2"],
  ["birth 9", "寅", "壬1 戊2 庚4 辛3 癸1 丙4 乙5 己1 丁4"],
  ["moment 1", "寅", "丁5 乙4 壬1 己1 庚4 辛5 戊3 癸4 丙4"],
  ["moment 2", "寅", "己1 丁5 乙5 戊1 庚4 壬3 癸1 丙2 辛5"],
  ["moment 3", "卯", "己1 丁5 癸1 乙5 壬1 戊1 辛4 庚2 丙4"],
  ["moment 4", "卯", "乙5 辛1 己3 戊1 丙3 癸3 壬1 庚2 丁4"],
  ["moment 5", "辰", "戊3 癸1 丙1 乙5 己5 辛5 壬1 丁1 庚5"],
  ["moment 6", "寅", "己1 庚1 丙3 丁5 辛4 戊1 乙5 壬4 癸3"],
  ["moment 7", "寅", "辛3 丙5 乙5 癸1 戊3 壬3 己3 庚2 丁4"],
  ["moment 8", "子", "丁2 壬5 乙4 庚2 己5 戊2 辛3 丙1 癸5"],
  ["moment 9", "卯", "癸1 丁5 庚4 己1 丙3 壬3 辛4 乙5 戊1"],
  ["moment 10", "酉", "壬3 戊3 庚5 辛5 癸2 丙3 乙1 己2 丁3"],
  ["moment 11", "亥", "辛2 乙3 己5 庚2 壬3 丁1 丙1 戊3 癸5"],
  ["moment 12", "戌", "戊3 癸1 丙1 乙5 己5 辛5 壬1 丁1 庚5"],
] as const;

describe("heaven-stem vitality", () => {
  const readings = SAMPLES.flatMap(([sample, month, cells]) =>
    cells.split(" ").map((cell, i) => ({ sample, month, stem: cell[0], palace: LAYOUT[i], dots: Number(cell[1]) })));

  it("covers nine palaces in all 21 samples", () => {
    expect(readings).toHaveLength(189);
  });

  it.each(readings)("$sample: $stem in palace $palace, $month month → $dots", ({ month, stem, palace, dots }) => {
    const stemId = STEMS.find((s) => STEM_INFO[s].hanzi === stem)!;
    const branchId = BRANCHES.find((b) => BRANCH_INFO[b].hanzi === month)!;
    expect(stemVitality(stemId, branchId, palace).dots).toBe(dots);
  });
});
