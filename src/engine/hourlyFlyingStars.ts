/** Hourly purple-white flying stars (流时飞星), separate from Qimen's nine stars. */
import { BRANCHES, type Branch, type PalaceNumber } from "./glossary";
import type { Dun } from "./lookupTables";

const FLY_PATH: readonly PalaceNumber[] = [5, 6, 7, 8, 9, 1, 2, 3, 4];
const wrapNine = (n: number): number => ((n - 1 + 18) % 9) + 1;

function ziHourCenter(dayBranch: Branch, dun: Dun): number {
  if (["zi", "wu_branch", "mao", "you"].includes(dayBranch)) return dun === "yang" ? 1 : 9;
  if (["chen", "xu", "chou", "wei"].includes(dayBranch)) return dun === "yang" ? 4 : 6;
  return dun === "yang" ? 7 : 3;
}

export function hourlyFlyingStars(dayBranch: Branch, hourBranch: Branch, dun: Dun): Record<PalaceNumber, number> {
  const direction = dun === "yang" ? 1 : -1;
  const center = wrapNine(ziHourCenter(dayBranch, dun) + direction * BRANCHES.indexOf(hourBranch));
  return Object.fromEntries(FLY_PATH.map((palace, step) => [palace, wrapNine(center + direction * step)])) as Record<PalaceNumber, number>;
}
