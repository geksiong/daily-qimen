/**
 * Canonical IDs and labels. Source of truth: docs/GLOSSARY.md.
 * Code uses `id` only; UI renders through <Term id=…> (docs/UI_UX_SPEC.md §0.6).
 * Pure data, no imports from tyme4ts (array order matches tyme4ts indices where noted).
 */

export interface TermInfo<Id extends string = string> {
  id: Id;
  hanzi: string;
  /** Tone-marked pinyin, e.g. "Kāi Mén". */
  pinyin: string;
  english: string;
  /** One-line plain-English meaning, shown in tooltips. */
  meaning?: string;
}

// ── Elements ────────────────────────────────────────────────────────────────
export const ELEMENTS = ["wood", "fire", "earth", "metal", "water"] as const;
export type Element = (typeof ELEMENTS)[number];

export const ELEMENT_INFO: Record<Element, TermInfo<Element> & { produces: Element; controls: Element }> = {
  wood: { id: "wood", hanzi: "木", pinyin: "Mù", english: "Wood", produces: "fire", controls: "earth" },
  fire: { id: "fire", hanzi: "火", pinyin: "Huǒ", english: "Fire", produces: "earth", controls: "metal" },
  earth: { id: "earth", hanzi: "土", pinyin: "Tǔ", english: "Earth", produces: "metal", controls: "water" },
  metal: { id: "metal", hanzi: "金", pinyin: "Jīn", english: "Metal", produces: "water", controls: "wood" },
  water: { id: "water", hanzi: "水", pinyin: "Shuǐ", english: "Water", produces: "wood", controls: "fire" },
};

export type Polarity = "yang" | "yin";

// ── Heavenly Stems (index = tyme4ts HeavenStem index) ──────────────────────
export const STEMS = ["jia", "yi", "bing", "ding", "wu", "ji", "geng", "xin", "ren", "gui"] as const;
export type Stem = (typeof STEMS)[number];

const stem = (id: Stem, hanzi: string, pinyin: string, element: Element, polarity: Polarity) => ({
  id, hanzi, pinyin, english: `${polarity === "yang" ? "Yang" : "Yin"} ${ELEMENT_INFO[element].english}`, element, polarity,
});
export const STEM_INFO: Record<Stem, TermInfo<Stem> & { element: Element; polarity: Polarity }> = {
  jia: stem("jia", "甲", "Jiǎ", "wood", "yang"),
  yi: stem("yi", "乙", "Yǐ", "wood", "yin"),
  bing: stem("bing", "丙", "Bǐng", "fire", "yang"),
  ding: stem("ding", "丁", "Dīng", "fire", "yin"),
  wu: stem("wu", "戊", "Wù", "earth", "yang"),
  ji: stem("ji", "己", "Jǐ", "earth", "yin"),
  geng: stem("geng", "庚", "Gēng", "metal", "yang"),
  xin: stem("xin", "辛", "Xīn", "metal", "yin"),
  ren: stem("ren", "壬", "Rén", "water", "yang"),
  gui: stem("gui", "癸", "Guǐ", "water", "yin"),
};

// ── Earthly Branches (index = tyme4ts EarthBranch index) ───────────────────
export const BRANCHES = ["zi", "chou", "yin", "mao", "chen", "si", "wu_branch", "wei", "shen", "you", "xu", "hai"] as const;
export type Branch = (typeof BRANCHES)[number];

export type PalaceNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

