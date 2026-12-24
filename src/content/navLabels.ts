/** Names of the main screens (GLOSSARY §15). */
import type { TermInfo } from "@/engine/glossary";

export const NAV_LABELS = {
  nav_today: { id: "nav_today", hanzi: "今日", pinyin: "Jīnrì", english: "Today" },
  nav_bazi: { id: "nav_bazi", hanzi: "八字", pinyin: "Bāzì", english: "BaZi" },
  nav_qimen: { id: "nav_qimen", hanzi: "奇门", pinyin: "Qímén", english: "Qimen" },
  nav_dates: { id: "nav_dates", hanzi: "择日", pinyin: "Zérì", english: "Dates" },
  nav_journal: { id: "nav_journal", hanzi: "日志", pinyin: "Rìzhì", english: "Journal" },
  nav_learn: { id: "nav_learn", hanzi: "学习", pinyin: "Xuéxí", english: "Learn" },
  nav_settings: { id: "nav_settings", hanzi: "设置", pinyin: "Shèzhì", english: "Settings" },
} satisfies Record<string, TermInfo>;
