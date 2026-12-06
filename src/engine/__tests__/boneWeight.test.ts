import { describe, expect, it } from "vitest";
import { BONE_WEIGHT_POEMS } from "@/content/boneWeightPoems";
import { BONE_WEIGHT_INTERPRETATIONS } from "@/content/boneWeightInterpretations";
import { DAY_WEIGHTS, HOUR_WEIGHTS, MONTH_WEIGHTS, YEAR_WEIGHTS } from "@/content/boneWeightTables";
import { BONE_WEIGHT_TRANSLATIONS } from "@/content/boneWeightTranslations";
import { calculateBoneWeight } from "../boneWeight";

describe("bone weight", () => {
  it("has one English rendering for every traditional verse", () => {
    expect(BONE_WEIGHT_POEMS).toHaveLength(52);
    expect(BONE_WEIGHT_TRANSLATIONS).toHaveLength(BONE_WEIGHT_POEMS.length);
    expect(BONE_WEIGHT_TRANSLATIONS.every((translation) => translation.trim().length > 0)).toBe(true);
    expect(BONE_WEIGHT_INTERPRETATIONS).toHaveLength(52);
    expect(BONE_WEIGHT_INTERPRETATIONS.every((interpretation) => interpretation.trim().length > 0)).toBe(true);
    expect([YEAR_WEIGHTS.length, MONTH_WEIGHTS.length, DAY_WEIGHTS.length, HOUR_WEIGHTS.length]).toEqual([60, 12, 30, 12]);
  });

  it("matches the published 1990 example", () => {
    const result = calculateBoneWeight("1990-03-15", "10:30");
    expect(result.lunar.yearName).toBe("庚午");
    expect([result.lunar.month, result.lunar.day]).toEqual([2, 19]);
    expect([result.yearWeight, result.monthWeight, result.dayWeight, result.hourWeight, result.total]).toEqual([9, 7, 5, 16, 37]);
    expect(result.poem).toContain("此命般般事不成");
    expect(result.translation).toContain("Many plans fail");
    expect(result.interpretation).toContain("unreliable");
  });

  it("uses the published weights throughout the second half of the year cycle", () => {
    expect(calculateBoneWeight("1970-06-01", "12:00").yearWeight).toBe(9); // 庚戌
    expect(calculateBoneWeight("1972-06-01", "12:00").yearWeight).toBe(5); // 壬子
    expect(calculateBoneWeight("1980-06-01", "12:00").yearWeight).toBe(8); // 庚申
  });

  it("advances the lunar day at 23:00 and uses Zi hour", () => {
    const before = calculateBoneWeight("2024-02-09", "22:59");
    const after = calculateBoneWeight("2024-02-09", "23:00");
    expect(before.lunar.yearName).toBe("癸卯");
    expect(after.lunar.yearName).toBe("甲辰");
    expect(after.lunar.day).toBe(1);
    expect(after.hourBranch).toBe("子");
  });

  it("rejects impossible dates and times", () => {
    expect(() => calculateBoneWeight("2025-02-29", "12:00")).toThrow();
    expect(() => calculateBoneWeight("2024-02-29", "24:00")).toThrow();
  });
});
