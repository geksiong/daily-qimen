/** The verse, translation and reading note for a bone weight total. */
import { BONE_WEIGHT_INTERPRETATIONS } from "@/content/boneWeightInterpretations";
import { BONE_WEIGHT_POEMS } from "@/content/boneWeightPoems";
import { BONE_WEIGHT_TRANSLATIONS } from "@/content/boneWeightTranslations";

/** The texts start at 2.1 liang. */
const FIRST_TOTAL = 21;

export interface BoneWeightReading {
  poem: string | null;
  translation: string | null;
  interpretation: string | null;
}

/** `total` is in tenths of a liang. Every field is null outside the 2.1–7.2 liang chart. */
export function boneWeightReading(total: number): BoneWeightReading {
  const index = total - FIRST_TOTAL;
  return {
    poem: BONE_WEIGHT_POEMS[index] ?? null,
    translation: BONE_WEIGHT_TRANSLATIONS[index] ?? null,
    interpretation: BONE_WEIGHT_INTERPRETATIONS[index] ?? null,
  };
}
