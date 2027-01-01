/**
 * Advisor's topics, one for each natal animal (UI_UX §3.3): how the year meets each natal animal, in plain words. Restates the forecast (DOMAIN §3.8)
 * and judges nothing new: only the outlook's own effects can help or hinder, and stars never do.
 */
import { DEBATED_COPY, STAR_COPY, TAI_SUI_COPY } from "@/content/annualForecastCopy";
import { CONTACT_HANZI } from "@/content/interactionCopy";
import { starAdvice } from "@/content/starAreaCopy";
import type { AnnualForecast } from "@/engine/annualForecast";
import { allStars, type YearStar } from "@/engine/annualStars";
import type { AreaStatus } from "@/engine/lifeAreas";
import type { PillarContact, PillarReading } from "@/engine/yearPillars";

export interface AnimalAnswer {
  reading: PillarReading;
  status: AreaStatus;
  /** How the year meets this animal. */
  meets: string;
  /** The original terms behind `meets`. */
  meetsZh: string[];
  /** What to do, from the main star and the area of life. */
  advice: string;
  helpful: YearStar[];
  care: YearStar[];
}

function meetsText(c: PillarContact): string {
  switch (c.type) {
    case "clash": return c.effect > 0 ? "The year opposes this animal, and the change it brings can clear the way here."
      : c.effect < 0 ? "The year opposes this animal, so change or strain is likelier here. Prepare early and go gently."
      : "The year opposes this animal, so there may be some movement here, without much gain or harm.";
    case "same": return "This is the year's own animal, so this part of life stands out more.";
    case "six_combo": return "The year pairs with this animal. Cooperation comes more easily, but so do ties that slow you down.";
    case "three_harmony":
    case "directional": return c.effect > 0 ? "The year joins forces with this animal in a way that supports you."
      : c.effect < 0 ? "The year joins forces with this animal in a way that asks more of you. Keep commitments few and clear."
      : "The year joins forces with this animal, without leaning either way.";
    case "half_harmony": return "The year gets on with this animal, though the pull is mild.";
  }
}

export function animalAnswers(f: AnnualForecast): AnimalAnswer[] {
  return f.pillars.map((reading) => {
    const { contacts, debated, stars } = reading;
    // Tai Sui is read against the birth-year animal only (DOMAIN §3.5).
    const taiSui = reading.slot === "year" ? f.taiSui : [];
    const helps = contacts.some((c) => c.effect > 0), hinders = contacts.some((c) => c.effect < 0);
    const all = allStars(stars);
    const lines = [...new Set(contacts.map(meetsText)), ...taiSui.map((r) => TAI_SUI_COPY[r].meaning)];
    if (!lines.length) lines.push(debated.length ? "Small frictions are possible here, though traditions disagree on how much they matter." : "The year does not touch this animal directly, so its stars are the main thing to read.");
    return {
      reading,
      status: helps && hinders ? "mixed" : helps ? "helped" : hinders ? "care" : contacts.length + debated.length + taiSui.length ? "active" : "quiet",
      meets: lines.join(" "),
      meetsZh: [...new Set([...contacts.map((c) => CONTACT_HANZI[c.type]), ...taiSui.map((r) => TAI_SUI_COPY[r].hanzi),
        ...(contacts.length + taiSui.length ? [] : debated.map((d) => DEBATED_COPY[d.type === "harm" ? "harm" : d.kind].hanzi))])],
      advice: starAdvice(stars.cycle, reading.slot),
      helpful: all.filter((s) => STAR_COPY[s].tone === "helpful"),
      care: all.filter((s) => STAR_COPY[s].tone === "care"),
    };
  });
}
