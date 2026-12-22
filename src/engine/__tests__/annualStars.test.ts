import { describe, expect, it } from "vitest";
import { annualStars, extraStarBranches, YEAR_CYCLE_STARS } from "../annualStars";
import { BRANCHES, type Branch } from "../glossary";
import { clashes } from "../lookupTables";

describe("annual stars", () => {
  it("matches the 丁未 year table in 《协纪辨方书》 卷十八", () => {
    const table: [Branch, string][] = [
      ["wei", "tai_sui"], ["shen", "tai_yang"], ["you", "sang_men"], ["xu", "tai_yin"], ["hai", "guan_fu"], ["zi", "si_fu"],
      ["chou", "sui_po"], ["yin", "long_de"], ["mao", "bai_hu"], ["chen", "fu_de"], ["si", "diao_ke"], ["wu_branch", "bing_fu"],
    ];
    for (const [birth, star] of table) expect(annualStars(birth, "wei").cycle, birth).toBe(star);
  });

  it("places the further stars of a Goat year", () => {
    expect(extraStarBranches("wei")).toEqual({
      hong_luan: "shen", tian_xi: "yin", yi_ma: "si", tao_hua: "zi",
      jiang_xing: "mao", hua_gai: "wei", gu_chen: "shen", gua_su: "chen",
    });
    expect(annualStars("shen", "wei").extras).toEqual(["hong_luan", "gu_chen"]);
    expect(annualStars("chou", "wei").extras).toEqual([]);
  });

  it("follows the 孤辰寡宿歌 for every year", () => {
    // 寅卯辰人怕巳丑，巳午未人畏申辰，申酉戌人嫌亥未，亥子丑人寅戌嗔
    const song: [Branch[], Branch, Branch][] = [
      [["yin", "mao", "chen"], "si", "chou"], [["si", "wu_branch", "wei"], "shen", "chen"],
      [["shen", "you", "xu"], "hai", "wei"], [["hai", "zi", "chou"], "yin", "xu"],
    ];
    for (const [years, gu, gua] of song) for (const y of years) expect(extraStarBranches(y), y).toMatchObject({ gu_chen: gu, gua_su: gua });
  });

  it("starts 红鸾 at 卯 in a Rat year and keeps 天喜 opposite", () => {
    expect(extraStarBranches("zi")).toMatchObject({ hong_luan: "mao", tian_xi: "you" });
    expect(extraStarBranches("chou").hong_luan).toBe("yin");
    for (const y of BRANCHES) {
      const s = extraStarBranches(y);
      expect(clashes(s.hong_luan, s.tian_xi), y).toBe(true);
    }
  });

  it("takes 将星 and 华盖 from the middle and storage branches of the trio", () => {
    expect(extraStarBranches("yin")).toMatchObject({ jiang_xing: "wu_branch", hua_gai: "xu" });
    expect(extraStarBranches("si")).toMatchObject({ jiang_xing: "you", hua_gai: "chou" });
    expect(extraStarBranches("shen")).toMatchObject({ jiang_xing: "zi", hua_gai: "chen" });
  });

  it("gives each animal a different cycle star every year", () => {
    for (const y of BRANCHES) expect(new Set(BRANCHES.map((b) => annualStars(b, y).cycle)).size).toBe(YEAR_CYCLE_STARS.length);
  });
});
