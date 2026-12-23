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

  it("matches a published 2026 丙午 chart for all twelve animals", () => {
    // The main modern source's 2026 chart (DOMAIN §3.6, VERIFICATION V2.10). Only the stars the engine places.
    const chart: Record<Branch, string[]> = {
      zi: ["sui_po", "zai_sha"], chou: ["long_de", "zi_wei", "sui_sha"], yin: ["bai_hu"], mao: ["fu_de", "tian_xi", "tao_hua", "tian_de"],
      chen: ["diao_ke", "gua_su"], si: ["bing_fu"], wu_branch: ["tai_sui", "jiang_xing"], wei: ["tai_yang", "sui_he"],
      shen: ["sang_men", "yi_ma", "gu_chen"], you: ["tai_yin", "hong_luan"], xu: ["guan_fu", "hua_gai"], hai: ["si_fu", "yue_de", "jie_sha"],
    };
    for (const b of BRANCHES) {
      const { cycle, extras } = annualStars(b, "wu_branch");
      expect([cycle, ...extras], b).toEqual(chart[b]);
    }
  });

  it("places the further stars of a Goat year", () => {
    expect(extraStarBranches("wei")).toEqual({
      hong_luan: "shen", tian_xi: "yin", yi_ma: "si", tao_hua: "zi",
      jiang_xing: "mao", hua_gai: "wei", gu_chen: "shen", gua_su: "chen",
      sui_he: "wu_branch", tian_de: "chen", yue_de: "zi", zi_wei: "yin",
      jie_sha: "shen", zai_sha: "you", sui_sha: "xu",
    });
    expect(annualStars("shen", "wei").extras).toEqual(["hong_luan", "gu_chen", "jie_sha"]);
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

  it("follows the 三煞 rule in 《协纪辨方书》 卷三 for every year", () => {
    // 申子辰 → 巳午未，亥卯未 → 申酉戌，寅午戌 → 亥子丑，巳酉丑 → 寅卯辰
    const rule: [Branch[], Branch, Branch, Branch][] = [
      [["shen", "zi", "chen"], "si", "wu_branch", "wei"], [["hai", "mao", "wei"], "shen", "you", "xu"],
      [["yin", "wu_branch", "xu"], "hai", "zi", "chou"], [["si", "you", "chou"], "yin", "mao", "chen"],
    ];
    for (const [years, jie, zai, sui] of rule) for (const y of years) expect(extraStarBranches(y), y).toMatchObject({ jie_sha: jie, zai_sha: zai, sui_sha: sui });
  });

  it("pairs 岁合 by 六合 and keeps 天德 月德 紫微 with their cycle stars", () => {
    const pairs: [Branch, Branch][] = [["zi", "chou"], ["yin", "hai"], ["mao", "xu"], ["chen", "you"], ["si", "shen"], ["wu_branch", "wei"]];
    for (const [a, b] of pairs) {
      expect(extraStarBranches(a).sui_he).toBe(b);
      expect(extraStarBranches(b).sui_he).toBe(a);
    }
    for (const y of BRANCHES) {
      const s = extraStarBranches(y);
      expect([s.tian_de, s.yue_de, s.zi_wei].map((b) => annualStars(b, y).cycle), y).toEqual(["fu_de", "si_fu", "long_de"]);
    }
  });

  it("gives each animal a different cycle star every year", () => {
    for (const y of BRANCHES) expect(new Set(BRANCHES.map((b) => annualStars(b, y).cycle)).size).toBe(YEAR_CYCLE_STARS.length);
  });
});
