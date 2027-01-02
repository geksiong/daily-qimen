/** Learn section topics (UI_UX §3c). Order is the suggested reading order. */
export interface LearnTopic {
  slug: string;
  hanzi: string;
  pinyin: string;
  english: string;
  summary: string;
  sections: { id: string; title: string }[];
}

export const TOPICS: readonly LearnTopic[] = [
  {
    slug: "foundations", hanzi: "基础", pinyin: "Jīchǔ", english: "Foundations",
    summary: "Yin and Yang (阴阳), the Five Elements (五行), the ten Heavenly Stems (天干), the twelve Earthly Branches (地支) and the sixty-pillar cycle (六十甲子) that everything else is built on.",
    sections: [
      { id: "yin-yang", title: "Yin and Yang" }, { id: "elements", title: "The Five Elements" }, { id: "stems", title: "Heavenly Stems" },
      { id: "branches", title: "Earthly Branches" }, { id: "jiazi", title: "The sixty-pillar cycle" },
    ],
  },
  {
    slug: "calendar", hanzi: "历法", pinyin: "Lìfǎ", english: "Calendar and time",
    summary: "Why these systems follow the sun's solar terms (节气), when the year really begins, True Solar Time (真太阳时), and the Zi-hour (子时) question.",
    sections: [
      { id: "solar-terms", title: "The 24 solar terms" }, { id: "year-month", title: "When years and months change" },
      { id: "shi-chen", title: "Two-hour periods" }, { id: "true-solar-time", title: "True Solar Time" }, { id: "zi-hour", title: "The Zi hour" },
    ],
  },
  {
    slug: "bazi", hanzi: "八字", pinyin: "Bāzì", english: "BaZi: the Four Pillars",
    summary: "Reading a birth chart: the Day Master (日主), the Ten Gods (十神), family (六亲), hidden stems (藏干), strength and favourable elements (用神), life stages (十二长生), interactions between pillars (合冲刑害), luck pillars (大运), the annual forecast (流年), Tai Sui (太岁) and the yearly stars (神煞).",
    sections: [
      { id: "pillars", title: "Four pillars, eight characters" }, { id: "day-master", title: "The Day Master" }, { id: "ten-gods", title: "The Ten Gods" },
      { id: "relatives", title: "Family in the chart" }, { id: "hidden-stems", title: "Hidden stems" },
      { id: "strength", title: "Strength and favourable elements" }, { id: "life-stages", title: "The twelve life stages" },
      { id: "interactions", title: "Combinations, clashes and punishments" }, { id: "luck", title: "Luck pillars and annual flow" },
      { id: "annual-forecast", title: "How the annual forecast works" },
      { id: "repeated-pillars", title: "Repeated and opposed pillars" }, { id: "tai-sui", title: "Offending Tai Sui" },
      { id: "twelve-stars", title: "The twelve stars" }, { id: "year-stars", title: "The other yearly stars" },
    ],
  },
  {
    slug: "bone-weight", hanzi: "称骨", pinyin: "Chēnggǔ", english: "Bone Weight",
    summary: "Browse the four weight tables and all 52 verses, with English translations, reading notes and source information.",
    sections: [
      { id: "method", title: "The four weights" }, { id: "calendar-rules", title: "Calendar and hour rules" },
      { id: "weight-tables", title: "Weight tables" }, { id: "example", title: "Worked example" },
      { id: "verses", title: "All 52 verses" }, { id: "sources", title: "Sources and attribution" },
    ],
  },
  {
    slug: "tong-shu", hanzi: "通书", pinyin: "Tōngshū", english: "The Tong Shu almanac",
    summary: "The twelve Day Officers (建除), Yellow and Black Path (黄道黑道) days and hours, inauspicious days, and the directions to avoid.",
    sections: [
      { id: "officers", title: "The twelve Day Officers" }, { id: "paths", title: "Yellow and Black Path" },
      { id: "special-days", title: "Days to avoid" }, { id: "directions", title: "Directions to avoid" }, { id: "yi-ji", title: "Suitable and avoid lists" },
    ],
  },
  {
    slug: "qimen", hanzi: "奇门", pinyin: "Qímén", english: "Qimen Dunjia",
    summary: "The nine palaces (九宫), how a chart is built from the solar term (节气) and the hour (时辰), the stars (九星), doors (八门) and deities (八神), and how to read one for a question.",
    sections: [
      { id: "palaces", title: "The nine palaces" }, { id: "dun-ju", title: "Dun, Yuan and Ju" }, { id: "ju-method", title: "Zhi Run and Chai Bu" }, { id: "earth-plate", title: "The earth plate" },
      { id: "lead", title: "The lead: Zhi Fu and Zhi Shi" }, { id: "components", title: "Stars, doors and deities" },
      { id: "markers", title: "Void, Travelling Horse and formations" }, { id: "layouts", title: "Rotating and flying plates" },
      { id: "reading", title: "Reading a chart" }, { id: "yearly", title: "The yearly chart" }, { id: "example", title: "Build a chart step by step" },
    ],
  },
  {
    slug: "qimen-extras", hanzi: "奇门附注", pinyin: "Qímén Fùzhù", english: "Extra marks on the Qimen chart",
    summary: "The circles, dots, battle titles, hexagrams (卦), grey corners and other marks in Practitioner mode: what they mean, how they are worked out, and how well established each one is.",
    sections: [
      { id: "overview", title: "What the extra marks are" }, { id: "stem-pairs", title: "Circles above the earth stem" },
      { id: "star-strength", title: "Dots above the star" }, { id: "stem-strength", title: "Dots above the heaven stem" },
      { id: "battle-titles", title: "Battle titles" }, { id: "hexagrams", title: "Hexagrams and the moving line" },
      { id: "flying-stars", title: "Hourly flying stars" }, { id: "outer-plate", title: "Grey corners" }, { id: "birth-charts", title: "Extra marks on birth charts" },
      { id: "example", title: "Worked example" },
    ],
  },
  {
    slug: "daily-guide", hanzi: "今日", pinyin: "Jīnrì", english: "How the daily guide works",
    summary: "How this app turns the almanac (通书), your BaZi (八字) and the live Qimen (奇门) chart into one answer, a best time and a direction.",
    sections: [
      { id: "answer", title: "How today is read" }, { id: "overview", title: "Today by topic" }, { id: "signals", title: "Three signals" }, { id: "banner", title: "The eight readings" }, { id: "backing", title: "What backs the advice" }, { id: "timeline", title: "The two-hour timeline" },
      { id: "direction", title: "Choosing a direction" }, { id: "date-finder", title: "How dates are scored" }, { id: "limits", title: "What is simplified" },
    ],
  },
  {
    slug: "glossary", hanzi: "词汇", pinyin: "Cíhuì", english: "Glossary",
    summary: "Every term used in the app, searchable by Chinese, pinyin (with or without tones) or English.",
    sections: [],
  },
];

export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug);
