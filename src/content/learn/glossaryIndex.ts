/** Searchable index over every glossary term, grouped by category (Learn → Glossary). */
import {
  BRANCH_INFO, ELEMENT_INFO, OFFICER_INFO, PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, TEN_GOD_INFO,
  TWELVE_GOD_INFO, UI_LABELS, type TermInfo,
} from "@/engine/glossary";
import { SOLAR_TERM_ENGLISH, SOLAR_TERM_NAMES, SOLAR_TERM_PINYIN } from "@/engine/lookupTables";
import { LIFE_STAGE_INFO } from "../lifeStageCopy";
import { NAV_LABELS } from "../navLabels";

export interface GlossaryEntry extends TermInfo {
  category: string;
  /** Learn page anchor that explains this category. */
  href: string;
}

const group = (category: string, href: string, items: TermInfo[]): GlossaryEntry[] => items.map((t) => ({ ...t, category, href }));

const EXTRA: TermInfo[] = [
  { id: "kong_wang", hanzi: "空亡", pinyin: "Kōngwáng", english: "Void", meaning: "The two branches missing from a ten-pillar xun; promises there tend not to arrive." },
  { id: "yi_ma", hanzi: "驿马", pinyin: "Yìmǎ", english: "Travelling Horse", meaning: "Travel and movement." },
  { id: "tian_yi_gui_ren", hanzi: "天乙贵人", pinyin: "Tiānyǐ Guìrén", english: "Nobleman", meaning: "Helpful people and timely support." },
  { id: "tao_hua", hanzi: "桃花", pinyin: "Táohuā", english: "Peach Blossom", meaning: "Attraction, charm and romance." },
  { id: "san_sha", hanzi: "三煞", pinyin: "Sānshà", english: "Three Killings", meaning: "A direction to avoid facing or disturbing." },
  { id: "wu_huang", hanzi: "五黄", pinyin: "Wǔhuáng", english: "Five Yellow", meaning: "Flying star 5; the most troublesome direction." },
  { id: "sui_po", hanzi: "岁破", pinyin: "Suìpò", english: "Year Breaker", meaning: "A day that clashes the year's branch." },
  { id: "si_jue", hanzi: "四绝", pinyin: "Sìjué", english: "Four Extinctions", meaning: "The day before the start of each season." },
  { id: "si_li", hanzi: "四离", pinyin: "Sìlí", english: "Four Separations", meaning: "The day before each solstice and equinox." },
  { id: "fu_yin", hanzi: "伏吟", pinyin: "Fúyín", english: "Stagnation", meaning: "Qimen: everything at home; matters stall." },
  { id: "fan_yin", hanzi: "反吟", pinyin: "Fǎnyín", english: "Reversal", meaning: "Qimen: everything opposite home; reversals." },
  { id: "men_po", hanzi: "门迫", pinyin: "Ménpò", english: "Door Oppression", meaning: "Qimen: the door controls its palace; even a good door underperforms." },
  { id: "ji_xing", hanzi: "六仪击刑", pinyin: "Liùyí Jīxíng", english: "Punishment Strike", meaning: "Qimen: a Yi stem in its punishment palace." },
  { id: "zhi_fu", hanzi: "值符", pinyin: "Zhífú", english: "Duty Chief", meaning: "Qimen: the star that leads the chart this hour." },
  { id: "zhi_shi", hanzi: "值使", pinyin: "Zhíshǐ", english: "Duty Envoy", meaning: "Qimen: the door that leads the chart this hour." },
  { id: "yang_dun", hanzi: "阳遁", pinyin: "Yángdùn", english: "Yang Dun", meaning: "Winter to summer solstice; charts run forward." },
  { id: "yin_dun", hanzi: "阴遁", pinyin: "Yīndùn", english: "Yin Dun", meaning: "Summer to winter solstice; charts run backward." },
  { id: "fu_tou", hanzi: "符头", pinyin: "Fútóu", english: "Fu Tou", meaning: "The 甲 or 己 day that opens a five-day Yuan." },
  { id: "chai_bu", hanzi: "拆补", pinyin: "Chāibǔ", english: "Split and patch", meaning: "Ju method using the actual current solar term." },
  { id: "zhi_run", hanzi: "置闰", pinyin: "Zhìrùn", english: "Intercalation", meaning: "Ju method with fixed blocks and leap terms." },
  { id: "chao_shen", hanzi: "超神", pinyin: "Chāoshén", english: "Ahead of the term", meaning: "Zhi Run: the block starts before its solar term." },
  { id: "jie_qi_after", hanzi: "接气", pinyin: "Jiēqì", english: "Behind the term", meaning: "Zhi Run: the block starts after its solar term, as it does following a leap." },
  { id: "zheng_shou", hanzi: "正授", pinyin: "Zhèngshòu", english: "Aligned with the term", meaning: "Zhi Run: the block and its solar term start on the same day." },
  { id: "zhuan_pan", hanzi: "转盘", pinyin: "Zhuànpán", english: "Rotating plate", meaning: "Qimen layout that turns the outer ring." },
  { id: "fei_pan", hanzi: "飞盘", pinyin: "Fēipán", english: "Flying plate", meaning: "Qimen layout that flies through all nine palaces." },
  { id: "huang_dao", hanzi: "黄道", pinyin: "Huángdào", english: "Yellow Path", meaning: "Auspicious day or hour spirit." },
  { id: "hei_dao", hanzi: "黑道", pinyin: "Hēidào", english: "Black Path", meaning: "Inauspicious day or hour spirit." },
];

