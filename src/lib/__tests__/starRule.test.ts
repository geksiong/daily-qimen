import { describe, expect, it } from "vitest";
import { annualStars } from "@/engine/annualStars";
import { BRANCHES, BRANCH_INFO, type Branch } from "@/engine/glossary";
import { pillarFromIndex } from "@/engine/tymeAdapter";
import { clashes } from "@/engine/lookupTables";
import { starRule } from "../starRule";

/** For rules that do not depend on the stem. */
const anyStem = (branch: Branch) => ({ stem: "jia" as const, branch });

const byHanzi = (h: string) => BRANCHES.find((b) => BRANCH_INFO[b].hanzi === h)!;

describe("starRule", () => {
  it("ends on the animal that carries the star, for all sixty years and every animal", () => {
    for (const year of Array.from({ length: 60 }, (_, i) => pillarFromIndex(i))) for (const birth of BRANCHES) {
      const s = annualStars(birth, year);
      for (const star of [s.cycle, ...s.extras]) {
        const text = starRule(star, year);
        const target = star === "tai_sui" ? /itself, (.)\./ : /→ (.)\.$/;
        expect(target.exec(text)?.[1], `${year.hanzi} ${star}`).toBe(BRANCH_INFO[birth].hanzi);
      }
      for (const star of s.added) expect(starRule(star, year).split("→ ")[1], `${year.hanzi} ${star}`).toContain(BRANCH_INFO[birth].hanzi);
    }
  });
  it("states relations that hold: opposites, trio places and season neighbours", () => {
    for (const year of BRANCHES) {
      const hz = BRANCH_INFO[year].hanzi;
      for (const star of ["yi_ma", "tian_xi"] as const) {
        const [, from, to] = /(.) → (.)\.$/.exec(starRule(star, anyStem(year)))!;
        expect(clashes(byHanzi(from!), byHanzi(to!)), `${year} ${star}`).toBe(true);
      }
      const jiang = /: (.)(.)(.) → (.)/.exec(starRule("jiang_xing", anyStem(year)))!;
      expect(jiang[4]).toBe(jiang[2]);
      const gai = /: (.)(.)(.) → (.)/.exec(starRule("hua_gai", anyStem(year)))!;
      expect(gai[4]).toBe(gai[3]);
      const pos = (h: string) => BRANCHES.indexOf(byHanzi(h));
      const gu = /: (.)(.)(.) → (.)/.exec(starRule("gu_chen", anyStem(year)))!;
      expect(gu.slice(1, 4)).toContain(hz);
      expect(pos(gu[4]!)).toBe((pos(gu[3]!) + 1) % 12);
      const gua = /: (.)(.)(.) → (.)/.exec(starRule("gua_su", anyStem(year)))!;
      expect(pos(gua[4]!)).toBe((pos(gua[1]!) + 11) % 12);
    }
  });
});
