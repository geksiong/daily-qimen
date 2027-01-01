import { describe, expect, it } from "vitest";
import { BRANCHES } from "@/engine/glossary";
import { STAR_COPY } from "@/content/annualForecastCopy";
import { YEAR_CYCLE_STARS } from "@/engine/annualStars";
import { OTHER_STAR_PINYIN, TRIOS, TRIO_STARS, trioStarBranches } from "../twelveStars";

describe("the trio set of twelve stars", () => {
  it("fills the twelve branches in order from 劫煞, for every trio", () => {
    expect(TRIO_STARS).toHaveLength(12);
    for (const trio of TRIOS) {
      const at = trioStarBranches(trio).map((b) => BRANCHES.indexOf(b));
      expect(at).toEqual(at.map((_, i) => (at[0]! + i) % 12));
    }
  });
  it("starts at 亥 for 寅午戌", () => {
    expect(trioStarBranches(["yin", "wu_branch", "xu"])[0]).toBe("hai");
  });
});

it("Learn covers every yearly star exactly once, and each has a table", () => {
  const listed = [...YEAR_CYCLE_STARS, ...TRIO_STARS.flatMap((x) => x.star ?? []), ...Object.keys(OTHER_STAR_PINYIN)];
  expect([...listed].sort()).toEqual(Object.keys(STAR_COPY).sort());
  for (const k of Object.keys(OTHER_STAR_PINYIN)) expect(["helpful", "care"]).toContain(STAR_COPY[k as keyof typeof STAR_COPY].tone);
});