const branch = (id: Branch, hanzi: string, pinyin: string, animal: string, element: Element, palace: PalaceNumber) => ({
  id, hanzi, pinyin, english: animal, animal, element, palace,
});
export const BRANCH_INFO: Record<Branch, TermInfo<Branch> & { animal: string; element: Element; palace: PalaceNumber }> = {
  zi: branch("zi", "子", "Zǐ", "Rat", "water", 1),
  chou: branch("chou", "丑", "Chǒu", "Ox", "earth", 8),
  yin: branch("yin", "寅", "Yín", "Tiger", "wood", 8),
  mao: branch("mao", "卯", "Mǎo", "Rabbit", "wood", 3),
  chen: branch("chen", "辰", "Chén", "Dragon", "earth", 4),
  si: branch("si", "巳", "Sì", "Snake", "fire", 4),
  wu_branch: branch("wu_branch", "午", "Wǔ", "Horse", "fire", 9),
  wei: branch("wei", "未", "Wèi", "Goat", "earth", 2),
  shen: branch("shen", "申", "Shēn", "Monkey", "metal", 2),
  you: branch("you", "酉", "Yǒu", "Rooster", "metal", 7),
  xu: branch("xu", "戌", "Xū", "Dog", "earth", 6),
  hai: branch("hai", "亥", "Hài", "Pig", "water", 6),
};

// ── Luo Shu palaces ─────────────────────────────────────────────────────────
export const PALACE_RING: readonly PalaceNumber[] = [1, 8, 3, 4, 9, 2, 7, 6]; // clockwise

export const PALACE_INFO: Record<PalaceNumber, TermInfo & {
  trigram: string; trigramGlyph: string; direction: string; directionHanzi: string; element: Element;
}> = {
  1: { id: "palace_1", hanzi: "坎", pinyin: "Kǎn", english: "Kan", trigram: "kan", trigramGlyph: "☵", direction: "N", directionHanzi: "北", element: "water" },
  2: { id: "palace_2", hanzi: "坤", pinyin: "Kūn", english: "Kun", trigram: "kun", trigramGlyph: "☷", direction: "SW", directionHanzi: "西南", element: "earth" },
  3: { id: "palace_3", hanzi: "震", pinyin: "Zhèn", english: "Zhen", trigram: "zhen", trigramGlyph: "☳", direction: "E", directionHanzi: "东", element: "wood" },
  4: { id: "palace_4", hanzi: "巽", pinyin: "Xùn", english: "Xun", trigram: "xun", trigramGlyph: "☴", direction: "SE", directionHanzi: "东南", element: "wood" },
  5: { id: "palace_5", hanzi: "中", pinyin: "Zhōng", english: "Center", trigram: "center", trigramGlyph: "", direction: "C", directionHanzi: "中", element: "earth" },
  6: { id: "palace_6", hanzi: "乾", pinyin: "Qián", english: "Qian", trigram: "qian", trigramGlyph: "☰", direction: "NW", directionHanzi: "西北", element: "metal" },
  7: { id: "palace_7", hanzi: "兑", pinyin: "Duì", english: "Dui", trigram: "dui", trigramGlyph: "☱", direction: "W", directionHanzi: "西", element: "metal" },
  8: { id: "palace_8", hanzi: "艮", pinyin: "Gèn", english: "Gen", trigram: "gen", trigramGlyph: "☶", direction: "NE", directionHanzi: "东北", element: "earth" },
  9: { id: "palace_9", hanzi: "离", pinyin: "Lí", english: "Li", trigram: "li", trigramGlyph: "☲", direction: "S", directionHanzi: "南", element: "fire" },
};

// ── Twelve Day Officers (index = tyme4ts Duty index) ───────────────────────
export const OFFICERS = ["jian", "chu", "man", "ping", "ding_officer", "zhi_officer", "po", "wei_officer", "cheng", "shou", "kai_officer", "bi"] as const;
export type Officer = (typeof OFFICERS)[number];

