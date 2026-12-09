import { BRANCH_INFO, ELEMENT_INFO, PALACE_INFO, STEM_INFO, type Branch, type Element, type PalaceNumber, type Stem } from "./glossary";

export type StemVitality = { dots: 1 | 2 | 3 | 4 | 5; monthScore: number; palaceScore: number };

/** The charts rank 囚 (stem controls host) above 休 (stem produces host), unlike the usual 旺相休囚死 order. */
function hostScore(stem: Element, host: Element): number {
  if (stem === host) return 5; // 旺
  if (ELEMENT_INFO[host].produces === stem) return 4; // 相
  if (ELEMENT_INFO[stem].controls === host) return 3; // 囚
  if (ELEMENT_INFO[stem].produces === host) return 2; // 休
  return 1; // 死
}

/**
 * Heaven-stem vitality combines the month branch and the palace, unlike the palace-only Nine Stars.
 * Inferred from 18 sample charts and confirmed by 3 more (189 stems); none falls in a 午, 未 or 申 month.
 */
export function stemVitality(stem: Stem, monthBranch: Branch, palace: PalaceNumber): StemVitality {
  const element = STEM_INFO[stem].element;
  const monthScore = hostScore(element, BRANCH_INFO[monthBranch].element);
  const palaceScore = hostScore(element, PALACE_INFO[palace].element);
  const dots = Math.min(5, Math.max(1, monthScore + palaceScore - 3)) as StemVitality["dots"];
  return { dots, monthScore, palaceScore };
}
