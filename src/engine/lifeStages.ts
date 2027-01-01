/**
 * Twelve life stages (十二长生, DOMAIN §3.10): where a stem stands in its cycle on each branch. Pure. Shown only: nothing is scored by it. VERIFY: V2.18
 * Yang stems run forward and yin stems backward (阳顺阴逆); earth follows fire (戊 with 丙, 己 with 丁).
 */
import { BRANCHES, STEMS, STEM_INFO, type Branch, type Stem } from "./glossary";

export const LIFE_STAGES = ["chang_sheng", "mu_yu", "guan_dai", "lin_guan", "di_wang", "shuai", "bing", "si", "mu", "jue", "tai", "yang"] as const;
export type LifeStage = (typeof LIFE_STAGES)[number];

/** The branch where each stem is at 长生. */
export const BIRTH_BRANCH: Record<Stem, Branch> = {
  jia: "hai", yi: "wu_branch", bing: "yin", ding: "you", wu: "yin", ji: "you", geng: "si", xin: "zi", ren: "shen", gui: "mao",
};

export function lifeStageOf(stem: Stem, branch: Branch): LifeStage {
  const steps = BRANCHES.indexOf(branch) - BRANCHES.indexOf(BIRTH_BRANCH[stem]);
  return LIFE_STAGES[((STEM_INFO[stem].polarity === "yang" ? steps : -steps) + 12) % 12]!;
}

/** The other school (阴阳同生同死): a yin stem is read at the stages of the yang stem of its element. Same as `lifeStageOf` for yang stems. */
export const sharedLifeStageOf = (stem: Stem, branch: Branch): LifeStage => {
  const i = STEMS.indexOf(stem);
  return lifeStageOf(STEMS[i - (i % 2)]!, branch);
};
