import { ELEMENT_INFO, PALACE_INFO, QIMEN_STAR_INFO, type PalaceNumber, type QimenStar } from "./glossary";

export type StarVitality = { dots: 1 | 2 | 3 | 4 | 5; state: "废" | "囚" | "休" | "相" | "旺" };

/** Nine-Star vitality depends on the host palace, not the birth month or Dun. */
export function starVitality(star: QimenStar, palace: PalaceNumber, ruiPalace: PalaceNumber): StarVitality {
  // In the center, Tian Qin borrows Tian Rui's host palace (禽芮同宫).
  const host = star === "qin" && palace === 5 ? ruiPalace : palace;
  const starElement = QIMEN_STAR_INFO[star].element;
  const palaceElement = PALACE_INFO[host].element;

  if (ELEMENT_INFO[starElement].produces === palaceElement) return { dots: 5, state: "旺" };
  if (starElement === palaceElement) return { dots: 4, state: "相" };
  if (ELEMENT_INFO[palaceElement].produces === starElement) return { dots: 3, state: "休" };
  if (ELEMENT_INFO[starElement].controls === palaceElement) return { dots: 2, state: "囚" };
  return { dots: 1, state: "废" };
}
