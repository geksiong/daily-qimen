import { describe, expect, it } from "vitest";
import { annualStars, extraStarBranches, stemStarBranches, YEAR_CYCLE_STARS, type StarYear, type YearStar } from "../annualStars";
import { BRANCHES, STEMS, type Branch, type Stem } from "../glossary";
import { clashes } from "../lookupTables";

const BING_WU: StarYear = { stem: "bing", branch: "wu_branch" };
const DING_WEI: StarYear = { stem: "ding", branch: "wei" };
/** For rules that do not depend on the stem. */
const anyStem = (branch: Branch): StarYear => ({ stem: "jia", branch });

describe("annual stars", () => {
  it("matches the 丁未 year table in 《协纪辨方书》 卷十八", () => {
    const table: [Branch, string][] = [
      ["wei", "tai_sui"], ["shen", "tai_yang"], ["you", "sang_men"], ["xu", "tai_yin"], ["hai", "guan_fu"], ["zi", "si_fu"],
      ["chou", "sui_po"], ["yin", "long_de"], ["mao", "bai_hu"], ["chen", "fu_de"], ["si", "diao_ke"], ["wu_branch", "bing_fu"],
    ];
    for (const [birth, star] of table) expect(annualStars(birth, DING_WEI).cycle, birth).toBe(star);
  });

  it("matches a published 2026 丙午 chart for all twelve animals", () => {
    // The main modern source's 2026 chart (DOMAIN §3.6, VERIFICATION V2.10). Only the stars the engine places.
    // The chart prints 文昌 under 巳; the verse and two other 2026 lists give 申, which the engine follows.
    const chart: Record<Branch, string[]> = {
      zi: ["sui_po", "zai_sha", "tian_ku", "tian_chu", "tang_fu"], chou: ["long_de", "zi_wei", "sui_sha", "guo_yin"], yin: ["bai_hu"], mao: ["fu_de", "tian_xi", "tao_hua", "tian_de"],
      chen: ["diao_ke", "gua_su"], si: ["bing_fu", "lu_xun"], wu_branch: ["tai_sui", "jiang_xing"], wei: ["tai_yang", "sui_he"],
      shen: ["sang_men", "yi_ma", "gu_chen", "wen_chang"], you: ["tai_yin", "hong_luan"], xu: ["guan_fu", "hua_gai"], hai: ["si_fu", "yue_de", "jie_sha"],
    };
    for (const b of BRANCHES) {
      const { cycle, extras } = annualStars(b, BING_WU);
      expect([cycle, ...extras], b).toEqual(chart[b]);
    }
  });

  it("matches published 2027 丁未 lists", () => {
    // Stars the engine places, from each practitioner's list (VERIFICATION V2.10). Lists are partial, so each star is checked, not the whole set.
    const lists: Record<string, Partial<Record<Branch, YearStar[]>>> = {
      赵振鸿: {
        zi: ["yue_de", "si_fu", "tao_hua"], chou: ["tang_fu", "sui_po"], yin: ["zi_wei", "long_de", "guo_yin", "tian_xi"], mao: ["jiang_xing", "bai_hu"],
        chen: ["tian_de", "gua_su"], si: ["yi_ma", "tian_chu", "diao_ke"], wu_branch: ["sui_he", "lu_xun", "bing_fu"], wei: ["hua_gai", "tai_sui"],
        shen: ["tai_yang", "hong_luan", "jie_sha", "gu_chen"], you: ["wen_chang", "sang_men", "zai_sha"], xu: ["tai_yin"], hai: ["guan_fu", "tian_ku"],
      },
      麦玲玲: {
        zi: ["yue_de", "tao_hua"], chou: ["tang_fu", "sui_po"], yin: ["tian_xi", "guo_yin", "zi_wei", "long_de"], mao: ["jiang_xing", "bai_hu"],
        chen: ["tian_de", "gua_su"], si: ["yi_ma", "tian_chu", "diao_ke"], wu_branch: ["lu_xun", "sui_he", "bing_fu"], wei: ["hua_gai"],
        shen: ["tai_yang", "hong_luan", "gu_chen"], you: ["wen_chang", "sang_men", "zai_sha"], xu: ["tai_yin"], hai: ["guan_fu"],
      },
      王均景: {
        zi: ["si_fu", "yue_de", "tao_hua"], chou: ["sui_po"], yin: ["long_de", "zi_wei", "tian_xi"], mao: ["bai_hu", "jiang_xing"],
        chen: ["fu_de", "tian_de", "gua_su"], si: ["yi_ma", "diao_ke"], wu_branch: ["bing_fu", "sui_he", "lu_xun"], wei: ["tai_sui", "hua_gai"],
        shen: ["tai_yang", "hong_luan", "jie_sha", "gu_chen"], you: ["sang_men", "wen_chang", "zai_sha"], xu: ["tai_yin"], hai: ["guan_fu", "tian_ku"],
      },
    };
    for (const [who, list] of Object.entries(lists)) for (const b of BRANCHES) {
      const { cycle, extras } = annualStars(b, DING_WEI);
      expect([cycle, ...extras], `${who} ${b}`).toEqual(expect.arrayContaining(list[b]!));
    }
  });

  it("follows the stem verses in 《古今图书集成》 艺术典 卷568 for every stem", () => {
    // Rows of its 天干吉凶星例 table, 甲 to 癸, typed separately from the engine's table.
    const HANZI = "子丑寅卯辰巳午未申酉戌亥";
    const rows = { lu_xun: "寅卯巳午巳午申酉亥子", wen_chang: "巳午申酉申酉亥戌寅卯", tian_chu: "巳午子巳午申寅午酉亥", tang_fu: "酉戌子丑子丑卯辰午未", guo_yin: "戌亥丑寅丑寅辰巳未申" };
    STEMS.forEach((s: Stem, i) => {
      const want = Object.fromEntries(Object.entries(rows).map(([star, row]) => [star, BRANCHES[HANZI.indexOf(row[i]!)]]));
      expect(stemStarBranches(s), s).toEqual(want);
    });
  });

  it("starts 天哭 at 午 in a Rat year and moves it back", () => {
    expect(BRANCHES.map((y) => extraStarBranches(y).tian_ku)).toEqual(["wu_branch", "si", "chen", "mao", "yin", "chou", "zi", "hai", "xu", "you", "shen", "wei"]);
  });

  it("moves only the stem stars between two Goat years", () => {
    const at = (star: YearStar, stem: Stem) => BRANCHES.find((b) => annualStars(b, { stem, branch: "wei" }).extras.some((s) => s === star));
    expect([at("wen_chang", "yi"), at("wen_chang", "ding")]).toEqual(["wu_branch", "you"]); // 乙未 2015, 丁未 2027
    expect([at("tian_ku", "yi"), at("tian_ku", "ding")]).toEqual(["hai", "hai"]);
  });

  it("places the further stars of a Goat year", () => {
    expect(extraStarBranches("wei")).toEqual({
      hong_luan: "shen", tian_xi: "yin", yi_ma: "si", tao_hua: "zi",
      jiang_xing: "mao", hua_gai: "wei", gu_chen: "shen", gua_su: "chen",
      sui_he: "wu_branch", tian_de: "chen", yue_de: "zi", zi_wei: "yin",
      jie_sha: "shen", zai_sha: "you", sui_sha: "xu", tian_ku: "hai",
    });
    expect(annualStars("shen", DING_WEI).extras).toEqual(["hong_luan", "gu_chen", "jie_sha"]);
    expect(annualStars("chou", DING_WEI).extras).toEqual(["tang_fu"]);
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
      expect([s.tian_de, s.yue_de, s.zi_wei].map((b) => annualStars(b, anyStem(y)).cycle), y).toEqual(["fu_de", "si_fu", "long_de"]);
    }
  });

  it("gives each animal a different cycle star every year", () => {
    for (const y of BRANCHES) expect(new Set(BRANCHES.map((b) => annualStars(b, anyStem(y)).cycle)).size).toBe(YEAR_CYCLE_STARS.length);
  });
});
