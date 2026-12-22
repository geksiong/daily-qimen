import { describe, expect, it } from "vitest";
import { annualStars } from "@/engine/annualStars";
import { BRANCHES, BRANCH_INFO } from "@/engine/glossary";
import { clashes } from "@/engine/lookupTables";
import { starRule } from "../starRule";

const byHanzi = (h: string) => BRANCHES.find((b) => BRANCH_INFO[b].hanzi === h)!;

describe("starRule", () => {
  it("ends on the animal that carries the star, for every year and animal", () => {
    for (const year of BRANCHES) for (const birth of BRANCHES) {
      const s = annualStars(birth, year);
      for (const star of [s.cycle, ...s.extras]) {
        const text = starRule(star, year);
        const target = star === "tai_sui" ? /itself, (.)\./ : /→ (.)\.$/;
        expect(target.exec(text)?.[1], `${year} ${star}`).toBe(BRANCH_INFO[birth].hanzi);
      }
    }
  });
  it("states relations that hold: opposites, trio places and season neighbours", () => {
    for (const year of BRANCHES) {
      const hz = BRANCH_INFO[year].hanzi;
      for (const star of ["yi_ma", "tian_xi"] as const) {
        const [, from, to] = /(.) → (.)\.$/.exec(starRule(star, year))!;
        expect(clashes(byHanzi(from!), byHanzi(to!)), `${year} ${star}`).toBe(true);
      }
      const jiang = /: (.)(.)(.) → (.)/.exec(starRule("jiang_xing", year))!;
      expect(jiang[4]).toBe(jiang[2]);
      const gai = /: (.)(.)(.) → (.)/.exec(starRule("hua_gai", year))!;
      expect(gai[4]).toBe(gai[3]);
      const pos = (h: string) => BRANCHES.indexOf(byHanzi(h));
      const gu = /: (.)(.)(.) → (.)/.exec(starRule("gu_chen", year))!;
      expect(gu.slice(1, 4)).toContain(hz);
      expect(pos(gu[4]!)).toBe((pos(gu[3]!) + 1) % 12);
      const gua = /: (.)(.)(.) → (.)/.exec(starRule("gua_su", year))!;
      expect(pos(gua[4]!)).toBe((pos(gua[1]!) + 11) % 12);
    }
  });
});
