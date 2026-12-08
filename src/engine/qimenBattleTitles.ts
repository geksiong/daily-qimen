import type { Stem } from "./glossary";

/** A chapter of 百战奇略, the hundred battle tactics. */
export interface BattleTitle {
  chapter: number;
  hanzi: string;
  english: string;
}

const title = (chapter: number, hanzi: string, english: string): BattleTitle => ({ chapter, hanzi, english });

/**
 * Titles transcribed from moment chart samples; heaven stem first, earth stem second.
 * Each pair has its own title, but no formula or published mapping is known, so the
 * 43 pairs not yet seen in a labelled sample are left out rather than guessed.
 */
const OBSERVED: Partial<Record<Stem, Partial<Record<Stem, BattleTitle>>>> = {
  yi: {
    yi: title(9, "信战", "Trust"),
    ding: title(2, "谋战", "Stratagem"),
    geng: title(17, "主战", "Defending host"),
  },
  bing: {
    bing: title(45, "轻战", "Recklessness"),
    wu: title(15, "赏战", "Reward"),
    xin: title(5, "步战", "Infantry"),
    ren: title(28, "粮战", "Provisions"),
    gui: title(50, "危战", "Peril"),
  },
  ding: {
    yi: title(1, "计战", "Calculation"),
    ding: title(3, "间战", "Spies"),
    ji: title(31, "斥战", "Scouting"),
  },
  wu: {
    ding: title(18, "客战", "Invading guest"),
    wu: title(82, "和战", "Peace talks"),
    gui: title(24, "势战", "Momentum"),
  },
  ji: {
    wu: title(12, "寡战", "Outnumbered"),
    ji: title(67, "缓战", "Slowness"),
    geng: title(43, "虚战", "Feigned strength"),
    xin: title(79, "避战", "Avoidance"),
    ren: title(81, "声战", "Feint"),
  },
  geng: {
    bing: title(33, "争战", "Contested ground"),
    wu: title(92, "穷战", "Cornered enemy"),
    geng: title(77, "不战", "Not fighting"),
    xin: title(85, "天战", "Heavenly timing"),
    gui: title(80, "围战", "Siege"),
  },
  xin: {
    yi: title(25, "昼战", "Daytime"),
    bing: title(29, "导战", "Local guides"),
    geng: title(16, "罚战", "Punishment"),
    xin: title(38, "守战", "Defence"),
    ren: title(58, "败战", "Defeat"),
  },
  ren: {
    yi: title(10, "教战", "Training"),
    ji: title(40, "后战", "Striking later"),
    geng: title(96, "畏战", "Fear"),
    ren: title(36, "谷战", "Valleys"),
  },
  gui: {
    bing: title(42, "正战", "Orthodox"),
    wu: title(13, "爱战", "Care"),
    ji: title(32, "泽战", "Marshland"),
    ren: title(95, "养战", "Recuperation"),
    gui: title(48, "害战", "Harm"),
  },
};

export function battleTitle(heaven: Stem | undefined, earth: Stem): BattleTitle | null {
  return (heaven && OBSERVED[heaven]?.[earth]) ?? null;
}
