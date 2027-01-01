/**
 * The general reading of a year for one birth-year animal (DOMAIN §3.12). It only sums up the stars the year places on the animal:
 * the personal forecast never uses it, and its label never reaches an outlook or a score.
 */
import { STAR_COPY } from "@/content/annualForecastCopy";
import { NO_TOPIC_STAR, ZODIAC_TOPICS, ZODIAC_TOPIC_STARS, ZODIAC_YEAR, type TopicStatus, type ZodiacBand, type ZodiacTopic } from "@/content/zodiacTopicCopy";
import { taiSuiRelations, type TaiSuiRelation } from "@/engine/annualForecast";
import { annualStars, type AnnualStars, type StarYear, type YearStar } from "@/engine/annualStars";
import type { Branch } from "@/engine/glossary";

export interface TopicReading { topic: ZodiacTopic; status: TopicStatus; advice: string[]; stars: YearStar[] }
export interface ZodiacReading {
  stars: AnnualStars;
  helpful: YearStar[];
  care: YearStar[];
  band: ZodiacBand;
  /** The Tai Sui relation that took the label down a step, if one did. */
  loweredBy: TaiSuiRelation | null;
  headline: string;
  advice: string;
  topics: TopicReading[];
}

/** Helpful stars decide the label, one step lower on the year's own animal (值太岁) or its opposite (冲太岁). Stars to take care with are shown beside it but not counted. VERIFY: V2.20 */
export function zodiacBand(helpful: number, relations: readonly TaiSuiRelation[]): { band: ZodiacBand; loweredBy: TaiSuiRelation | null } {
  const met = relations.find((r) => r === "zhi" || r === "chong") ?? null;
  if (helpful < 2) return { band: "even", loweredBy: null };
  if (helpful === 2) return { band: met ? "even" : "good", loweredBy: met };
  return { band: met ? "good" : "great", loweredBy: met };
}

/** How many stars an entry names: some entries hold two that always fall together. */
export const starCount = (stars: readonly YearStar[]) => stars.reduce((n, s) => n + STAR_COPY[s].hanzi.split(" ").length, 0);

export function zodiacReading(animal: Branch, year: StarYear): ZodiacReading {
  // `added` stars are left out: the label is fitted to a source that does not have them (V2.20).
  const stars = annualStars(animal, year), all: YearStar[] = [stars.cycle, ...stars.extras];
  const helpful = all.filter((s) => STAR_COPY[s].tone === "helpful"), care = all.filter((s) => STAR_COPY[s].tone === "care");
  const topics = ZODIAC_TOPICS.map((topic): TopicReading => {
    const on = ZODIAC_TOPIC_STARS[topic].filter(([s]) => all.includes(s));
    const good = on.find(([s]) => helpful.includes(s)), bad = on.find(([s]) => care.includes(s));
    return {
      topic,
      status: good && bad ? "mixed" : good ? "helpful" : bad ? "care" : "none",
      advice: good || bad ? [good, bad].flatMap((e) => (e ? [e[1]] : [])) : [NO_TOPIC_STAR],
      stars: on.map(([s]) => s),
    };
  });
  return { stars, helpful, care, ...zodiacBand(starCount(helpful), taiSuiRelations(animal, year.branch)), ...ZODIAC_YEAR[stars.cycle], topics };
}
