/** Zhi Run and Chai Bu side by side around the leap of December 2024, for Learn. Every value comes from the engine. */
import { castQimen } from "@/engine/qimenEngine";
import type { JuResult } from "@/engine/qimenJu";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";

/** First days of four successive Zhi Run blocks: two ahead of their terms, the leap, and the first one behind. */
export const JU_EXAMPLE_DATES = ["2024-11-11", "2024-11-26", "2024-12-11", "2024-12-26"] as const;

export function juExample(): { date: string; zhiRun: JuResult; chaiBu: JuResult }[] {
  const ju = (date: string, qimen_ju_method: "zhi_run" | "chai_bu") =>
    castQimen({ epochMs: Date.parse(`${date}T12:00:00+08:00`), zone: "UTC+8", longitude: null, config: { ...DEFAULT_SCHOOL_CONFIG, qimen_ju_method } }).ju;
  return JU_EXAMPLE_DATES.map((date) => ({ date, zhiRun: ju(date, "zhi_run"), chaiBu: ju(date, "chai_bu") }));
}
