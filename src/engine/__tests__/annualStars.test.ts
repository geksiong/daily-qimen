import { describe, expect, it } from "vitest";
import { addedStarBranches, annualStars, extraStarBranches, furtherStarBranches, stemStarBranches, YEAR_CYCLE_STARS, YEAR_FURTHER_STARS, type YearFurtherStar, type StarYear, type YearStar } from "../annualStars";
import { BRANCHES, STEMS, type Branch, type Stem } from "../glossary";
import { clashes } from "../lookupTables";

const BING_WU: StarYear = { stem: "bing", branch: "wu_branch" };
const DING_WEI: StarYear = { stem: "ding", branch: "wei" };
/** For rules that do not depend on the stem. */
const anyStem = (branch: Branch): StarYear => ({ stem: "jia", branch });

/** Without the further stars, which have their own tests below. */
const further = new Set<string>(YEAR_FURTHER_STARS);
const coreStars = (b: Branch, year: StarYear) => { const { cycle, extras } = annualStars(b, year); return { cycle, extras: extras.filter((s) => !further.has(s)) }; };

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
    // 文昌 is under 巳 here and in the same source's 2026 book, which says 申 has only one good star (驿马). The verse and two other 2026 lists give 申.
    const chart: Record<Branch, string[]> = {
      zi: ["sui_po", "zai_sha", "tian_ku", "tian_chu", "tang_fu", "fei_ren"], chou: ["long_de", "zi_wei", "sui_sha", "guo_yin"], yin: ["bai_hu"], mao: ["fu_de", "tian_xi", "tao_hua", "tian_de"],
      chen: ["diao_ke", "gua_su", "ba_zuo"], si: ["bing_fu", "lu_xun", "wen_chang"], wu_branch: ["tai_sui", "jiang_xing"], wei: ["tai_yang", "sui_he"],
      shen: ["sang_men", "yi_ma", "gu_chen"], you: ["tai_yin", "hong_luan"], xu: ["guan_fu", "hua_gai", "wu_gui"], hai: ["si_fu", "yue_de", "jie_sha"],
    };
    for (const b of BRANCHES) {
      const { cycle, extras } = coreStars(b, BING_WU);
      expect([cycle, ...extras], b).toEqual(chart[b]);
    }
  });

  it("matches a published 2024 甲辰 list for all twelve animals", () => {
    // The main modern source, as reported in one Chinese and one English article series (January 2024; VERIFICATION V2.10). Only the stars the engine places.
    // 太岁 is given as 坐太岁, not as a star. The English one also lists 吊客 under 卯; the Chinese one has it under 寅 only, as here.
    const list: Record<Branch, YearStar[]> = {
      zi: ["bai_hu", "jiang_xing"], chou: ["fu_de", "gua_su", "tian_de"], yin: ["diao_ke", "yi_ma", "tian_ku", "ba_zuo", "lu_xun"], mao: ["bing_fu"],
      chen: ["tai_sui", "hua_gai"], si: ["tai_yang", "tian_xi", "gu_chen", "jie_sha", "wen_chang", "tian_chu"], wu_branch: ["sang_men", "zai_sha"], wei: ["tai_yin", "sui_sha"],
      shen: ["guan_fu", "wu_gui"], you: ["si_fu", "tao_hua", "sui_he", "yue_de", "tang_fu", "fei_ren"], xu: ["sui_po", "guo_yin"], hai: ["long_de", "hong_luan", "zi_wei"],
    };
    for (const b of BRANCHES) {
      const { cycle, extras } = coreStars(b, { stem: "jia", branch: "chen" });
      expect([cycle, ...extras], b).toEqual(list[b]);
    }
  });

  it("matches published 2022 壬寅, 2023 癸卯 and 2025 乙巳 forecasts, which leave some stars out", () => {
    // The main modern source: 2022 and 2023 from news articles, 2025 from its own book (VERIFICATION V2.10). `named` is what the source puts on that animal; `unnamed` is what the engine
    // places there and the source does not name on any animal. 太岁, 岁破 and (2025) 岁合 are covered as Tai Sui relations, and 桃花 in 2023 as 咸池.
    type Row = [named: YearStar[], unnamed?: YearStar[]];
    const forecasts: [StarYear, Record<Branch, Row>][] = [
      [{ stem: "ren", branch: "yin" }, {
        zi: [["diao_ke", "zai_sha"], ["ba_zuo"]], chou: [["bing_fu", "hong_luan", "gua_su", "sui_sha"]], yin: [["wen_chang"], ["tai_sui"]], mao: [["tai_yang", "tao_hua"]],
        chen: [["sang_men", "tian_ku"]], si: [["tai_yin", "gu_chen"]], wu_branch: [["guan_fu", "jiang_xing", "wu_gui", "tang_fu", "fei_ren"]], wei: [["si_fu", "tian_xi", "yue_de", "guo_yin"]],
        shen: [["yi_ma"], ["sui_po"]], you: [["long_de", "zi_wei", "tian_chu"]], xu: [["bai_hu", "hua_gai"]], hai: [["sui_he", "jie_sha", "lu_xun"], ["fu_de", "tian_de"]],
      }],
      [{ stem: "gui", branch: "mao" }, {
        zi: [["fu_de", "hong_luan", "tian_de", "lu_xun"], ["tao_hua"]], chou: [["gua_su"], ["diao_ke", "ba_zuo"]], yin: [["bing_fu"]], mao: [["jiang_xing", "tian_ku", "wen_chang"], ["tai_sui"]],
        chen: [["tai_yang"]], si: [["yi_ma"], ["sang_men", "gu_chen"]], wu_branch: [["tai_yin", "tian_xi"]], wei: [["guan_fu", "hua_gai", "wu_gui", "tang_fu"], ["fei_ren"]],
        shen: [["si_fu", "yue_de", "jie_sha", "guo_yin"]], you: [["zai_sha"], ["sui_po"]], xu: [["long_de", "sui_he", "zi_wei"], ["sui_sha"]], hai: [["bai_hu", "tian_chu"]],
      }],
      [{ stem: "yi", branch: "si" }, {
        zi: [["long_de", "zi_wei"]], chou: [["bai_hu", "hua_gai", "tian_ku"]], yin: [["fu_de", "tian_de", "jie_sha"]], mao: [["diao_ke", "zai_sha", "ba_zuo", "lu_xun"]],
        chen: [["bing_fu", "tian_xi", "gua_su", "sui_sha"]], si: [[], ["tai_sui"]], wu_branch: [["tai_yang", "tao_hua", "wen_chang", "tian_chu"]], wei: [["sang_men"]],
        shen: [["tai_yin", "gu_chen"], ["sui_he"]], you: [["guan_fu", "jiang_xing", "wu_gui"]], xu: [["si_fu", "hong_luan", "yue_de", "tang_fu", "fei_ren"]], hai: [["yi_ma", "guo_yin"], ["sui_po"]],
      }],
    ];
    for (const [year, rows] of forecasts) for (const b of BRANCHES) {
      const { cycle, extras } = coreStars(b, year);
      const [named, unnamed = []] = rows[b];
      expect([cycle, ...extras].sort(), `${year.branch} ${b}`).toEqual([...named, ...unnamed].sort());
    }
  });

  it("matches published 2027 丁未 lists", () => {
    // All three put 文昌 under 酉; the engine follows the main modern source (午), tested below.
    // Stars the engine places, from each practitioner's list (VERIFICATION V2.10). Lists are partial, so each star is checked, not the whole set.
    const lists: Record<string, Partial<Record<Branch, YearStar[]>>> = {
      赵振鸿: {
        zi: ["yue_de", "si_fu", "tao_hua"], chou: ["tang_fu", "sui_po"], yin: ["zi_wei", "long_de", "guo_yin", "tian_xi"], mao: ["jiang_xing", "bai_hu"],
        chen: ["tian_de", "gua_su"], si: ["yi_ma", "tian_chu", "diao_ke"], wu_branch: ["sui_he", "lu_xun", "bing_fu"], wei: ["hua_gai", "tai_sui"],
        shen: ["tai_yang", "hong_luan", "jie_sha", "gu_chen"], you: ["sang_men", "zai_sha"], xu: ["tai_yin"], hai: ["guan_fu", "tian_ku"],
      },
      麦玲玲: {
        zi: ["yue_de", "tao_hua"], chou: ["tang_fu", "sui_po"], yin: ["tian_xi", "guo_yin", "zi_wei", "long_de"], mao: ["jiang_xing", "bai_hu"],
        chen: ["tian_de", "gua_su"], si: ["yi_ma", "tian_chu", "diao_ke"], wu_branch: ["lu_xun", "sui_he", "bing_fu"], wei: ["hua_gai"],
        shen: ["tai_yang", "hong_luan", "gu_chen"], you: ["sang_men", "zai_sha"], xu: ["tai_yin"], hai: ["guan_fu"],
      },
      王均景: {
        zi: ["si_fu", "yue_de", "tao_hua"], chou: ["sui_po"], yin: ["long_de", "zi_wei", "tian_xi"], mao: ["bai_hu", "jiang_xing"],
        chen: ["fu_de", "tian_de", "gua_su"], si: ["yi_ma", "diao_ke"], wu_branch: ["bing_fu", "sui_he", "lu_xun"], wei: ["tai_sui", "hua_gai"],
        shen: ["tai_yang", "hong_luan", "jie_sha", "gu_chen"], you: ["sang_men", "zai_sha"], xu: ["tai_yin"], hai: ["guan_fu", "tian_ku"],
      },
    };
    for (const [who, list] of Object.entries(lists)) for (const b of BRANCHES) {
      const { cycle, extras } = annualStars(b, DING_WEI);
      expect([cycle, ...extras], `${who} ${b}`).toEqual(expect.arrayContaining(list[b]!));
    }
  });

  it("matches the stars the main modern source names for 2027 丁未", () => {
    // From its tips for each animal (23 December 2026; VERIFICATION V2.10). Partial: one or two stars an animal.
    const named: Partial<Record<Branch, YearStar[]>> = {
      zi: ["yue_de"], mao: ["jiang_xing"], chen: ["tian_de"], si: ["yi_ma"], wu_branch: ["wen_chang", "lu_xun"], shen: ["tai_yang"], xu: ["tai_yin"],
    };
    for (const b of BRANCHES) {
      const { cycle, extras } = annualStars(b, DING_WEI);
      expect([cycle, ...extras], b).toEqual(expect.arrayContaining(named[b] ?? []));
    }
  });

  it("puts 文昌 on the 禄 of the year stem's 食神, for every stem", () => {
    // 食神 is two stems on, with the same polarity.
    STEMS.forEach((s, i) => expect(stemStarBranches(s).wen_chang, s).toBe(stemStarBranches(STEMS[(i + 2) % 10]!).lu_xun));
  });

  it("follows the stem verses in 《古今图书集成》 艺术典 卷568 for every stem, except 文昌", () => {
    // Rows of its 天干吉凶星例 table, 甲 to 癸, typed separately from the engine's table. 文昌 is tested above.
    const HANZI = "子丑寅卯辰巳午未申酉戌亥";
    const rows = { lu_xun: "寅卯巳午巳午申酉亥子", tian_chu: "巳午子巳午申寅午酉亥", tang_fu: "酉戌子丑子丑卯辰午未", guo_yin: "戌亥丑寅丑寅辰巳未申", fei_ren: "酉戌子丑子丑卯辰午未" };
    STEMS.forEach((s: Stem, i) => {
      const want = Object.fromEntries(Object.entries(rows).map(([star, row]) => [star, BRANCHES[HANZI.indexOf(row[i]!)]]));
      expect(stemStarBranches(s), s).toMatchObject(want);
    });
  });

  it("starts 天哭 at 午 in a Rat year and moves it back", () => {
    expect(BRANCHES.map((y) => extraStarBranches(y).tian_ku)).toEqual(["wu_branch", "si", "chen", "mao", "yin", "chou", "zi", "hai", "xu", "you", "shen", "wei"]);
  });

  it("moves only the stem stars between two Goat years", () => {
    const at = (star: YearStar, stem: Stem) => BRANCHES.find((b) => annualStars(b, { stem, branch: "wei" }).extras.some((s) => s === star));
    expect([at("lu_xun", "yi"), at("lu_xun", "ding")]).toEqual(["mao", "wu_branch"]); // 乙未 2015, 丁未 2027
    expect([at("tian_ku", "yi"), at("tian_ku", "ding")]).toEqual(["hai", "hai"]);
  });

  it("places the further stars of a Goat year", () => {
    expect(extraStarBranches("wei")).toEqual({
      hong_luan: "shen", tian_xi: "yin", yi_ma: "si", tao_hua: "zi",
      jiang_xing: "mao", hua_gai: "wei", gu_chen: "shen", gua_su: "chen",
      sui_he: "wu_branch", tian_de: "chen", yue_de: "zi", zi_wei: "yin",
      jie_sha: "shen", zai_sha: "you", sui_sha: "xu", tian_ku: "hai", wu_gui: "hai", ba_zuo: "si",
    });
    expect(coreStars("shen", DING_WEI).extras).toEqual(["hong_luan", "gu_chen", "jie_sha"]);
    expect(coreStars("chou", DING_WEI).extras).toEqual(["tang_fu", "fei_ren"]);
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

  it("places every further star where the main modern source does in 2022 to 2026", () => {
    // Every name it gives, star by star, typed from its 2022 and 2023 articles, 2024 list and 2025 and 2026 books (VERIFICATION V2.10), 子 to 亥. "-" is not named that year.
    // The five years cover all four trios and five stems. Aliases of stars the app already had (小耗 大耗 栏杆 天狗 年符 飞符 咸池 年煞 福星) are in the last rows, against that star.
    const Z = "子丑寅卯辰巳午未申酉戌亥";
    const YEARS: StarYear[] = [{ stem: "ren", branch: "yin" }, { stem: "gui", branch: "mao" }, { stem: "jia", branch: "chen" }, { stem: "yi", branch: "si" }, { stem: "bing", branch: "wu_branch" }];
    const named: [string, YearStar, string][] = [
      ["剑锋", "jian_feng", "寅卯辰巳午"], ["伏尸", "jian_feng", "寅卯辰巳午"], ["三刑", "san_xing", "巳-辰申午"], ["天空", "tian_kong", "卯辰巳午未"], ["晦气", "tian_kong", "卯辰巳午未"],
      ["地雌", "di_ci", "辰巳午未申"], ["地丧", "di_ci", "-巳午未申"], ["贯索", "guan_suo", "巳午未申酉"], ["勾神", "guan_suo", "巳午未申酉"], ["三台", "san_tai", "午未申酉戌"],
      ["暴败", "bao_bai", "酉戌亥子丑"], ["天厄", "bao_bai", "酉戌亥子丑"], ["天雄", "tian_xiong", "戌亥子丑寅"], ["卷舌", "juan_she", "亥子丑寅卯"], ["绞煞", "juan_she", "亥子丑寅卯"],
      ["陌越", "mo_yue", "丑寅卯辰巳"], ["血刃", "xue_ren", "申未午巳辰"], ["浮沉", "xue_ren", "申-午巳辰"], ["天解", "tian_jie", "申未午-辰"], ["地解", "di_jie", "申申酉酉戌"], ["披头", "pi_tou", "寅丑子亥戌"],
      ["大煞", "da_sha", "-巳午未寅"], ["飞廉", "da_sha", "戌-午未寅"], ["的煞", "po_sui", "酉巳丑酉巳"], ["破碎", "po_sui", "-巳丑酉巳"], ["黄幡", "huang_fan", "未戌辰丑未"], ["豹尾", "yue_sha", "辰-戌未辰"], ["月煞", "yue_sha", "辰-戌未辰"],
      ["扳鞍", "pan_an", "未辰丑戌未"], ["阴煞", "pan_an", "未辰丑戌未"], ["指背", "zhi_bei", "寅亥申巳寅"], ["地煞", "zhi_bei", "-亥申巳寅"], ["亡神", "wang_shen", "巳寅亥申巳"], ["天官符", "wang_shen", "-寅亥申巳"],
      ["金匮", "jin_kui", "午卯子酉午"], ["阳刃", "yang_ren", "子-卯辰午"], ["乙贵", "tian_yi", "卯巳未申酉"], ["玉贵", "yu_tang", "巳卯丑子亥"],
      ["小耗", "si_fu", "未申酉戌亥"], ["大耗", "sui_po", "申酉戌亥子"], ["栏杆", "sui_po", "申酉戌亥子"], ["天狗", "diao_ke", "子丑寅卯辰"], ["年符", "guan_fu", "午未申酉戌"], ["飞符", "guan_fu", "-未申酉戌"],
      ["咸池", "tao_hua", "卯子酉午卯"], ["年煞", "tao_hua", "--酉午卯"], ["福星", "fu_de", "亥子丑寅卯"],
    ];
    expect(new Set(named.map(([, s]) => s).filter((s) => further.has(s))).size).toBe(YEAR_FURTHER_STARS.length);
    for (const [name, star, row] of named) YEARS.forEach((year, k) => {
      if (row[k] === "-") return;
      const { cycle, extras } = annualStars(BRANCHES[Z.indexOf(row[k]!)]!, year);
      expect([cycle, ...extras], `${name} ${year.branch}`).toContain(star);
    });
  });

  it("places the added stars by their classical rules (VERIFICATION V2.21)", () => {
    const Z = "子丑寅卯辰巳午未申酉戌亥", at = (c: string) => BRANCHES[Z.indexOf(c)]!;
    // 甲 to 癸, typed from the texts: 金舆 禄前二辰, 太极贵, 流霞煞歌 (辛 as 卯, see V2.21).
    const jinYu = "辰巳未申未申戌亥丑寅", liuXia = "酉戌未申巳午辰卯亥寅", taiJi = ["子午", "子午", "卯酉", "卯酉", "丑辰未戌", "丑辰未戌", "寅亥", "寅亥", "巳申", "巳申"];
    STEMS.forEach((stem, i) => {
      const a = addedStarBranches({ stem, branch: "zi" });
      expect([a.jin_yu, a.liu_xia, a.tai_ji], stem).toEqual([[at(jinYu[i]!)], [at(liuXia[i]!)], [...taiJi[i]!].map(at)]);
    });
    for (const y of BRANCHES) expect(annualStars(addedStarBranches(anyStem(y)).yue_kong[0]!, anyStem(y)).cycle).toBe("sui_po");
    // 2024 甲辰, as in Joey Yap's forecasts.
    const on = (b: Branch) => annualStars(b, { stem: "jia", branch: "chen" }).added;
    expect([on("chen"), on("xu"), on("zi"), on("you"), on("mao")]).toEqual([["jin_yu"], ["yue_kong"], ["tai_ji"], ["liu_xia"], []]);
  });

  it("follows the tables and verses of 《古今图书集成》 艺术典 卷568 for every year", () => {
    const Z = "子丑寅卯辰巳午未申酉戌亥", at = (c: string) => BRANCHES[Z.indexOf(c)]!;
    const byBranch: Partial<Record<YearFurtherStar, string>> = {
      jian_feng: "子丑寅卯辰巳午未申酉戌亥", san_xing: "卯戌巳子辰申午丑寅酉未亥", tian_kong: "丑寅卯辰巳午未申酉戌亥子", di_ci: "寅卯辰巳午未申酉戌亥子丑", guan_suo: "卯辰巳午未申酉戌亥子丑寅",
      bao_bai: "未申酉戌亥子丑寅卯辰巳午", tian_xiong: "申酉戌亥子丑寅卯辰巳午未", juan_she: "酉戌亥子丑寅卯辰巳午未申", mo_yue: "亥子丑寅卯辰巳午未申酉戌", xue_ren: "戌酉申未午巳辰卯寅丑子亥",
      tian_jie: "戌酉申未午巳辰卯寅丑子亥", di_jie: "未未申申酉酉戌戌亥亥午午", pi_tou: "辰卯寅丑子亥戌酉申未午巳", da_sha: "申酉戌巳午未寅卯辰亥子丑", po_sui: "巳丑酉巳丑酉巳丑酉巳丑酉",
      huang_fan: "辰丑未戌辰丑未戌辰丑未戌", yue_sha: "戌未辰丑戌未辰丑戌未辰丑", wang_shen: "亥申巳寅亥申巳寅亥申巳寅",
    };
    for (const [star, row] of Object.entries(byBranch)) BRANCHES.forEach((b, i) => expect(furtherStarBranches(anyStem(b))[star as YearFurtherStar], `${star} ${b}`).toBe(at(row[i]!)));
    const byStem: Partial<Record<YearFurtherStar, string>> = { yang_ren: "卯辰午未午未酉戌子丑", tian_yi: "未申酉亥丑子丑寅卯巳", yu_tang: "丑子亥酉未申未午巳卯" };
    for (const [star, row] of Object.entries(byStem)) STEMS.forEach((s, i) => expect(furtherStarBranches({ stem: s, branch: "zi" })[star as YearFurtherStar], `${star} ${s}`).toBe(at(row[i]!)));
  });
});
