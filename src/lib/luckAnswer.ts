/**
 * Advisor's ten-year period (大运) on the annual forecast (UI_UX §3.3): what the decade is about, and how this year meets it.
 * Restates the forecast and judges nothing new. The sentences have no technical terms; `zh` carries the original ones beside them.
 */
import { PERSONAL_STAR_COPY, PERSONAL_STAR_PLAIN, TEN_GOD_THEME } from "@/content/annualForecastCopy";
import { luckEffect, type AnnualForecast } from "@/engine/annualForecast";
import { tenGodOf } from "@/engine/baziEngine";
import { TEN_GOD_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { personalStarsAt } from "@/engine/personalStars";
import { hiddenStemsOf, type LuckPillar } from "@/engine/tymeAdapter";
import { decadeAnswer } from "./natalAnswer";

interface Line { title: string; text: string; zh: string[] }
export interface LuckAnswer {
  luck: LuckPillar;
  label: string;
  tone: string;
  text: string;
  /** What the decade is about: the stem's Ten God, then the branch's main one. */
  themes: Line[];
  /** How this year meets the decade. */
  thisYear: Omit<Line, "title">[];
  /** The chart's own stars on the decade. */
  stars: Line[];
}

/** Null when no luck pillar covers most of the year. */
export function luckAnswer(f: AnnualForecast, natal: Natal): LuckAnswer | null {
  const { luck } = f;
  if (!luck) return null;
  const { stem, branch } = luck.pillar, dm = natal.pillars.day.stem, { stemFavourable, branchFavourable } = luckEffect(natal, luck);
  const surface = tenGodOf(dm, stem), under = tenGodOf(dm, hiddenStemsOf(branch)[0]!.stem);
  const theme = (title: string, god: typeof surface, good: boolean): Line => ({ title, text: `${TEN_GOD_THEME[god].theme} ${good ? TEN_GOD_THEME[god].help : TEN_GOD_THEME[god].watch}`, zh: [TEN_GOD_INFO[god].hanzi] });

  const thisYear: LuckAnswer["thisYear"] = [];
  const conflict = f.reasons.find((r) => r.rule === "luck_conflict");
  if (conflict) thisYear.push({
    text: conflict.effect > 0 ? "The year eases something that has been holding you back in this period."
      : conflict.effect < 0 ? "The year pulls against the direction of this period, so plans may need adjusting."
      : "The year and this period pull in different directions, though little comes of it.",
    zh: ["岁运相战"],
  });
  if (f.reasons.some((r) => r.rule === "year_equals_luck")) thisYear.push({ text: "The year repeats this period exactly, so both are felt more strongly. Build on what is already going well, and deal early with what is not.", zh: ["岁运并临"] });
  if (f.repeatsLuckBranch) thisYear.push({ text: "The year has the same animal as this period, so its themes stand out more. Take stock of the period so far, and choose one thing to build on.", zh: ["同支"] });
  const clash = f.reasons.find((r) => r.rule === "clash");
  if (clash?.targets.includes("luck")) thisYear.push({
    text: clash.effect > 0 ? "The year's animal opposes this period's, and the change it brings can clear the way."
      : clash.effect < 0 ? "The year's animal opposes this period's, so change or strain is likelier. Prepare early."
      : "The year's animal opposes this period's, so there may be some movement, without much gain or harm.",
    zh: ["冲"],
  });
  if (f.interactions.some((i) => i.type === "six_combo" && i.members.some((m) => m.key === "transit.luck"))) thisYear.push({ text: "The year's animal pairs with this period's. Cooperation comes more easily, but so do ties that slow you down.", zh: ["六合"] });
  if (!thisYear.length) thisYear.push({ text: "Nothing stands out between this year and the period, so it stays in the background.", zh: [] });

  return {
    luck, ...decadeAnswer(natal, luck),
    themes: surface === under && stemFavourable === branchFavourable
      ? [theme("Throughout", surface, stemFavourable)]
      : [theme("On the surface", surface, stemFavourable), theme("Underneath", under, branchFavourable)],
    thisYear,
    stars: personalStarsAt(natal, branch).map(({ star }) => ({ title: PERSONAL_STAR_PLAIN[star], text: `${PERSONAL_STAR_COPY[star].meaning} ${PERSONAL_STAR_COPY[star].suggestion}`, zh: [PERSONAL_STAR_COPY[star].hanzi] })),
  };
}
