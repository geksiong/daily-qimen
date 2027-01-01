/** The two sets of twelve stars (十二神煞) as the Learn page tabulates them (DOMAIN §3.6). Branches come from the engine, so the tables and the forecast cannot differ. */
import { extraStarBranches, furtherStarBranches, type YearCycleStar, type YearStar } from "@/engine/annualStars";
import { THREE_HARMONY } from "@/engine/baziEngine";
import { BRANCHES, type Branch } from "@/engine/glossary";

export const CYCLE_PINYIN: Record<YearCycleStar, string> = {
  tai_sui: "Tàisuì", tai_yang: "Tàiyáng", sang_men: "Sāngmén", tai_yin: "Tàiyīn", guan_fu: "Guānfú", si_fu: "Sǐfú",
  sui_po: "Suìpò", long_de: "Lóngdé", bai_hu: "Báihǔ", fu_de: "Fúdé", diao_ke: "Diàokè", bing_fu: "Bìngfú",
};

/** The trio set in its usual order, from 劫煞. `star` is null for the one the forecast does not place. `hanzi` is the star's name within this set. */
export const TRIO_STARS: readonly { star: YearStar | null; hanzi: string; pinyin: string; also?: string }[] = [
  { star: "jie_sha", hanzi: "劫煞", pinyin: "Jiéshà" },
  { star: "zai_sha", hanzi: "灾煞", pinyin: "Zāishà" },
  { star: "sui_sha", hanzi: "天煞", pinyin: "Tiānshà", also: "岁煞" },
  { star: "zhi_bei", hanzi: "地煞", pinyin: "Dìshà", also: "指背" },
  { star: "tao_hua", hanzi: "年煞", pinyin: "Niánshà", also: "桃花 咸池" },
  { star: "yue_sha", hanzi: "月煞", pinyin: "Yuèshà" },
  { star: "wang_shen", hanzi: "亡神", pinyin: "Wángshén" },
  { star: "jiang_xing", hanzi: "将星", pinyin: "Jiàngxīng" },
  { star: "pan_an", hanzi: "攀鞍", pinyin: "Pān'ān", also: "扳鞍" },
  { star: "yi_ma", hanzi: "驿马", pinyin: "Yìmǎ", also: "岁驿" },
  { star: null, hanzi: "六害", pinyin: "Liùhài", also: "息神" },
  { star: "hua_gai", hanzi: "华盖", pinyin: "Huágài" },
];

export const TRIOS = THREE_HARMONY.map((t) => t.slice(0, 3) as Branch[]);

/** Where each star of the set falls for a trio, in `TRIO_STARS` order. */
export function trioStarBranches(trio: readonly Branch[]): Branch[] {
  const year = trio[0]!, at: Partial<Record<YearStar, Branch>> = { ...extraStarBranches(year), ...furtherStarBranches({ stem: "jia", branch: year }) };
  const storage = BRANCHES.indexOf(trio[2]!);
  return TRIO_STARS.map(({ star }) => (star ? at[star]! : BRANCHES[(storage + 11) % 12]!)); // 六害: just before 华盖
}

type InTwelve = YearCycleStar | "jie_sha" | "zai_sha" | "sui_sha" | "zhi_bei" | "tao_hua" | "yue_sha" | "wang_shen" | "jiang_xing" | "pan_an" | "yi_ma" | "hua_gai";
export type OtherYearStar = Exclude<YearStar, InTwelve>;

/** Every yearly star outside the two sets of twelve, with the pinyin Learn shows. The type keeps this complete when a star is added. */
export const OTHER_STAR_PINYIN: Record<OtherYearStar, string> = {
  hong_luan: "Hóngluán", tian_xi: "Tiānxǐ", gu_chen: "Gūchén", gua_su: "Guǎsù", sui_he: "Suìhé", tian_de: "Tiāndé", yue_de: "Yuèdé", zi_wei: "Zǐwēi",
  tian_ku: "Tiānkū", wu_gui: "Wǔguǐ", ba_zuo: "Bāzuò",
  lu_xun: "Lùxūn", wen_chang: "Wénchāng", tian_chu: "Tiānchú", tang_fu: "Tángfú", guo_yin: "Guóyìn", fei_ren: "Fēirèn",
  jian_feng: "Jiànfēng Fúshī", san_xing: "Sānxíng", tian_kong: "Tiānkōng Huìqì", di_ci: "Dìcí Dìsāng", guan_suo: "Guànsuǒ Gōushén", san_tai: "Sāntái",
  bao_bai: "Bàobài Tiān'è", tian_xiong: "Tiānxióng", juan_she: "Juǎnshé Jiǎoshà", mo_yue: "Mòyuè", xue_ren: "Xuèrèn Fúchén", tian_jie: "Tiānjiě", di_jie: "Dìjiě",
  pi_tou: "Pītóu", da_sha: "Dàshà Fēilián", po_sui: "Dìshà Pòsuì", huang_fan: "Huángfān", jin_kui: "Jīnguì", yang_ren: "Yángrèn", tian_yi: "Yǐguì", yu_tang: "Yùguì", jin_yu: "Jīn Yú", yue_kong: "Yuè Kōng", tai_ji: "Tàijí Guìrén", liu_xia: "Liú Xiá",
};
