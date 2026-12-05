import { describe, expect, it } from "vitest";
import { starVitality } from "../qimenStarVitality";

describe("Nine-Star vitality", () => {
  it.each([
    ["ying", 2, 5, "旺"],  // Fire generates Earth.
    ["chong", 4, 4, "相"], // Wood matches Wood.
    ["ying", 3, 3, "休"],  // Wood generates Fire.
    ["fu_star", 8, 2, "囚"], // Wood controls Earth.
    ["rui", 4, 1, "废"],   // Wood controls Earth.
  ] as const)("scores %s in palace %i", (star, palace, dots, state) => {
    expect(starVitality(star, palace, 4)).toEqual({ dots, state });
  });

  it("makes center Tian Qin mirror Tian Rui's host palace", () => {
    for (const ruiPalace of [1, 2, 3, 4, 6, 7, 8, 9] as const) {
      expect(starVitality("qin", 5, ruiPalace)).toEqual(starVitality("rui", ruiPalace, ruiPalace));
    }
  });

  it("uses Tian Qin's own palace when it flies out of the center", () => {
    expect(starVitality("qin", 6, 4)).toEqual({ dots: 5, state: "旺" });
  });
});
