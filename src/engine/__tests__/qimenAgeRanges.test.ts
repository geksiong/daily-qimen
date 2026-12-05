import { describe, expect, it } from "vitest";
import type { PalaceNumber } from "../glossary";
import { qimenAgeRanges } from "../qimenAgeRanges";

describe("Qimen birth-chart age ranges", () => {
  it("starts at the birth-year branch and moves clockwise in ten-year stages", () => {
    const ranges = qimenAgeRanges("shen");
    expect(([2, 7, 6, 1, 8, 3, 4, 9] as PalaceNumber[]).map((palace) => ranges[palace])).toEqual([
      { start: 1, end: 10 }, { start: 11, end: 20 },
      { start: 21, end: 30 }, { start: 31, end: 40 },
      { start: 41, end: 50 }, { start: 51, end: 60 },
      { start: 61, end: 70 }, { start: 71, end: 80 },
    ]);
    expect(ranges[5]).toBeUndefined();
  });

  it("also starts correctly from a branch in a shared palace", () => {
    expect(qimenAgeRanges("chou")[8]).toEqual({ start: 1, end: 10 });
    expect(qimenAgeRanges("chou")[3]).toEqual({ start: 11, end: 20 });
  });
});
