/** The twelve life stages in words. The images follow 《五行精纪》 (a person from birth to conception again); the short meanings are this app's own. VERIFY: V6.14 */
import type { LifeStage } from "@/engine/lifeStages";

export const LIFE_STAGE_INFO: Record<LifeStage, { hanzi: string; pinyin: string; english: string; meaning: string }> = {
  chang_sheng: { hanzi: "长生", pinyin: "Chángshēng", english: "Birth", meaning: "New life, and steady room to grow." },
  mu_yu: { hanzi: "沐浴", pinyin: "Mùyù", english: "Bathing", meaning: "The newborn's first bath: fresh but easily hurt. Also called 败." },
  guan_dai: { hanzi: "冠带", pinyin: "Guāndài", english: "Coming of age", meaning: "Dressed as an adult: taking shape and being noticed." },
  lin_guan: { hanzi: "临官", pinyin: "Línguān", english: "Taking office", meaning: "Able and at work. Also called 禄 or 建禄." },
  di_wang: { hanzi: "帝旺", pinyin: "Dìwàng", english: "Peak", meaning: "Full strength, with decline to follow." },
  shuai: { hanzi: "衰", pinyin: "Shuāi", english: "Decline", meaning: "Past the peak, and calmer." },
  bing: { hanzi: "病", pinyin: "Bìng", english: "Illness", meaning: "Energy runs low. It describes the stem, not your health." },
  si: { hanzi: "死", pinyin: "Sǐ", english: "Death", meaning: "Activity stops. An image for the stem, never a prediction." },
  mu: { hanzi: "墓", pinyin: "Mù", english: "Tomb", meaning: "Stored away, as in a vault. Also called 库." },
  jue: { hanzi: "绝", pinyin: "Jué", english: "Ending", meaning: "The old cycle has ended and nothing has begun." },
  tai: { hanzi: "胎", pinyin: "Tāi", english: "Conception", meaning: "A new beginning, not yet visible." },
  yang: { hanzi: "养", pinyin: "Yǎng", english: "Nurture", meaning: "Growing quietly before birth." },
};