export const OFFICER_INFO: Record<Officer, TermInfo<Officer> & { baseSignal: "green" | "red" }> = {
  jian: { id: "jian", hanzi: "建", pinyin: "Jiàn", english: "Establish", baseSignal: "red", meaning: "Building energy; strong but rigid." },
  chu: { id: "chu", hanzi: "除", pinyin: "Chú", english: "Remove", baseSignal: "green", meaning: "Clearing out; good for removal and treatment." },
  man: { id: "man", hanzi: "满", pinyin: "Mǎn", english: "Full", baseSignal: "red", meaning: "Abundance; can tip into excess." },
  ping: { id: "ping", hanzi: "平", pinyin: "Píng", english: "Balance", baseSignal: "red", meaning: "Level and even; unremarkable for big starts." },
  ding_officer: { id: "ding_officer", hanzi: "定", pinyin: "Dìng", english: "Stable", baseSignal: "green", meaning: "Settling; good for agreements that should last." },
  zhi_officer: { id: "zhi_officer", hanzi: "执", pinyin: "Zhí", english: "Initiate", baseSignal: "green", meaning: "Holding firm; good for steady effort." },
  po: { id: "po", hanzi: "破", pinyin: "Pò", english: "Destruction", baseSignal: "red", meaning: "Breaking apart; avoid starts, suits demolition." },
  wei_officer: { id: "wei_officer", hanzi: "危", pinyin: "Wēi", english: "Danger", baseSignal: "green", meaning: "Precarious but workable with care." },
  cheng: { id: "cheng", hanzi: "成", pinyin: "Chéng", english: "Success", baseSignal: "green", meaning: "Completion; broadly auspicious." },
  shou: { id: "shou", hanzi: "收", pinyin: "Shōu", english: "Receive", baseSignal: "red", meaning: "Gathering in; collect rather than begin." },
  kai_officer: { id: "kai_officer", hanzi: "开", pinyin: "Kāi", english: "Open", baseSignal: "green", meaning: "Opening; good for launches and beginnings." },
  bi: { id: "bi", hanzi: "闭", pinyin: "Bì", english: "Close", baseSignal: "red", meaning: "Closing up; rest and storage." },
};

// ── Twelve Gods 黄道/黑道 (index = tyme4ts TwelveStar index) ───────────────
export const TWELVE_GODS = ["qing_long", "ming_tang", "tian_xing", "zhu_que", "jin_kui", "tian_de", "bai_hu_god", "yu_tang", "tian_lao", "xuan_wu_god", "si_ming", "gou_chen"] as const;
export type TwelveGod = (typeof TWELVE_GODS)[number];

const god = (id: TwelveGod, hanzi: string, pinyin: string, english: string, path: "huang_dao" | "hei_dao") => ({ id, hanzi, pinyin, english, path });
export const TWELVE_GOD_INFO: Record<TwelveGod, TermInfo<TwelveGod> & { path: "huang_dao" | "hei_dao" }> = {
  qing_long: god("qing_long", "青龙", "Qīng Lóng", "Azure Dragon", "huang_dao"),
  ming_tang: god("ming_tang", "明堂", "Míng Táng", "Bright Hall", "huang_dao"),
  tian_xing: god("tian_xing", "天刑", "Tiān Xíng", "Heavenly Punishment", "hei_dao"),
  zhu_que: god("zhu_que", "朱雀", "Zhū Què", "Vermilion Bird", "hei_dao"),
  jin_kui: god("jin_kui", "金匮", "Jīn Guì", "Golden Coffer", "huang_dao"),
  tian_de: god("tian_de", "天德", "Tiān Dé", "Heavenly Virtue", "huang_dao"),
  bai_hu_god: god("bai_hu_god", "白虎", "Bái Hǔ", "White Tiger", "hei_dao"),
  yu_tang: god("yu_tang", "玉堂", "Yù Táng", "Jade Hall", "huang_dao"),
  tian_lao: god("tian_lao", "天牢", "Tiān Láo", "Heavenly Prison", "hei_dao"),
  xuan_wu_god: god("xuan_wu_god", "玄武", "Xuán Wǔ", "Black Tortoise", "hei_dao"),
  si_ming: god("si_ming", "司命", "Sī Mìng", "Life Controller", "huang_dao"),
  gou_chen: god("gou_chen", "勾陈", "Gōu Chén", "Hook Array", "hei_dao"),
};

