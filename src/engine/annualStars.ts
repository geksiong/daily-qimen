/**
 * Annual stars (流年神煞, DOMAIN §3.6): which stars a year places on each birth-year animal. Pure.
 * Placement rules only; how to read them is content, not engine. VERIFY: V2.10
 */
import { THREE_HARMONY } from "./baziEngine";
import { BRANCHES, type Branch } from "./glossary";
import { branchOfIndex, horseOf, peachOf } from "./lookupTables";

/** The twelve stars ahead of Tai Sui (四利三元, 驾前神煞), in order from the year branch. */
export const YEAR_CYCLE_STARS = [
  "tai_sui", "tai_yang", "sang_men", "tai_yin", "guan_fu", "si_fu",
  "sui_po", "long_de", "bai_hu", "fu_de", "diao_ke", "bing_fu",
] as const;
export type YearCycleStar = (typeof YEAR_CYCLE_STARS)[number];

/** Further stars placed by the year branch: 红鸾 天喜 驿马 桃花 将星 华盖 孤辰 寡宿, 岁合 天德 月德 紫微, and the 三煞 (劫煞 灾煞 岁煞). */
export const YEAR_EXTRA_STARS = [
  "hong_luan", "tian_xi", "yi_ma", "tao_hua", "jiang_xing", "hua_gai", "gu_chen", "gua_su",
  "sui_he", "tian_de", "yue_de", "zi_wei", "jie_sha", "zai_sha", "sui_sha",
] as const;
export type YearExtraStar = (typeof YEAR_EXTRA_STARS)[number];

export interface AnnualStars {
  /** The one cycle star on this animal. */
  cycle: YearCycleStar;
  /** Any further stars on this animal, in `YEAR_EXTRA_STARS` order. */
  extras: YearExtraStar[];
}

/** The branch each further star falls on in a year. */
export function extraStarBranches(year: Branch): Record<YearExtraStar, Branch> {
  const i = BRANCHES.indexOf(year);
  const [, middle, storage] = THREE_HARMONY.find((t) => t.slice(0, 3).includes(year))!;
  const afterTrio = BRANCHES.indexOf(storage) + 1; // the 三煞 fill the three branches after the trio's storage branch
  const season = Math.floor(((i + 10) % 12) / 3); // 寅卯辰 0, 巳午未 1, 申酉戌 2, 亥子丑 3
  return {
    hong_luan: branchOfIndex(3 - i), // 卯 in a 子 year, then backward
    tian_xi: branchOfIndex(9 - i), // opposite 红鸾
    yi_ma: horseOf(year),
    tao_hua: peachOf(year),
    jiang_xing: middle,
    hua_gai: storage,
    gu_chen: branchOfIndex(5 + 3 * season), // the branch after the season
    gua_su: branchOfIndex(1 + 3 * season), // the branch before the season
    sui_he: branchOfIndex(1 - i), // the year's 六合 partner
    tian_de: branchOfIndex(i + 9), // with 福德
    yue_de: branchOfIndex(i + 5), // with 死符
    zi_wei: branchOfIndex(i + 7), // with 龙德
    jie_sha: branchOfIndex(afterTrio),
    zai_sha: branchOfIndex(afterTrio + 1),
    sui_sha: branchOfIndex(afterTrio + 2),
  };
}

/** Stars on a birth-year branch in a year of the given branch. */
export function annualStars(birthYear: Branch, year: Branch): AnnualStars {
  const steps = (BRANCHES.indexOf(birthYear) - BRANCHES.indexOf(year) + 12) % 12;
  const at = extraStarBranches(year);
  return { cycle: YEAR_CYCLE_STARS[steps]!, extras: YEAR_EXTRA_STARS.filter((s) => at[s] === birthYear) };
}
