/** Advisor's plain reading of the yearly Qimen chart (UI_UX §3.6a). It restates the chart and judges nothing new. Pure. */
import { QIMEN_REASON_PLAIN } from "@/content/qimenAnswerCopy";
import { AROUND_YOU, DIRECTION_FAULT_PLAIN, DIRECTION_SUPPORT, LUCKY_DIRECTION_PLAIN, YOUR_FAULT_PLAIN, YOUR_YEAR, YOUR_YEAR_UNMARKED } from "@/content/qimenYearCopy";
import { PALACE_INFO, type PalaceNumber } from "@/engine/glossary";
import type { QimenPlate } from "@/engine/qimenEngine";
import { palaceFaults, yearDoorDirections } from "@/engine/qimenYear";
import { DIRECTION_NAME } from "./format";

export interface QimenYearAnswer {
  directions: { direction: string; goodFor: string; notes: string[] }[];
  /** Null when the birth chart could not be worked out. */
  you: { headline: string; advice: string; around: string | null; cautions: string[] } | null;
  /** Set when the whole chart stands still or is turned around. */
  overall: string | null;
}

/** `self` is the palace of the birth day stem. */
export function qimenYearAnswer(plate: QimenPlate, self: PalaceNumber | null): QimenYearAnswer {
  const cell = self === null ? null : plate.palaces[self];
  return {
    directions: yearDoorDirections(plate).map((d) => ({
      direction: DIRECTION_NAME[PALACE_INFO[d.palace].direction]!,
      goodFor: LUCKY_DIRECTION_PLAIN[d.door]!,
      notes: [...(d.wonders.length ? [DIRECTION_SUPPORT] : []), ...d.faults.map((f) => DIRECTION_FAULT_PLAIN[f])],
    })),
    you: cell && { ...(cell.door ? YOUR_YEAR[cell.door] : YOUR_YEAR_UNMARKED), around: cell.deity && AROUND_YOU[cell.deity], cautions: palaceFaults(cell).map((f) => YOUR_FAULT_PLAIN[f]) },
    overall: plate.starFuYin || plate.doorFuYin ? QIMEN_REASON_PLAIN.fu_yin : plate.starFanYin || plate.doorFanYin ? QIMEN_REASON_PLAIN.fan_yin : null,
  };
}
