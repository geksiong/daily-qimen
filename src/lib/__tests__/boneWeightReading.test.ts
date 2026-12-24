import { describe, expect, it } from "vitest";
import { BONE_WEIGHT_INTERPRETATIONS } from "@/content/boneWeightInterpretations";
import { BONE_WEIGHT_POEMS } from "@/content/boneWeightPoems";
import { BONE_WEIGHT_TRANSLATIONS } from "@/content/boneWeightTranslations";
import { boneWeightReading } from "../boneWeightReading";

describe("bone weight reading", () => {
  it("has one English rendering for every traditional verse", () => {
    expect(BONE_WEIGHT_POEMS).toHaveLength(52);
    expect(BONE_WEIGHT_TRANSLATIONS).toHaveLength(BONE_WEIGHT_POEMS.length);
    expect(BONE_WEIGHT_TRANSLATIONS.every((translation) => translation.trim().length > 0)).toBe(true);
    expect(BONE_WEIGHT_INTERPRETATIONS).toHaveLength(52);
    expect(BONE_WEIGHT_INTERPRETATIONS.every((interpretation) => interpretation.trim().length > 0)).toBe(true);
  });

  it("matches the published 3.7 liang example", () => {
    const reading = boneWeightReading(37);
    expect(reading.poem).toContain("此命般般事不成");
    expect(reading.translation).toContain("Many plans fail");
    expect(reading.interpretation).toContain("unreliable");
  });

  it("covers 2.1 to 7.2 liang and nothing outside", () => {
    expect(boneWeightReading(21).poem).toBe(BONE_WEIGHT_POEMS[0]);
    expect(boneWeightReading(72).poem).toBe(BONE_WEIGHT_POEMS[51]);
    const none = { poem: null, translation: null, interpretation: null };
    expect(boneWeightReading(20)).toEqual(none);
    expect(boneWeightReading(73)).toEqual(none);
  });
});
