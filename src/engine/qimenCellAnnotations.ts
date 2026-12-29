/** Named palace patterns shown in the moment-chart reference images.
 * The reference uses 門迫 for door-controls-palace and 宮迫 for palace-controls-door.
 * Those two names are interchanged in some Qimen schools.
 */
import { ELEMENT_INFO, PALACE_INFO, QIMEN_DOOR_INFO, SAN_JI_MEN, STEM_INFO, type PalaceNumber, type Stem } from "./glossary";
import { stemOfIndex } from "./lookupTables";
import type { QimenPlate } from "./qimenEngine";

export interface QimenCellAnnotation {
  id: string;
  hanzi: string;
  tone: "favourable" | "adverse";
}

/** Ten-stem tombs using the yin/yang life-cycle convention seen in the samples. */
const TOMB_PALACE: Partial<Record<Stem, PalaceNumber>> = {
  yi: 6, bing: 6, ding: 8, wu: 6, ji: 8, geng: 8, xin: 4, ren: 4, gui: 2,
};
const THREE_WONDERS: readonly Stem[] = ["yi", "bing", "ding"];

/**
 * 五不遇时: the hour whose stem controls the day stem with the same polarity (甲 day, 庚午 hour).
 * One hour a day: 《奇门宝鉴》 skips 戌 and 亥, so 乙亥 on a 己 day and 丙戌 on a 庚 day do not count. VERIFY: V3.17.
 */
export function isWuBuYuShi(dayIndex: number, hourIndex: number): boolean {
  return (hourIndex - dayIndex + 60) % 10 === 6 && hourIndex % 12 < 10;
}

export function qimenCellAnnotations(plate: QimenPlate, palace: PalaceNumber): QimenCellAnnotation[] {
  if (palace === 5) return [];
  const cell = plate.palaces[palace];
  // The samples name patterns from the main heaven stem only, not the one that travels with 天禽.
  const heaven = cell.heavenStems.slice(0, 1);
  const earth = cell.earthStem;
  const door = cell.door;
  const deity = cell.deity;
  const has = (stem: Stem) => heaven.includes(stem);
  const wonder = THREE_WONDERS.some(has);
  const goodDoor = door !== null && SAN_JI_MEN.includes(door);
  const leadDoorHere = palace === plate.zhiShiPalace;
  const result: QimenCellAnnotation[] = [];
  const add = (id: string, hanzi: string, tone: QimenCellAnnotation["tone"], when: boolean) => {
    if (when) result.push({ id, hanzi, tone });
  };

  // Named favourable combinations (三奇, 三詐, 五假, 遁 and stem pairs).
  add("yi_wang", "乙奇旺相", "favourable", has("yi") && (palace === 4 || palace === 1));
  add("bing_wang", "丙奇旺相", "favourable", has("bing") && (palace === 3 || palace === 4));
  add("ding_wang", "丁奇旺相", "favourable", has("ding") && (palace === 4 || palace === 9));
  add("yi_ascend", "乙奇昇殿", "favourable", has("yi") && palace === 3);
  add("bing_ascend", "丙奇昇殿", "favourable", has("bing") && palace === 9);
  add("ding_ascend", "丁奇昇殿", "favourable", has("ding") && palace === 7);
  // VERIFY: V3.15. The samples omit 得使 unless the lead door is here too; only one sample prints it.
  add("yi_de_shi", "乙奇得使", "favourable", leadDoorHere && has("yi") && earth === "ji");
  add("bing_de_shi", "丙奇得使", "favourable", leadDoorHere && has("bing") && earth === "wu");
  add("ding_de_shi", "丁奇得使", "favourable", leadDoorHere && has("ding") && earth === "ren");
  add("xiang_zuo", "相佐", "favourable", has(plate.xunShou.hiddenYi) && THREE_WONDERS.includes(earth));
  add("quan_yi", "權怡", "favourable", wonder && earth === plate.xunShou.hiddenYi);
  add("zhen_zha", "真詐", "favourable", wonder && goodDoor && deity === "tai_yin");
  add("chong_zha", "重詐", "favourable", wonder && goodDoor && deity === "jiu_di");
  add("xiu_zha", "休詐", "favourable", wonder && goodDoor && deity === "liu_he");
  add("gui_jia", "鬼假", "favourable", door === "si_door" && deity === "jiu_di" && (["ding", "ji", "gui"] as Stem[]).some(has));
  add("di_jia", "地假", "favourable", door === "du" && (deity === "jiu_di" || deity === "tai_yin" || deity === "liu_he") && (["ding", "ji", "gui"] as Stem[]).some(has));
  add("ren_jia", "人假", "favourable", door === "jing_fear" && deity === "jiu_tian" && has("ren"));
  // VERIFY: V3.15. 生 over 丁 or 戊 is classical; 開 over 丙 rests on one sample.
  add("tian_dun", "天遁", "favourable", has("bing") && ((door === "kai" && earth === "bing") || (door === "sheng" && (earth === "ding" || earth === "wu"))));
  // Named in the old texts, not printed on any sample. VERIFY: V3.17.
  add("di_dun", "地遁", "favourable", door === "kai" && has("yi") && earth === "ji");
  add("ren_dun", "人遁", "favourable", door === "xiu" && has("ding") && deity === "tai_yin");
  add("niao_xue", "飛鳥跌穴", "favourable", has("bing") && earth === "wu");
  add("yu_nv", "玉女", "favourable", has("ding") && door === plate.zhiShiDoor && leadDoorHere);
  add("yu_nv_shou_men", "玉女守門", "favourable", leadDoorHere && earth === "ding");

  // Door/palace element relationships and six-instrument punishment.
  if (door !== null) {
    const doorElement = QIMEN_DOOR_INFO[door].element;
    const palaceElement = PALACE_INFO[palace].element;
    add("men_po", "門迫", "adverse", ELEMENT_INFO[doorElement].controls === palaceElement);
    add("gong_po", "宮迫", "adverse", ELEMENT_INFO[palaceElement].controls === doorElement);
  }
  add("ji_xing", "擊刑", "adverse", cell.jiXing.some(has));

  for (const stem of heaven) {
    if (TOMB_PALACE[stem] === palace) {
      add(`${stem}_tomb`, `${STEM_INFO[stem].hanzi}${THREE_WONDERS.includes(stem) ? "奇" : ""}入墓`, "adverse", true);
    }
  }
  add("bai_hu_chang_kuang", "白虎猖狂", "adverse", has("xin") && earth === "yi");
  add("fei_gong", "飛宮", "adverse", has(plate.xunShou.hiddenYi) && earth === "geng");
  add("di_wang", "地網", "adverse", has("ren") && earth === stemOfIndex(plate.hourPillar.index));
  add("bai_ying", "白熒", "adverse", has("geng") && earth === "bing");
  add("zhan_ge", "戰格", "adverse", has("geng") && earth === "geng");
  add("da_ge", "大格", "adverse", has("geng") && earth === "gui");
  add("xiao_ge", "小格", "adverse", has("geng") && earth === "ren");
  add("qing_long_tao_zou", "青龍逃走", "adverse", has("yi") && earth === "xin");
  add("teng_she_yao_jiao", "螣蛇妖嬌", "adverse", has("gui") && earth === "ding");
  add("zhu_que_tou_jiang", "朱雀投江", "adverse", has("ding") && earth === "gui");
  return result;
}
