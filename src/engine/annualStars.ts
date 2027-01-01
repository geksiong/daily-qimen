/**
 * Annual stars (流年神煞, DOMAIN §3.6): which stars a year places on each birth-year animal. Pure.
 * Placement rules only; how to read them is content, not engine. VERIFY: V2.10
 */
import { THREE_HARMONY } from "./baziEngine";
import { BRANCHES, type Branch, type Stem } from "./glossary";
import { branchOfIndex, horseOf, peachOf } from "./lookupTables";

/** The twelve stars ahead of Tai Sui (四利三元, 驾前神煞), in order from the year branch. */
export const YEAR_CYCLE_STARS = [
  "tai_sui", "tai_yang", "sang_men", "tai_yin", "guan_fu", "si_fu",
  "sui_po", "long_de", "bai_hu", "fu_de", "diao_ke", "bing_fu",
] as const;
export type YearCycleStar = (typeof YEAR_CYCLE_STARS)[number];

/** Further stars placed by the year branch: 红鸾 天喜 驿马 桃花 将星 华盖 孤辰 寡宿, 岁合 天德 月德 紫微, the 三煞 (劫煞 灾煞 岁煞), 天哭, and 五鬼 八座 as the main modern source (V2.10) places them. 八座 is provisional: other 2027 lists differ. */
export const YEAR_EXTRA_STARS = [
  "hong_luan", "tian_xi", "yi_ma", "tao_hua", "jiang_xing", "hua_gai", "gu_chen", "gua_su",
  "sui_he", "tian_de", "yue_de", "zi_wei", "jie_sha", "zai_sha", "sui_sha", "tian_ku",
  "wu_gui", "ba_zuo",
] as const;
export type YearExtraStar = (typeof YEAR_EXTRA_STARS)[number];

/** Stars placed by the year stem: 禄勋 文昌 天厨 唐符 国印 飞刃. 飞刃 is provisional: other sources differ. */
export const YEAR_STEM_STARS = ["lu_xun", "wen_chang", "tian_chu", "tang_fu", "guo_yin", "fei_ren"] as const;
export type YearStemStar = (typeof YEAR_STEM_STARS)[number];

/** The rest of the main modern source's yearly stars (V2.10). Stars that always fall together and are read together share one entry, named after the first:
 * 剑锋 伏尸, 三刑, 天空 晦气, 地雌 地丧, 贯索 勾神, 三台, 暴败 天厄, 天雄, 卷舌 绞煞, 陌越, 血刃 浮沉, 天解, 地解, 披头, 大煞 飞廉, 的煞 破碎, 黄幡, 月煞 豹尾, 扳鞍 阴煞, 指背 地煞, 亡神 天官符, 金匮, 阳刃, 乙贵, 玉贵. */
export const YEAR_FURTHER_STARS = [
  "jian_feng", "san_xing", "tian_kong", "di_ci", "guan_suo", "san_tai", "bao_bai", "tian_xiong", "juan_she",
  "mo_yue", "xue_ren", "tian_jie", "di_jie", "pi_tou", "da_sha", "po_sui", "huang_fan", "yue_sha",
  "pan_an", "zhi_bei", "wang_shen", "jin_kui", "yang_ren", "tian_yi", "yu_tang",
] as const;
export type YearFurtherStar = (typeof YEAR_FURTHER_STARS)[number];

/** Classical stars the main modern source does not list: 金舆, 月空, 太极贵人, 流霞. Kept apart so that nothing fitted to that source, such as the Zodiac label, counts them. VERIFY: V2.21 */
export const YEAR_ADDED_STARS = ["jin_yu", "yue_kong", "tai_ji", "liu_xia"] as const;
export type YearAddedStar = (typeof YEAR_ADDED_STARS)[number];
export type YearStar = YearCycleStar | YearExtraStar | YearStemStar | YearFurtherStar | YearAddedStar;

/** The part of a year pillar that places stars. */
export interface StarYear { stem: Stem; branch: Branch }

