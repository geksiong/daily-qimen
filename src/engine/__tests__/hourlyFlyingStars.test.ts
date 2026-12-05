import { expect, it } from "vitest";
import type { Branch, PalaceNumber } from "../glossary";
import { hourlyFlyingStars } from "../hourlyFlyingStars";

const layout: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];

it("matches all seven sample moment charts' bottom-right numbers", () => {
  const samples: [Branch, Branch, number[]][] = [
    ["hai", "hai", [8, 4, 6, 7, 9, 2, 3, 5, 1]],
    ["zi", "wu_branch", [6, 2, 4, 5, 7, 9, 1, 3, 8]],
    ["wei", "xu", [4, 9, 2, 3, 5, 7, 8, 1, 6]],
    ["hai", "you", [6, 2, 4, 5, 7, 9, 1, 3, 8]],
    ["you", "chen", [4, 9, 2, 3, 5, 7, 8, 1, 6]],
    ["wei", "you", [3, 8, 1, 2, 4, 6, 7, 9, 5]],
    ["si", "xu", [7, 3, 5, 6, 8, 1, 2, 4, 9]],
  ];

  for (const [day, hour, expected] of samples) {
    const stars = hourlyFlyingStars(day, hour, "yang");
    expect(layout.map((palace) => stars[palace])).toEqual(expected);
  }
});

it("reverses the hourly center and palace flight in the yin half", () => {
  const ziHour = hourlyFlyingStars("zi", "zi", "yin");
  const chouHour = hourlyFlyingStars("zi", "chou", "yin");
  expect(ziHour[5]).toBe(9);
  expect(ziHour[6]).toBe(8);
  expect(chouHour[5]).toBe(8);
  expect(chouHour[6]).toBe(7);
});
