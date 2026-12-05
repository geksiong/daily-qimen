import { BRANCH_INFO, PALACE_RING, type Branch, type PalaceNumber } from "./glossary";

/** Eight ten-year stages, starting at the birth-year branch and moving clockwise. */
export function qimenAgeRanges(yearBranch: Branch): Partial<Record<PalaceNumber, { start: number; end: number }>> {
  const startPalace = BRANCH_INFO[yearBranch].palace;
  const startIndex = PALACE_RING.indexOf(startPalace);
  return Object.fromEntries(PALACE_RING.map((_, index) => [
    PALACE_RING[(startIndex + index) % PALACE_RING.length],
    { start: index * 10 + 1, end: (index + 1) * 10 },
  ]));
}