export interface AnnualStars {
  /** The one cycle star on this animal. */
  cycle: YearCycleStar;
  /** Any further stars on this animal: `YEAR_EXTRA_STARS` order, then `YEAR_STEM_STARS`, then `YEAR_FURTHER_STARS`. */
  extras: (YearExtraStar | YearStemStar | YearFurtherStar)[];
  /** `YEAR_ADDED_STARS` on this animal. */
  added: YearAddedStar[];
}

/** Every star on the animal, main star first. */
export const allStars = (s: AnnualStars): YearStar[] => [s.cycle, ...s.extras, ...s.added];

/** The branch each further branch-placed star falls on in a year. */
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
    tian_ku: branchOfIndex(6 - i), // 午 in a 子 year, then backward
    wu_gui: branchOfIndex(i + 4), // with 官符
    ba_zuo: branchOfIndex(i + 10), // with 吊客
  };
}

/** Stem tables of 《张果星宗》 (《古今图书集成》 艺术典 卷568): 禄勋, 文昌, 天厨. 唐符 and 国印 are counted from 禄勋.
 * 文昌 is the 禄 of the stem's 食神, which fits all six years read of the main modern source (V2.10); the verse differs for 丙 (申), 丁 (酉) and 辛 (戌). */
const STEM_TABLE: Record<Stem, readonly [lu: Branch, wenChang: Branch, tianChu: Branch]> = {
  jia: ["yin", "si", "si"], yi: ["mao", "wu_branch", "wu_branch"], bing: ["si", "si", "zi"], ding: ["wu_branch", "wu_branch", "si"],
  wu: ["si", "shen", "wu_branch"], ji: ["wu_branch", "you", "shen"], geng: ["shen", "hai", "yin"], xin: ["you", "zi", "wu_branch"],
  ren: ["hai", "yin", "you"], gui: ["zi", "mao", "hai"],
};

/** The branch each stem-placed star falls on in a year. */
export function stemStarBranches(stem: Stem): Record<YearStemStar, Branch> {
  const [lu, wen_chang, tian_chu] = STEM_TABLE[stem];
  const fromLu = BRANCHES.indexOf(lu);
  const tang_fu = branchOfIndex(fromLu + 7); // 禄前八位号唐符，第九名为国印宫; 飞刃 shares 唐符's branch
  return { lu_xun: lu, wen_chang, tian_chu, tang_fu, guo_yin: branchOfIndex(fromLu + 8), fei_ren: tang_fu };
}

/** Tables of 卷568 that follow no simple count, 子 to 亥. */
const SAN_XING: readonly Branch[] = ["mao", "xu", "si", "zi", "chen", "shen", "wu_branch", "chou", "yin", "you", "wei", "hai"];
const DA_SHA: readonly Branch[] = ["shen", "you", "xu", "si", "wu_branch", "wei", "yin", "mao", "chen", "hai", "zi", "chou"];
const DI_JIE: readonly Branch[] = ["wei", "shen", "you", "xu", "hai", "wu_branch"]; // one branch for each pair of years
const HUANG_FAN: readonly Branch[] = ["chen", "chou", "wei", "xu"]; // repeats; 未 in a 午 year is printed so, though 豹尾 opposite it would give 戌
/** 昼贵 then 夜贵 by year stem, from the 天乙贵人 and 玉堂贵人 verses of 卷568. */
const NOBLES: Record<Stem, readonly [day: Branch, night: Branch]> = {
  jia: ["wei", "chou"], yi: ["shen", "zi"], bing: ["you", "hai"], ding: ["hai", "you"], wu: ["chou", "wei"], ji: ["zi", "shen"], geng: ["chou", "wei"], xin: ["yin", "wu_branch"], ren: ["mao", "si"], gui: ["si", "mao"]
};

