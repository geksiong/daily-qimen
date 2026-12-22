/** Text for the annual forecast. Tendencies and suggestions only: never predict illness, death, divorce or loss. */
import type { Outlook, SpecialEvent, TaiSuiRelation } from "@/engine/annualForecast";
import type { Slot } from "@/engine/baziEngine";
import type { TenGod } from "@/engine/glossary";

export const OUTLOOK_COPY: Record<Outlook, { hanzi: string; english: string; tone: string; summary: string }> = {
  supportive: { hanzi: "顺", english: "Supportive", tone: "st-green", summary: "The main influences of the year suit your chart. A good time to move plans forward." },
  mixed: { hanzi: "平", english: "Mixed", tone: "st-amber", summary: "Helpful and difficult influences roughly balance. Choose your timing and stay flexible." },
  challenging: { hanzi: "慎", english: "Challenging", tone: "st-red", summary: "The main influences of the year work against your chart's balance. Pace yourself and prepare before big moves." },
};

/** `help` is shown when the element is favourable, `watch` when it is not. */
export const TEN_GOD_THEME: Record<TenGod, { theme: string; help: string; watch: string }> = {
  bi_jian: { theme: "Peers, independence and standing on your own feet.", help: "Friends and colleagues can back you; shared efforts go well.", watch: "Rivalry or stubbornness can drain time and money. Agree terms early." },
  jie_cai: { theme: "Competition, bold moves and shared resources.", help: "Drive and teamwork can open doors that caution would not.", watch: "Be careful with lending, guarantees and impulsive spending." },
  shi_shen: { theme: "Creativity, enjoyment and steady output.", help: "Good for making, teaching and work that shows your skill.", watch: "Comfort can slide into drift. Keep a routine and finish things." },
  shang_guan: { theme: "Expression, originality and questioning the rules.", help: "Good for performance, new ideas and standing out.", watch: "Sharp words can strain ties with managers or authorities. Pause before replying." },
  pian_cai: { theme: "Opportunity, deals and wider networks.", help: "Open to side projects, sales and new contacts.", watch: "Fast gains can tempt you to overreach. Set limits first." },
  zheng_cai: { theme: "Earned income, practical matters and commitment.", help: "Steady work and careful budgeting pay off.", watch: "Money or duties can take up all your energy. Avoid taking on too much." },
  qi_sha: { theme: "Pressure, challenge and decisive action.", help: "Demanding tasks can build authority and respect.", watch: "Stress can build up. Protect rest and avoid needless confrontation." },
  zheng_guan: { theme: "Responsibility, status and structure.", help: "Good for recognition, formal roles and orderly progress.", watch: "Rules and expectations can feel heavy. Keep paperwork in order." },
  pian_yin: { theme: "Insight, specialist study and time alone.", help: "Good for research, unusual skills and reflection.", watch: "Overthinking or isolation can stall action. Stay in touch with people." },
  zheng_yin: { theme: "Learning, support and protection.", help: "Good for study, mentors and qualifications.", watch: "Relying on others or waiting for certainty can slow you down." },
};

export const SLOT_AREA: Record<Slot, string> = {
  year: "family background and wider circle",
  month: "career and working environment",
  day: "yourself and close partnership",
  hour: "children, projects and later plans",
};

export const TAI_SUI_COPY: Record<TaiSuiRelation, { hanzi: string; english: string; meaning: string }> = {
  zhi: { hanzi: "值太岁", english: "Own year", meaning: "The year repeats your birth-year animal. Traditionally a year of change; keep a low profile." },
  chong: { hanzi: "冲太岁", english: "Clash", meaning: "The year opposes your birth-year animal. Movement and change are likelier; plan for them." },
  xing: { hanzi: "刑太岁", english: "Punishment", meaning: "Friction with rules or people. Check details and keep agreements clear." },
  hai: { hanzi: "害太岁", english: "Harm", meaning: "Misunderstandings come more easily. Confirm things directly." },
  po: { hanzi: "破太岁", english: "Destruction", meaning: "Small disruptions to plans. Leave some slack." },
};

export const SPECIAL_COPY: Record<SpecialEvent["type"], { hanzi: string; english: string; meaning: string }> = {
  fu_yin: { hanzi: "伏吟", english: "Repeated pillar", meaning: "The same pillar returns, so its themes are amplified and old matters can resurface." },
  fan_yin: { hanzi: "反吟", english: "Full opposition", meaning: "Stem and branch both oppose this pillar, which points to a marked change of direction." },
  sui_yun_bing_lin: { hanzi: "岁运并临", english: "Year matches luck pillar", meaning: "The decade and year share one pillar, so the influence of both is stronger than usual, for better or worse." },
};
