/** Display formatting shared by screens. */
import { BRANCH_INFO, PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, OFFICER_INFO, STEM_INFO, type Branch, type PalaceNumber, type QimenDoor, type Officer } from "@/engine/glossary";
import type { QimenSymbol } from "@/engine/intents";
import type { Formation } from "@/engine/qimenEngine";

export function formatTime(epochMs: number, zone: string): string {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(epochMs);
}
export const formatRange = (start: number, end: number, zone: string) => `${formatTime(start, zone)}–${formatTime(end, zone)}`;

export const shiChenHanzi = (b: Branch, part?: "early" | "late") => `${part === "early" ? "早" : part === "late" ? "晚" : ""}${BRANCH_INFO[b].hanzi}时`;

export const FORMATION_LABEL: Record<Formation, { hanzi: string; english: string }> = {
  fan_yin: { hanzi: "反吟", english: "Reversal" },
  fu_yin: { hanzi: "伏吟", english: "Stagnation" },
  ji_xing: { hanzi: "击刑", english: "Punishment Strike" },
  men_po: { hanzi: "门迫", english: "Door Oppression" },
  kong_wang: { hanzi: "空亡", english: "Void" },
};

/** Practitioner tokens are rendered "hanzi Pinyin" (UI_UX §2 token rules). */
export const tok = {
  officer: (o: Officer) => `${OFFICER_INFO[o].hanzi} ${OFFICER_INFO[o].pinyin}`,
  door: (d: QimenDoor | null) => (d ? `${QIMEN_DOOR_INFO[d].hanzi} ${QIMEN_DOOR_INFO[d].pinyin}` : "no door"),
  palace: (p: PalaceNumber) => `${PALACE_INFO[p].hanzi} ${PALACE_INFO[p].pinyin} (${PALACE_INFO[p].direction})`,
  branch: (b: Branch) => `${BRANCH_INFO[b].hanzi} ${BRANCH_INFO[b].pinyin}`,
  formation: (f: Formation | null) => (f ? `${FORMATION_LABEL[f].hanzi} ${FORMATION_LABEL[f].english}` : "no adverse formation"),
};

export const DIRECTION_NAME: Record<string, string> = {
  N: "North", NE: "North-east", E: "East", SE: "South-east", S: "South", SW: "South-west", W: "West", NW: "North-west", C: "Center",
};

/** Names an intent's Qimen symbol (用神). */
export function symbolText(sym: QimenSymbol): string {
  switch (sym.kind) {
    case "door": return `${QIMEN_DOOR_INFO[sym.id].hanzi} ${QIMEN_DOOR_INFO[sym.id].english}`;
    case "deity": return `${QIMEN_DEITY_INFO[sym.id].hanzi} ${QIMEN_DEITY_INFO[sym.id].english}`;
    case "star": return `${QIMEN_STAR_INFO[sym.id].hanzi} ${QIMEN_STAR_INFO[sym.id].english}`;
    case "heaven_stem": return `${STEM_INFO[sym.id].hanzi} on the heaven plate`;
    case "yi_ma": return "马 Travelling Horse palace";
    case "zhi_shi": return "Zhi Shi door's palace";
    case "hour_stem": return "Hour stem's palace";
  }
}
