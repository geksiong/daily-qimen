/**
 * The year's outlook as a few plain sentences for the main forecast card (UI_UX_SPEC §4, annual forecast). Restates the
 * forecast and judges nothing new. No technical terms: the sections below the card carry those.
 */
import { PLAIN_AREA, TEN_GOD_THEME, YEAR_OPENING } from "@/content/annualForecastCopy";
import { yearSummary, type AnnualForecast } from "@/engine/annualForecast";
import type { PillarReading } from "@/engine/yearPillars";

const MONTHS = ["February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December", "January"];
const list = (xs: readonly string[]) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const lowerFirst = (s: string) => s[0]!.toLowerCase() + s.slice(1);

/** Solar months as the calendar months they mostly cover, with runs joined: [0, 3, 4, 5] → "February and May to July". */
export function monthsInWords(indexes: readonly number[]): string {
  const runs: [number, number][] = [];
  for (const i of indexes) {
    const last = runs.at(-1);
    if (last && last[1] === i - 1) last[1] = i;
    else runs.push([i, i]);
  }
  return list(runs.map(([a, b]) => (a === b ? MONTHS[a]! : `${MONTHS[a]} to ${MONTHS[b]}`)));
}

export interface YearInWords {
  opening: string;
  /** What the year is about, and where it shows. */
  about: string;
  /** The background decade, timing and tradition. Empty when there is nothing to say. */
  timing: string;
}

export function yearInWords(f: AnnualForecast, nowMs: number): YearInWords {
  const { theme, strong, careful } = yearSummary(f);
  const stem = f.reasons.find((r) => r.rule === "stem")!, branch = f.reasons.find((r) => r.rule === "branch")!;
  const about: string[] = [], timing: string[] = [];

  const themeOf = (god: typeof theme.god) => lowerFirst(TEN_GOD_THEME[god].theme);
  const advice = (god: typeof theme.god, good: boolean) => (good ? TEN_GOD_THEME[god].help : TEN_GOD_THEME[god].watch);
  about.push(`The year is mostly about ${themeOf(theme.god)}`, advice(theme.god, theme.favourable));
  // The second theme matters to a reader mainly when it pulls the other way. A full group acts as its own element, not as the branch's Ten God.
  const under = f.hidden[0]!.tenGod;
  if (!stem.limit && !branch.group && branch.favourable !== stem.favourable) {
    about.push(`${branch.favourable ? "On the brighter side" : "On the harder side"}, it also brings ${themeOf(under)}`, advice(under, branch.favourable));
  }

  const areas = (test: (p: PillarReading) => boolean) => list(f.pillars.filter(test).map((p) => PLAIN_AREA[p.slot]));
  const helped = areas((p) => p.contacts.some((c) => c.effect > 0)), strained = areas((p) => p.contacts.some((c) => c.effect < 0));
  const stirred = areas((p) => p.contacts.some((c) => c.type === "clash" && c.effect === 0));
  if (helped) about.push(`Changes involving ${helped} can work in your favour, so take the first step on one you have been considering.`);
  if (strained) about.push(`Go carefully with ${strained}, where change or strain is likelier: prepare early and talk things through.`);
  if (stirred) about.push(`You may notice some movement around ${stirred}. It is a good moment to check how things stand and make small adjustments.`);
  if (f.reasons.some((r) => r.effect < 0 && (r.rule === "offends_year" || r.rule === "opposes_day" || r.rule === "year_equals_luck"))) {
    about.push("The year may ask more of you than usual, so choose what matters most and protect your rest.");
  }

  const decade = f.reasons.find((r) => r.rule === "luck");
  if (decade?.effect) timing.push(decade.effect > 0 ? "The ten-year period behind this year gives you extra support, so build things meant to last." : "The ten-year period behind this year adds some weight, so allow more time for things.");
  const conflict = f.reasons.find((r) => r.rule === "luck_conflict");
  if (conflict?.effect) timing.push(conflict.effect > 0 ? "The year also eases something that has been holding you back in this ten-year period, so try again with something that had stalled." : "The year pulls against the direction of the wider ten-year period, so expect to adjust plans as you go.");
  if (f.luckChange) timing.push(`${f.luckChange.from ? "A new" : "Your first"} ten-year period also begins this year, so expect a gradual change of direction. Think about what to carry forward and what to leave behind.`);

  // In the current year, only months that are not over are any use.
  const current = nowMs >= f.startEpochMs && nowMs < f.endEpochMs;
  const ahead = (months: number[]) => (current ? months.filter((i) => nowMs < f.months[i]!.endEpochMs) : months);
  const good = ahead(strong.months), hard = ahead(careful.months);
  const still = current ? " left this year" : "";
  if (good.length) timing.push(`The ${strong.leaning ? "slightly easier" : "best"} time${still} for moving plans forward is roughly ${monthsInWords(good)}, so ${strong.leaning ? "save any important steps for then" : "plan your bigger steps for then"}.`);
  if (hard.length) timing.push(`Take things ${careful.leaning ? "a little slower" : "more slowly"} around ${monthsInWords(hard)}, and use the time to prepare, review or learn.`);

  if (f.taiSui.includes("zhi")) timing.push("It is also the year of your own birth animal, when you may be more visible and have more asked of you. Choose a few priorities and pace yourself.");
  if (f.taiSui.includes("chong")) timing.push("The year's animal is also the opposite of yours, by tradition a sign of change, so it can suit a change you already want. Keep something in reserve.");

  return { opening: YEAR_OPENING[f.lean === "supportive" ? "leaning_supportive" : f.lean ? "leaning_challenging" : f.outlook], about: about.join(" "), timing: timing.join(" ") };
}