// ── Qimen Nine Stars ────────────────────────────────────────────────────────
export const QIMEN_STARS = ["peng", "rui", "chong", "fu_star", "qin", "xin_star", "zhu_star", "ren_star", "ying"] as const;
export type QimenStar = (typeof QIMEN_STARS)[number];

// VERIFY: V5.2 (English renderings of star names)
const star = (id: QimenStar, hanzi: string, pinyin: string, english: string, home: PalaceNumber, element: Element) => ({ id, hanzi, pinyin, english, home, element });
export const QIMEN_STAR_INFO: Record<QimenStar, TermInfo<QimenStar> & { home: PalaceNumber; element: Element }> = {
  peng: star("peng", "天蓬", "Tiān Péng", "Canopy", 1, "water"),
  rui: star("rui", "天芮", "Tiān Ruì", "Grain", 2, "earth"),
  chong: star("chong", "天冲", "Tiān Chōng", "Impulse", 3, "wood"),
  fu_star: star("fu_star", "天辅", "Tiān Fǔ", "Assistant", 4, "wood"),
  qin: star("qin", "天禽", "Tiān Qín", "Bird", 5, "earth"),
  xin_star: star("xin_star", "天心", "Tiān Xīn", "Heart", 6, "metal"),
  zhu_star: star("zhu_star", "天柱", "Tiān Zhù", "Pillar", 7, "metal"),
  ren_star: star("ren_star", "天任", "Tiān Rèn", "Duty", 8, "earth"),
  ying: star("ying", "天英", "Tiān Yīng", "Hero", 9, "fire"),
};

// ── Qimen Eight Doors ───────────────────────────────────────────────────────
export const QIMEN_DOORS = ["xiu", "si_door", "shang", "du", "kai", "jing_fear", "sheng", "jing_view"] as const;
export type QimenDoor = (typeof QIMEN_DOORS)[number];

type DoorClass = "auspicious" | "neutral" | "inauspicious";
const door = (id: QimenDoor, hanzi: string, pinyin: string, english: string, home: PalaceNumber, element: Element, cls: DoorClass, meaning: string) =>
  ({ id, hanzi, pinyin, english, home, element, class: cls, meaning });
export const QIMEN_DOOR_INFO: Record<QimenDoor, TermInfo<QimenDoor> & { home: PalaceNumber; element: Element; class: DoorClass }> = {
  xiu: door("xiu", "休门", "Xiū Mén", "Rest Door", 1, "water", "auspicious", "Rest, recovery and meeting people at ease."),
  si_door: door("si_door", "死门", "Sǐ Mén", "Death Door", 2, "earth", "inauspicious", "Endings and stagnation; avoid new starts."),
  shang: door("shang", "伤门", "Shāng Mén", "Harm Door", 3, "wood", "inauspicious", "Conflict and injury; suits pursuit and competition only."),
  du: door("du", "杜门", "Dù Mén", "Block Door", 4, "wood", "neutral", "Blocked and hidden; suits secrecy and retreat."),
  kai: door("kai", "开门", "Kāi Mén", "Open Door", 6, "metal", "auspicious", "Opening; careers, launches and new ventures."),
  jing_fear: door("jing_fear", "惊门", "Jīng Mén", "Fear Door", 7, "metal", "inauspicious", "Alarm and disputes; expect surprises."),
  sheng: door("sheng", "生门", "Shēng Mén", "Life Door", 8, "earth", "auspicious", "Growth and profit; business and property."),
  jing_view: door("jing_view", "景门", "Jǐng Mén", "View Door", 9, "fire", "neutral", "Visibility and documents; presentations and paperwork."),
};
export const SAN_JI_MEN: readonly QimenDoor[] = ["kai", "xiu", "sheng"];

// ── Qimen Deities ───────────────────────────────────────────────────────────
export const QIMEN_DEITIES = ["zhi_fu_deity", "teng_she", "tai_yin", "liu_he", "bai_hu", "xuan_wu", "jiu_di", "jiu_tian", "gou_chen_deity", "zhu_que_deity", "tai_chang"] as const;
export type QimenDeity = (typeof QIMEN_DEITIES)[number];

