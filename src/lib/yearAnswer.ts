/**
 * Advisor's one answer for the year (UI_UX §3.3): a headline, what the charts say, suggestions, when, and what else is worth knowing.
 * Restates the forecast and judges nothing new. The sentences have no technical terms; `zh` carries the original ones beside them.
 */
import { MONTH_PLAIN, PERSONAL_STAR_COPY, PERSONAL_STAR_PLAIN, PLAIN_AREA, TEN_GOD_THEME, YEAR_OPENING, YEAR_SECTOR_COPY } from "@/content/annualForecastCopy";
import { CONTACT_HANZI } from "@/content/interactionCopy";
import { leadingTheme, yearSummary, type AnnualForecast, type TransitReading } from "@/engine/annualForecast";
import { annualSectors } from "@/engine/annualSectors";
import { PALACE_INFO, TEN_GOD_INFO, type TenGod } from "@/engine/glossary";
import type { PillarContact, PillarReading } from "@/engine/yearPillars";
import type { ReasonMark } from "./dayAnswer";
import { reasonText } from "./forecastText";
import { DIRECTION_NAME } from "./format";

export const MONTHS = ["February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December", "January"];
const list = (xs: readonly string[]) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const lowerFirst = (s: string) => s[0]!.toLowerCase() + s.slice(1);
const themeOf = (god: TenGod) => lowerFirst(TEN_GOD_THEME[god].theme);
const adviceOf = (god: TenGod, good: boolean) => (good ? TEN_GOD_THEME[god].help : TEN_GOD_THEME[god].watch);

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

export interface YearAnswer {
  tone: "green" | "amber" | "red";
  headline: string;
  why: { source: "year" | "you" | "decade"; mark: ReasonMark; text: string; zh: string[] }[];
  suggestions: string[];
  /** Calendar months, and only those not yet over in the current year. `leaning`: no month is clearly one or the other. */
  easier: { months: string; leaning: boolean } | null;
  slower: { months: string; leaning: boolean } | null;
  worthKnowing: { title: string; text: string; zh: string[] }[];
}

