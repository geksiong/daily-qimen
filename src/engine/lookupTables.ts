/**
 * Deterministic tables that tyme4ts does not provide (DOMAIN §4, §6).
 * Pure data + tiny helpers; no tyme4ts import.
 */
import { BRANCHES, STEMS, type Branch, type PalaceNumber, type Stem } from "./glossary";

export type Dun = "yang" | "yin";
export type Yuan = "upper" | "middle" | "lower";

/** Solar term names in tyme4ts index order (0 冬至 … 23 大雪). */
export const SOLAR_TERM_NAMES = [
  "冬至", "小寒", "大寒", "立春", "雨水", "惊蛰", "春分", "清明", "谷雨", "立夏", "小满", "芒种",
  "夏至", "小暑", "大暑", "立秋", "处暑", "白露", "秋分", "寒露", "霜降", "立冬", "小雪", "大雪",
] as const;

/** Conventional English names, same order as SOLAR_TERM_NAMES. */
export const SOLAR_TERM_ENGLISH = [
  "Winter Solstice", "Minor Cold", "Major Cold", "Start of Spring", "Rain Water", "Awakening of Insects",
  "Spring Equinox", "Clear and Bright", "Grain Rain", "Start of Summer", "Grain Buds", "Grain in Ear",
  "Summer Solstice", "Minor Heat", "Major Heat", "Start of Autumn", "End of Heat", "White Dew",
  "Autumn Equinox", "Cold Dew", "Frost's Descent", "Start of Winter", "Minor Snow", "Major Snow",
] as const;

/** Pinyin for the solar terms, same order. */
export const SOLAR_TERM_PINYIN = [
  "Dōngzhì", "Xiǎohán", "Dàhán", "Lìchūn", "Yǔshuǐ", "Jīngzhé", "Chūnfēn", "Qīngmíng", "Gǔyǔ", "Lìxià", "Xiǎomǎn", "Mángzhòng",
  "Xiàzhì", "Xiǎoshǔ", "Dàshǔ", "Lìqiū", "Chǔshǔ", "Báilù", "Qiūfēn", "Hánlù", "Shuāngjiàng", "Lìdōng", "Xiǎoxuě", "Dàxuě",
] as const;

export const dunOfTermIndex = (i: number): Dun => (i < 12 ? "yang" : "yin");

/** Ju numbers [upper, middle, lower] per solar term (DOMAIN §4.3). */
export const JU_TABLE: Readonly<Record<(typeof SOLAR_TERM_NAMES)[number], readonly [number, number, number]>> = {
  冬至: [1, 7, 4], 小寒: [2, 8, 5], 大寒: [3, 9, 6], 立春: [8, 5, 2], 雨水: [9, 6, 3], 惊蛰: [1, 7, 4],
  春分: [3, 9, 6], 清明: [4, 1, 7], 谷雨: [5, 2, 8], 立夏: [4, 1, 7], 小满: [5, 2, 8], 芒种: [6, 3, 9],
  夏至: [9, 3, 6], 小暑: [8, 2, 5], 大暑: [7, 1, 4], 立秋: [2, 5, 8], 处暑: [1, 4, 7], 白露: [9, 3, 6],
  秋分: [7, 1, 4], 寒露: [6, 9, 3], 霜降: [5, 8, 2], 立冬: [6, 9, 3], 小雪: [5, 8, 2], 大雪: [4, 7, 1],
};

const YUAN_INDEX: Record<Yuan, 0 | 1 | 2> = { upper: 0, middle: 1, lower: 2 };

export function juFor(termIndex: number, yuan: Yuan): number {
  const name = SOLAR_TERM_NAMES[termIndex];
  if (!name) throw new Error(`Bad solar term index ${termIndex}`);
  return JU_TABLE[name][YUAN_INDEX[yuan]];
}

/** Yuan from a Fu Tou branch: 子午卯酉 upper, 寅申巳亥 middle, 辰戌丑未 lower. */
export function yuanOfBranch(b: Branch): Yuan {
  if (b === "zi" || b === "wu_branch" || b === "mao" || b === "you") return "upper";
  if (b === "yin" || b === "shen" || b === "si" || b === "hai") return "middle";
  return "lower";
}

/** Sixty-cycle index → stem/branch IDs. */
export const stemOfIndex = (i: number): Stem => STEMS[((i % 10) + 10) % 10]!;
export const branchOfIndex = (i: number): Branch => BRANCHES[((i % 12) + 12) % 12]!;

/** Fu Tou (符头): most recent 甲 or 己 day at or before `dayIndex`. */
export function fuTouIndex(dayIndex: number): number {
  return (((dayIndex - ((dayIndex % 10) % 5)) % 60) + 60) % 60;
}

/** Earth-plate order: 戊 己 庚 辛 壬 癸 丁 丙 乙 (三奇六仪). */
export const EARTH_PLATE_ORDER: readonly Stem[] = ["wu", "ji", "geng", "xin", "ren", "gui", "ding", "bing", "yi"];

/** Hidden Yi for each xun (0 = 甲子 … 5 = 甲寅). */
export const XUN_YI: readonly Stem[] = ["wu", "ji", "geng", "xin", "ren", "gui"];

export const xunOf = (sixtyIndex: number): number => Math.floor((((sixtyIndex % 60) + 60) % 60) / 10);

/** Kong Wang of a xun: 甲子→戌亥, 甲戌→申酉, … (pure; cross-checked against tyme4ts in tests). */
export function kongWangOfXun(xun: number): [Branch, Branch] {
  return [branchOfIndex(10 - 2 * xun), branchOfIndex(11 - 2 * xun)];
}

/** Travelling Horse (驿马) from a branch's triad. */
export function horseOf(b: Branch): Branch {
  switch (b) {
    case "shen": case "zi": case "chen": return "yin";
    case "yin": case "wu_branch": case "xu": return "shen";
    case "si": case "you": case "chou": return "hai";
    default: return "si"; // 亥卯未
  }
}

/** Peach Blossom (桃花) from a branch's triad. */
export function peachOf(b: Branch): Branch {
  switch (b) {
    case "shen": case "zi": case "chen": return "you";
    case "yin": case "wu_branch": case "xu": return "mao";
    case "si": case "you": case "chou": return "wu_branch";
    default: return "zi";
  }
}

/** Tian Yi Gui Ren (天乙贵人) branches for a stem. */
export function guiRenOf(s: Stem): [Branch, Branch] {
  switch (s) {
    case "jia": case "wu": case "geng": return ["chou", "wei"];
    case "yi": case "ji": return ["zi", "shen"];
    case "bing": case "ding": return ["hai", "you"];
    case "ren": case "gui": return ["mao", "si"];
    case "xin": return ["wu_branch", "yin"];
  }
}

/** Ji Xing (六仪击刑): the palace where each Yi is punished (DOMAIN §4.7). */
export const JI_XING_PALACE: Partial<Record<Stem, PalaceNumber>> = { wu: 3, ji: 2, geng: 8, xin: 9, ren: 4, gui: 4 };

/** Six clashes (六冲). */
export const clashes = (a: Branch, b: Branch): boolean =>
  Math.abs(BRANCHES.indexOf(a) - BRANCHES.indexOf(b)) === 6;