export const QIMEN_DEITY_INFO: Record<QimenDeity, TermInfo<QimenDeity>> = {
  zhi_fu_deity: { id: "zhi_fu_deity", hanzi: "值符", pinyin: "Zhí Fú", english: "Chief", meaning: "Leadership and noble support." },
  teng_she: { id: "teng_she", hanzi: "腾蛇", pinyin: "Téng Shé", english: "Serpent", meaning: "Anxiety, illusion and twists." },
  tai_yin: { id: "tai_yin", hanzi: "太阴", pinyin: "Tài Yīn", english: "Moon", meaning: "Quiet help and behind-the-scenes plans." },
  liu_he: { id: "liu_he", hanzi: "六合", pinyin: "Liù Hé", english: "Harmony", meaning: "Partnerships, agreements and matchmaking." },
  bai_hu: { id: "bai_hu", hanzi: "白虎", pinyin: "Bái Hǔ", english: "Tiger", meaning: "Force, pressure and danger." },
  xuan_wu: { id: "xuan_wu", hanzi: "玄武", pinyin: "Xuán Wǔ", english: "Tortoise", meaning: "Deception and loss; guard details." },
  jiu_di: { id: "jiu_di", hanzi: "九地", pinyin: "Jiǔ Dì", english: "Earth", meaning: "Steadiness, patience and holding ground." },
  jiu_tian: { id: "jiu_tian", hanzi: "九天", pinyin: "Jiǔ Tiān", english: "Heaven", meaning: "Bold, outward and expansive action." },
  gou_chen_deity: { id: "gou_chen_deity", hanzi: "勾陈", pinyin: "Gōu Chén", english: "Hook", meaning: "Entanglement and slow disputes." },
  zhu_que_deity: { id: "zhu_que_deity", hanzi: "朱雀", pinyin: "Zhū Què", english: "Phoenix", meaning: "Words, documents and gossip." },
  tai_chang: { id: "tai_chang", hanzi: "太常", pinyin: "Tài Cháng", english: "Constancy", meaning: "Ceremony, food and steady routine." },
};

// ── Ten Gods (index = tyme4ts TenStar index) ───────────────────────────────
export const TEN_GODS = ["bi_jian", "jie_cai", "shi_shen", "shang_guan", "pian_cai", "zheng_cai", "qi_sha", "zheng_guan", "pian_yin", "zheng_yin"] as const;
export type TenGod = (typeof TEN_GODS)[number];
export type TenGodGroup = "companion" | "output" | "wealth" | "officer" | "resource";

const ten = (id: TenGod, hanzi: string, pinyin: string, english: string, group: TenGodGroup, meaning: string) => ({ id, hanzi, pinyin, english, group, meaning });
export const TEN_GOD_INFO: Record<TenGod, TermInfo<TenGod> & { group: TenGodGroup }> = {
  bi_jian: ten("bi_jian", "比肩", "Bǐ Jiān", "Friend", "companion", "Peers and self-reliance."),
  jie_cai: ten("jie_cai", "劫财", "Jié Cái", "Rob Wealth", "companion", "Competition and bold risk."),
  shi_shen: ten("shi_shen", "食神", "Shí Shén", "Eating God", "output", "Ease, creativity and enjoyment."),
  shang_guan: ten("shang_guan", "伤官", "Shāng Guān", "Hurting Officer", "output", "Expression, talent and rebellion."),
  pian_cai: ten("pian_cai", "偏财", "Piān Cái", "Indirect Wealth", "wealth", "Windfalls, deals and opportunity."),
  zheng_cai: ten("zheng_cai", "正财", "Zhèng Cái", "Direct Wealth", "wealth", "Earned income and steady assets."),
  qi_sha: ten("qi_sha", "七杀", "Qī Shā", "Seven Killings", "officer", "Pressure, power and challenge."),
  zheng_guan: ten("zheng_guan", "正官", "Zhèng Guān", "Direct Officer", "officer", "Status, rules and responsibility."),
  pian_yin: ten("pian_yin", "偏印", "Piān Yìn", "Indirect Resource", "resource", "Unconventional insight and solitude."),
  zheng_yin: ten("zheng_yin", "正印", "Zhèng Yìn", "Direct Resource", "resource", "Support, learning and protection."),
};

