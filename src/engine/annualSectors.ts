/**
 * Compass sectors traditionally left undisturbed for a whole year (DOMAIN §6.5). Pure. Shown only: direction advice (§7)
 * and signals (§5) keep using the config-driven San Sha and Five Yellow of §6.3.
 */
import { BRANCHES, BRANCH_INFO, type Branch, type PalaceNumber } from "./glossary";
import { branchOfIndex } from "./lookupTables";
import { annualCenter, fiveYellowPalace, sanShaPalace } from "./tongShuEngine";

export const YEAR_SECTORS = ["five_yellow", "tai_sui", "sui_po", "san_sha"] as const;
export type YearSectorId = (typeof YEAR_SECTORS)[number];

export interface YearSector {
  id: YearSectorId;
  /** Eight-direction palace; null when the Five Yellow is in the centre. */
  palace: PalaceNumber | null;
  /** Compass degrees clockwise from north. `from` is greater than `to` when the sector crosses north. Null in the centre. */
  bearing: { from: number; to: number } | null;
  /** Set when the affliction sits on one branch (15°) rather than a whole direction (45°). */
  branch: Branch | null;
}

const PALACE_CENTRE: Record<Exclude<PalaceNumber, 5>, number> = { 1: 0, 8: 45, 3: 90, 4: 135, 9: 180, 2: 225, 7: 270, 6: 315 };
const around = (centre: number, half: number) => ({ from: (centre - half + 360) % 360, to: (centre + half) % 360 });

/** `year` is a Li Chun year. */
export function annualSectors(year: number): YearSector[] {
  const index = (((year - 4) % 12) + 12) % 12;
  const branch = branchOfIndex(index), opposite = branchOfIndex((index + 6) % 12);
  const whole = (id: YearSectorId, palace: PalaceNumber | null): YearSector => ({
    id, palace, branch: null, bearing: palace === null || palace === 5 ? null : around(PALACE_CENTRE[palace], 22.5),
  });
  // Each branch is one of the 24 mountains: 子 is due north, and each later branch is 30° further round.
  const mountain = (id: YearSectorId, b: Branch): YearSector => ({
    id, palace: BRANCH_INFO[b].palace, branch: b, bearing: around(BRANCHES.indexOf(b) * 30, 7.5),
  });
  return [
    whole("five_yellow", fiveYellowPalace(annualCenter(year))),
    mountain("tai_sui", branch),
    mountain("sui_po", opposite),
    whole("san_sha", sanShaPalace(branch)),
  ];
}
