/** Optimal facing/backing direction for a Shi Chen + intent (DOMAIN §7). VERIFY: V2.7 */
import { PALACE_RING, type PalaceNumber, type QimenDoor } from "./glossary";
import { hourFacts, opposite } from "./qimenCommon";
import type { QimenIntentAnalysis, QimenPlate } from "./qimenEngine";
import { stemDirections } from "./tymeAdapter";

export interface DirectionAdvice {
  facing: PalaceNumber;
  backing: PalaceNumber;
  reason: "matter_palace" | QimenDoor;
}

const DOOR_RANK: readonly QimenDoor[] = ["kai", "xiu", "sheng"];

export function optimalDirection(
  plate: QimenPlate,
  analysis: QimenIntentAnalysis,
  excludedPalaces: readonly PalaceNumber[],
): DirectionAdvice | null {
  const allowed = PALACE_RING.filter((p) => !excludedPalaces.includes(p) && !plate.palaces[p].kongWang);
  const pick = (facing: PalaceNumber, reason: DirectionAdvice["reason"]): DirectionAdvice => ({ facing, backing: opposite(facing), reason });

  if (analysis.signal === "green" && allowed.includes(analysis.matterPalace)) return pick(analysis.matterPalace, "matter_palace");

  const joy = stemDirections(hourFacts(plate.hourPillar.index).hourStem).joy;
  for (const door of DOOR_RANK) {
    const candidates = allowed.filter((p) => plate.palaces[p].door === door);
    if (candidates.length) {
      const best = candidates.find((p) => p === joy) ?? candidates[0]!; // tie-break: Joy God, then ring order
      return pick(best, door);
    }
  }
  return null;
}