// ── UI labels (GLOSSARY §15) ────────────────────────────────────────────────
export const UI_LABELS = {
  nav_today: { id: "nav_today", hanzi: "今日", pinyin: "Jīnrì", english: "Today" },
  nav_bazi: { id: "nav_bazi", hanzi: "八字", pinyin: "Bāzì", english: "BaZi" },
  nav_qimen: { id: "nav_qimen", hanzi: "奇门", pinyin: "Qímén", english: "Qimen" },
  nav_dates: { id: "nav_dates", hanzi: "择日", pinyin: "Zérì", english: "Dates" },
  nav_journal: { id: "nav_journal", hanzi: "日志", pinyin: "Rìzhì", english: "Journal" },
  nav_learn: { id: "nav_learn", hanzi: "学习", pinyin: "Xuéxí", english: "Learn" },
  nav_settings: { id: "nav_settings", hanzi: "设置", pinyin: "Shèzhì", english: "Settings" },
  day_master: { id: "day_master", hanzi: "日主", pinyin: "Rìzhǔ", english: "Day Master" },
  da_yun: { id: "da_yun", hanzi: "大运", pinyin: "Dàyùn", english: "Luck Pillars" },
  liu_nian: { id: "liu_nian", hanzi: "流年", pinyin: "Liúnián", english: "Annual Flow" },
  hidden_stems: { id: "hidden_stems", hanzi: "藏干", pinyin: "Cánggān", english: "Hidden Stems" },
  solar_term: { id: "solar_term", hanzi: "节气", pinyin: "Jiéqì", english: "Solar Term" },
  shi_chen: { id: "shi_chen", hanzi: "时辰", pinyin: "Shíchen", english: "Two-Hour Period" },
  true_solar_time: { id: "true_solar_time", hanzi: "真太阳时", pinyin: "Zhēn Tàiyáng Shí", english: "True Solar Time" },
  yong_shen: { id: "yong_shen", hanzi: "用神", pinyin: "Yòngshén", english: "Favourable Element" },
  outcome_accurate: { id: "outcome_accurate", hanzi: "准", pinyin: "Zhǔn", english: "Accurate" },
  outcome_partial: { id: "outcome_partial", hanzi: "半", pinyin: "Bàn", english: "Partial" },
  outcome_inaccurate: { id: "outcome_inaccurate", hanzi: "误", pinyin: "Wù", english: "Inaccurate" },
} satisfies Record<string, TermInfo>;

// ── Flat lookup for <Term id=…> ─────────────────────────────────────────────
const ALL: TermInfo[] = [
  ...Object.values(ELEMENT_INFO), ...Object.values(STEM_INFO), ...Object.values(BRANCH_INFO),
  ...Object.values(PALACE_INFO), ...Object.values(OFFICER_INFO), ...Object.values(TWELVE_GOD_INFO),
  ...Object.values(QIMEN_STAR_INFO), ...Object.values(QIMEN_DOOR_INFO), ...Object.values(QIMEN_DEITY_INFO),
  ...Object.values(TEN_GOD_INFO), ...Object.values(UI_LABELS),
];

export const TERMS: Readonly<Record<string, TermInfo>> = Object.freeze(
  Object.fromEntries(ALL.map((t) => [t.id, t])),
);
export const TERM_COUNT = ALL.length;

export function term(id: string): TermInfo {
  const t = TERMS[id];
  if (!t) throw new Error(`Unknown glossary id: ${id}`);
  return t;
}
