import { PALACE_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, type QimenDoor, type QimenStar } from "./glossary";

// Upper trigram = the Nine Star's home palace; lower trigram = the Eight Door's home palace.
// King Wen numbers and the associated Jia Zi follow the 64 Hexagrams table at
// https://chinesemetasoft.com/Table/Hexagrams .
const TRIGRAMS = ["qian", "dui", "li", "zhen", "xun", "kan", "gen", "kun"] as const;

// Rows are upper trigrams, columns are lower trigrams, both in TRIGRAMS order.
const KING_WEN: readonly (readonly number[])[] = [
  [1, 10, 13, 25, 44, 6, 33, 12],
  [43, 58, 49, 17, 28, 47, 31, 45],
  [14, 38, 30, 21, 50, 64, 56, 35],
  [34, 54, 55, 51, 32, 40, 62, 16],
  [9, 61, 37, 42, 57, 59, 53, 20],
  [5, 60, 63, 3, 48, 29, 39, 8],
  [26, 41, 22, 27, 18, 4, 52, 23],
  [11, 19, 36, 24, 46, 7, 15, 2],
] as const;

const NAMES = "乾 坤 屯 蒙 需 訟 師 比 小畜 履 泰 否 同人 大有 謙 豫 隨 蠱 臨 觀 噬嗑 賁 剝 復 無妄 大畜 頤 大過 坎 離 咸 恆 遯 大壯 晉 明夷 家人 睽 蹇 解 損 益 夬 姤 萃 升 困 井 革 鼎 震 艮 漸 歸妹 豐 旅 巽 兌 渙 節 中孚 小過 既濟 未濟".split(" ");
const JIA_ZI = "甲午 甲子 戊子 庚申 乙巳 辛未 壬申 辛亥 丁巳 戊辰 庚辰 庚戌 壬寅 辛巳 戊戌 丁亥 丁丑 丁未 乙卯 己亥 乙丑 癸丑 癸亥 甲子 己丑 壬辰 丙子 丙午 庚申 庚寅 丁酉 庚午 乙酉 己巳 乙亥 辛丑 丙寅 甲辰 甲戌 丙申 丁卯 庚子 癸巳 甲午 壬戌 己未 癸未 乙未 庚寅 戊午 壬子 丙戌 癸酉 癸卯 戊寅 己酉 壬午 丙辰 戊申 己卯 辛卯 辛酉 甲寅 甲申".split(" ");

export type QimenHexagram = { number: number; glyph: string; name: string; jiaZi: string };

export function qimenHexagram(star: QimenStar | null, door: QimenDoor | null): QimenHexagram | null {
  if (!star || !door) return null;
  const upper = PALACE_INFO[QIMEN_STAR_INFO[star].home].trigram;
  const lower = PALACE_INFO[QIMEN_DOOR_INFO[door].home].trigram;
  const upperIndex = TRIGRAMS.findIndex((trigram) => trigram === upper);
  const lowerIndex = TRIGRAMS.findIndex((trigram) => trigram === lower);
  if (upperIndex < 0 || lowerIndex < 0) return null; // 天禽 belongs to the center, which has no trigram.
  const number = KING_WEN[upperIndex][lowerIndex];
  return { number, glyph: String.fromCodePoint(0x4dc0 + number - 1), name: NAMES[number - 1], jiaZi: JIA_ZI[number - 1] };
}
