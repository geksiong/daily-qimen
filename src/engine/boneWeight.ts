import { BONE_WEIGHT_POEMS } from "@/content/boneWeightPoems";
import { BONE_WEIGHT_INTERPRETATIONS } from "@/content/boneWeightInterpretations";
import { BONE_WEIGHT_BRANCHES as BRANCHES, BONE_WEIGHT_STEMS as STEMS, DAY_WEIGHTS, HOUR_WEIGHTS, MONTH_WEIGHTS, YEAR_WEIGHTS } from "@/content/boneWeightTables";
import { BONE_WEIGHT_TRANSLATIONS } from "@/content/boneWeightTranslations";
import { boneWeightLunarDate } from "./tymeAdapter";


export interface BoneWeightResult {
  lunar: ReturnType<typeof boneWeightLunarDate>;
  hourBranch: string;
  yearWeight: number;
  monthWeight: number;
  dayWeight: number;
  hourWeight: number;
  total: number;
  poem: string | null;
  translation: string | null;
  interpretation: string | null;
}

/** Birth date is the local civil date. Traditional Zi hour advances the day at 23:00. */
export function calculateBoneWeight(date: string, time: string): BoneWeightResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) throw new Error("Enter a valid birth date and time.");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (year < 1900 || year > 2100 || hour > 23 || minute > 59) throw new Error("Enter a date from 1900–2100 and a valid time.");
  const civil = new Date(Date.UTC(year, month - 1, day));
  if (civil.getUTCFullYear() !== year || civil.getUTCMonth() !== month - 1 || civil.getUTCDate() !== day) throw new Error("Enter a valid calendar date.");
  if (hour === 23) civil.setUTCDate(civil.getUTCDate() + 1);
  const lunar = boneWeightLunarDate(civil.getUTCFullYear(), civil.getUTCMonth() + 1, civil.getUTCDate());
  const stem = STEMS.indexOf(lunar.yearName[0]);
  const branch = BRANCHES.indexOf(lunar.yearName[1] as typeof BRANCHES[number]);
  const yearIndex = Array.from({ length: 60 }, (_, i) => i).find((i) => i % 10 === stem && i % 12 === branch);
  if (yearIndex === undefined) throw new Error("Could not determine the lunar birth year.");
  const hourIndex = Math.floor(((hour + 1) % 24) / 2);
  const yearWeight = YEAR_WEIGHTS[yearIndex];
  const monthWeight = MONTH_WEIGHTS[lunar.month - 1];
  const dayWeight = DAY_WEIGHTS[lunar.day - 1];
  const hourWeight = HOUR_WEIGHTS[hourIndex];
  if ([yearWeight, monthWeight, dayWeight, hourWeight].some((value) => value === undefined)) throw new Error("The lunar date is outside the supported table.");
  const total = yearWeight + monthWeight + dayWeight + hourWeight;
  return { lunar, hourBranch: BRANCHES[hourIndex], yearWeight, monthWeight, dayWeight, hourWeight, total,
    poem: BONE_WEIGHT_POEMS[total - 21] ?? null,
    translation: BONE_WEIGHT_TRANSLATIONS[total - 21] ?? null,
    interpretation: BONE_WEIGHT_INTERPRETATIONS[total - 21] ?? null };
}