const SOLAR_TERMS: TermInfo[] = SOLAR_TERM_NAMES.map((n, i) => ({ id: `term_${i}`, hanzi: n, pinyin: SOLAR_TERM_PINYIN[i]!, english: SOLAR_TERM_ENGLISH[i]! }));

export const GLOSSARY: readonly GlossaryEntry[] = [
  ...group("Five Elements", "../foundations/#elements", Object.values(ELEMENT_INFO)),
  ...group("Heavenly Stems", "../foundations/#stems", Object.values(STEM_INFO)),
  ...group("Earthly Branches", "../foundations/#branches", Object.values(BRANCH_INFO)),
  ...group("Solar terms", "../calendar/#solar-terms", SOLAR_TERMS),
  ...group("Ten Gods", "../bazi/#ten-gods", Object.values(TEN_GOD_INFO)),
  ...group("Life stages", "../bazi/#life-stages", Object.entries(LIFE_STAGE_INFO).map(([id, t]) => ({ id: `stage_${id}`, ...t }))),
  ...group("Day Officers", "../tong-shu/#officers", Object.values(OFFICER_INFO)),
  ...group("Yellow/Black Path spirits", "../tong-shu/#paths", Object.values(TWELVE_GOD_INFO)),
  ...group("Qimen palaces", "../qimen/#palaces", Object.values(PALACE_INFO).map((p) => ({ ...p, english: `${p.english} (${p.direction})` }))),
  ...group("Qimen stars", "../qimen/#components", Object.values(QIMEN_STAR_INFO)),
  ...group("Qimen doors", "../qimen/#components", Object.values(QIMEN_DOOR_INFO)),
  ...group("Qimen deities", "../qimen/#components", Object.values(QIMEN_DEITY_INFO)),
  ...group("Markers and methods", "../qimen/#markers", EXTRA),
  ...group("App labels", "../daily-guide/#signals", [...Object.values(NAV_LABELS), ...Object.values(UI_LABELS)]),
];

/** Lower-case, strip tone marks and spaces: "Kāi Mén" → "kaimen". */
export const foldPinyin = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[\s'·-]+/g, "");

export function searchGlossary(query: string, entries: readonly GlossaryEntry[] = GLOSSARY): GlossaryEntry[] {
  const q = query.trim();
  if (!q) return [...entries];
  const fq = foldPinyin(q);
  const lq = q.toLowerCase();
  return entries.filter((e) =>
    e.hanzi.includes(q) || foldPinyin(e.pinyin).includes(fq) || e.english.toLowerCase().includes(lq) || (e.meaning ?? "").toLowerCase().includes(lq) || e.category.toLowerCase().includes(lq),
  );
}