/** The branch each further star falls on in a year. */
export function furtherStarBranches({ stem, branch }: StarYear): Record<YearFurtherStar, Branch> {
  const i = BRANCHES.indexOf(branch);
  const middle = BRANCHES.indexOf(THREE_HARMONY.find((t) => t.slice(0, 3).includes(branch))![1]);
  const on = (n: number) => branchOfIndex(i + n), back = (n: number) => branchOfIndex(n - i), fromMiddle = (n: number) => branchOfIndex(middle + n);
  return {
    jian_feng: on(0), san_xing: SAN_XING[i]!, tian_kong: on(1), di_ci: on(2), guan_suo: on(3), san_tai: on(4), bao_bai: on(7), tian_xiong: on(8), juan_she: on(9), mo_yue: on(11),
    xue_ren: back(10), tian_jie: back(10), di_jie: DI_JIE[Math.floor(i / 2)]!, pi_tou: back(4),
    da_sha: DA_SHA[i]!, po_sui: (["si", "chou", "you"] as const)[i % 3]!, huang_fan: HUANG_FAN[i % 4]!,
    yue_sha: fromMiddle(-2), pan_an: fromMiddle(1), zhi_bei: fromMiddle(-4), wang_shen: fromMiddle(-1), jin_kui: fromMiddle(0),
    yang_ren: branchOfIndex(BRANCHES.indexOf(STEM_TABLE[stem][0]) + 1), tian_yi: NOBLES[stem][0], yu_tang: NOBLES[stem][1],
  };
}

/** 流霞煞歌 (《星学大成》 卷三), by year stem. The transcription has 辛 on 寅, the same as 癸; 卯, the usual reading, is used. */
const LIU_XIA: Record<Stem, Branch> = { jia: "you", yi: "xu", bing: "wei", ding: "shen", wu: "si", ji: "wu_branch", geng: "chen", xin: "mao", ren: "hai", gui: "yin" };
/** 论太极贵 (《三命通会》 卷三), by year stem. */
const WOOD: readonly Branch[] = ["zi", "wu_branch"], FIRE: readonly Branch[] = ["mao", "you"], EARTH: readonly Branch[] = ["chou", "chen", "wei", "xu"], METAL: readonly Branch[] = ["yin", "hai"], WATER: readonly Branch[] = ["si", "shen"];
const TAI_JI: Record<Stem, readonly Branch[]> = { jia: WOOD, yi: WOOD, bing: FIRE, ding: FIRE, wu: EARTH, ji: EARTH, geng: METAL, xin: METAL, ren: WATER, gui: WATER };

/** The branches each added star falls on in a year. 太极贵人 falls on two, or four in a 戊 or 己 year. */
export function addedStarBranches({ stem, branch }: StarYear): Record<YearAddedStar, readonly Branch[]> {
  return {
    jin_yu: [branchOfIndex(BRANCHES.indexOf(STEM_TABLE[stem][0]) + 2)], // 禄前二辰
    yue_kong: [branchOfIndex(BRANCHES.indexOf(branch) + 6)], // 七岁破月空
    tai_ji: TAI_JI[stem],
    liu_xia: [LIU_XIA[stem]],
  };
}

/** Stars on a birth-year branch in a given year. */
export function annualStars(birthYear: Branch, year: StarYear): AnnualStars {
  const steps = (BRANCHES.indexOf(birthYear) - BRANCHES.indexOf(year.branch) + 12) % 12;
  const byBranch = extraStarBranches(year.branch), byStem = stemStarBranches(year.stem), further = furtherStarBranches(year), added = addedStarBranches(year);
  return { cycle: YEAR_CYCLE_STARS[steps]!, extras: [...YEAR_EXTRA_STARS.filter((s) => byBranch[s] === birthYear), ...YEAR_STEM_STARS.filter((s) => byStem[s] === birthYear), ...YEAR_FURTHER_STARS.filter((s) => further[s] === birthYear)], added: YEAR_ADDED_STARS.filter((s) => added[s].includes(birthYear)) };
}