export function yearAnswer(f: AnnualForecast, nowMs: number): YearAnswer {
  const { theme, strong, careful } = yearSummary(f);
  const stem = f.reasons.find((r) => r.rule === "stem")!, branch = f.reasons.find((r) => r.rule === "branch")!;
  const opening = YEAR_OPENING[f.lean === "supportive" ? "leaning_supportive" : f.lean ? "leaning_challenging" : f.outlook];
  const split = opening.indexOf(". ");
  const why: YearAnswer["why"] = [], suggestions = [opening.slice(split + 2), adviceOf(theme.god, theme.favourable)];

  why.push({ source: "year", mark: theme.favourable ? "yes" : "no", text: `Mostly about ${themeOf(theme.god)} ${theme.favourable ? "This works for you." : "This takes more effort for you."}`, zh: [TEN_GOD_INFO[theme.god].hanzi] });
  // The second theme matters to a reader mainly when it pulls the other way. A full group acts as its own element, not as the branch's Ten God.
  const under = f.hidden[0]!.tenGod;
  if (!stem.limit && !branch.group && branch.favourable !== stem.favourable) {
    why.push({ source: "year", mark: branch.favourable ? "yes" : "no", text: `${branch.favourable ? "On the brighter side" : "On the harder side"}, also ${themeOf(under)}`, zh: [TEN_GOD_INFO[under].hanzi] });
    suggestions.push(adviceOf(under, branch.favourable));
  }

  const areas = (test: (p: PillarReading) => boolean) => list(f.pillars.filter(test).map((p) => PLAIN_AREA[p.slot]));
  const contactZh = (test: (c: PillarContact) => boolean) => [...new Set(f.pillars.flatMap((p) => p.contacts.filter(test).map((c) => CONTACT_HANZI[c.type])))];
  const helped = areas((p) => p.contacts.some((c) => c.effect > 0)), strained = areas((p) => p.contacts.some((c) => c.effect < 0));
  const stirred = areas((p) => p.contacts.some((c) => c.type === "clash" && c.effect === 0));
  if (helped) { why.push({ source: "you", mark: "yes", text: `Changes involving ${helped} can work in your favour.`, zh: contactZh((c) => c.effect > 0) }); suggestions.push(`Take the first step on a change you have been considering with ${helped}.`); }
  if (strained) { why.push({ source: "you", mark: "no", text: `Change or strain is likelier with ${strained}.`, zh: contactZh((c) => c.effect < 0) }); suggestions.push(`Go carefully with ${strained}: prepare early and talk things through.`); }
  if (stirred) why.push({ source: "you", mark: "partly", text: `There may be some movement around ${stirred}.`, zh: [CONTACT_HANZI.clash] });
  const pressing = f.reasons.filter((r) => r.effect < 0 && (r.rule === "offends_year" || r.rule === "opposes_day" || r.rule === "year_equals_luck"));
  if (pressing.length) {
    why.push({ source: "you", mark: "no", text: "The year may ask more of you than usual.", zh: pressing.map((r) => reasonText(r, "year")[0]) });
  }

  const decade = f.reasons.find((r) => r.rule === "luck");
  if (decade) why.push({
    source: "decade", mark: decade.effect > 0 ? "yes" : decade.effect < 0 ? "no" : "partly",
    text: decade.effect > 0 ? "The ten-year period behind this year gives you extra support." : decade.effect < 0 ? "The ten-year period behind this year adds some weight, so things may take longer." : "The ten-year period behind this year neither helps nor hinders much.",
    zh: [`${f.luck!.pillar.hanzi}大运`],
  });
  const conflict = f.reasons.find((r) => r.rule === "luck_conflict");
  if (conflict?.effect) why.push({
    source: "decade", mark: conflict.effect > 0 ? "yes" : "no",
    text: conflict.effect > 0 ? "The year also eases something that has been holding you back in this ten-year period." : "The year pulls against the direction of the wider ten-year period, so plans may need adjusting.",
    zh: [reasonText(conflict, "year")[0]],
  });

  // In the current year, only months that are not over are any use.
  const current = nowMs >= f.startEpochMs && nowMs < f.endEpochMs;
  const when = (g: { months: number[]; leaning: boolean }) => {
    const months = current ? g.months.filter((i) => nowMs < f.months[i]!.endEpochMs) : g.months;
    return months.length ? { months: monthsInWords(months), leaning: g.leaning } : null;
  };

  const worthKnowing: YearAnswer["worthKnowing"] = [];
  if (f.luckChange) worthKnowing.push({
    title: f.luckChange.from ? "A new ten-year period begins" : "Your first ten-year period begins",
    text: "Expect a gradual change of direction. Think about what to carry forward and what to leave behind.",
    zh: ["交运"],
  });
  for (const { star } of f.personal) worthKnowing.push({ title: PERSONAL_STAR_PLAIN[star], text: `${PERSONAL_STAR_COPY[star].meaning} ${PERSONAL_STAR_COPY[star].suggestion}`, zh: [PERSONAL_STAR_COPY[star].hanzi] });
  const places = [...new Set(annualSectors(f.year).map((s) => (s.palace === null ? "centre" : DIRECTION_NAME[PALACE_INFO[s.palace].direction]!.toLowerCase())))];
  worthKnowing.push({
    title: "Planning to renovate?",
    text: `By tradition, drilling and digging are avoided this year in the ${list(places)} of the home. You can use these areas as normal, and safety repairs should not wait.`,
    zh: [...new Set(annualSectors(f.year).map((s) => YEAR_SECTOR_COPY[s.id].hanzi))],
  });

  return {
    tone: f.outlook === "supportive" ? "green" : f.outlook === "challenging" ? "red" : "amber",
    headline: opening.slice(0, split), why, suggestions, easier: when(strong), slower: when(careful), worthKnowing,
  };
}

/** One month in plain words, for Advisor's timeline. */
export function monthAnswer(m: TransitReading): { label: string; tone: string; theme: string; themeZh: string; advice: string; also: { title: string; text: string; zh: string[] }[] } {
  const { god, favourable } = leadingTheme(m);
  return {
    ...MONTH_PLAIN[m.lean === "supportive" ? "leaning_supportive" : m.lean ? "leaning_challenging" : m.outlook],
    theme: TEN_GOD_THEME[god].theme, themeZh: TEN_GOD_INFO[god].hanzi, advice: adviceOf(god, favourable),
    also: m.personal.map(({ star }) => ({ title: PERSONAL_STAR_PLAIN[star], text: PERSONAL_STAR_COPY[star].suggestion, zh: [PERSONAL_STAR_COPY[star].hanzi] })),
  };
}
