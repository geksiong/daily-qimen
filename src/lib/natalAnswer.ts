/** Advisor's answer for a birth chart (UI_UX §3.7): what helps, what the chart says, and how the ten-year periods run. Judges nothing new. */
import { MONTH_PLAIN } from "@/content/annualForecastCopy";
import { INTERACTION_TEXT, POSITIVE_INTERACTIONS } from "@/content/interactionCopy";
import { DECADE_PLAIN, FAMILY_PLAIN, GROUP_HANZI, SHORT_AREA, STRENGTH_HANZI, STRENGTH_PLAIN } from "@/content/natalAnswerCopy";
import { RELATIVE_FAVOUR, RELATIVE_INFO } from "@/content/relativesCopy";
import { luckEffect } from "@/engine/annualForecast";
import { groupElement, SLOTS, type Slot } from "@/engine/baziEngine";
import { relativesOf } from "@/engine/relatives";
import { ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO, type Element, type TenGodGroup } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import type { LuckPillar } from "@/engine/tymeAdapter";
import type { ReasonMark } from "./dayAnswer";

const GROUPS: TenGodGroup[] = ["companion", "output", "wealth", "officer", "resource"];
const list = (xs: readonly string[]) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const names = (es: readonly Element[]) => list(es.map((e) => ELEMENT_INFO[e].english));

export interface NatalAnswer {
  headline: string;
  /** `zh`: the original terms behind the line. */
  why: { mark: ReasonMark; text: string; zh: string[] }[];
  does: string[];
  ease: string | null;
  /** Pairs of areas, grouped by how they get along. */
  relations: { mark: ReasonMark; title: string; pairs: { text: string; zh: string[] }[] }[];
}

export function natalAnswer(natal: Natal): NatalAnswer {
  const { yongShen: y, dayMaster, interactions } = natal.analysis;
  const dm = STEM_INFO[dayMaster].element;
  const groupOf = (e: Element) => GROUPS.find((g) => groupElement(dm, g) === e)!;
  const family = (e: Element) => FAMILY_PLAIN[groupOf(e)];
  const named = (es: readonly Element[]) => es.map((e) => `${ELEMENT_INFO[e].hanzi}为${GROUP_HANZI[groupOf(e)]}`);
  const helpful = y.favourable.slice(0, 2);
  // Of the elements that do not help, the one the chart already has most of.
  const heaviest = y.unfavourable.length ? y.unfavourable.reduce((a, b) => (y.weights[b] > y.weights[a] ? b : a)) : null;

  // One line per pair of pillars, however many relationships the two share.
  const pairs = new Map<string, { slots: [Slot, Slot]; good: boolean; bad: boolean; zh: Set<string> }>();
  for (const it of interactions) {
    const slots = SLOTS.filter((s) => it.members.some((m) => m.key === `natal.${s}`));
    for (let i = 0; i < slots.length; i++) for (let j = i + 1; j < slots.length; j++) {
      const key = `${slots[i]}-${slots[j]}`, pair = pairs.get(key) ?? { slots: [slots[i]!, slots[j]!], good: false, bad: false, zh: new Set<string>() };
      pair[POSITIVE_INTERACTIONS.has(it.type) ? "good" : "bad"] = true;
      pair.zh.add(it.type === "three_harmony" && it.partial ? "半合" : INTERACTION_TEXT[it.type].hanzi);
      pairs.set(key, pair);
    }
  }
  const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
  return {
    headline: `Your chart does best with ${list(helpful.map((e) => family(e).best))}`,
    why: [
      { mark: "partly", text: `You are ${STEM_INFO[dayMaster].english}. ${STRENGTH_PLAIN[y.strength]}`, zh: [`日主${STEM_INFO[dayMaster].hanzi}${ELEMENT_INFO[dm].hanzi}`, STRENGTH_HANZI[y.strength]] },
      { mark: "yes", text: `${names(y.favourable)} ${y.favourable.length > 1 ? "help" : "helps"} you.`, zh: ["喜", ...named(y.favourable)] },
      ...(y.unfavourable.length ? [{ mark: "no" as const, text: `Take more care with ${names(y.unfavourable)}.`, zh: ["忌", ...named(y.unfavourable)] }] : []),
    ],
    does: helpful.map((e) => family(e).does),
    ease: heaviest && `Go easier on ${family(heaviest).ease}.`,
    relations: ([["yes", "Tend to support each other"], ["partly", "Close, with some friction"], ["no", "Can pull against each other"]] as const)
      .map(([mark, title]) => ({ mark, title, pairs: [...pairs.values()].filter((p) => (p.good && p.bad ? "partly" : p.good ? "yes" : "no") === mark).map(({ slots: [a, b], zh }) => ({ text: `${cap(SHORT_AREA[a])} and ${SHORT_AREA[b]}`, zh: [...zh] })) }))
      .filter((r) => r.pairs.length > 0),
  };
}

/** Each relative in plain words: where the chart shows them, and whether that side of life tends to help (DOMAIN §3.11). */
export function familyAnswer(natal: Natal): { title: string; titleZh: string; text: string; zh: string[] }[] {
  return relativesOf(natal).map((r) => {
    const parts = (xs: readonly Slot[]) => `${list(xs)} ${xs.length > 1 ? "parts" : "part"}`;
    const many = r.relative === "siblings" || r.relative === "children";
    const shown = [
      ...(r.open.length ? [`Show${many ? "" : "s"} openly in the ${parts(r.open)} of your chart.`] : []),
      ...(r.hidden.length ? [r.open.length ? `Also in the background of the ${parts(r.hidden)}.` : `In the background of the ${parts(r.hidden)} of your chart.`] : []),
    ];
    return {
      title: RELATIVE_INFO[r.relative].english, titleZh: RELATIVE_INFO[r.relative].hanzi, zh: r.gods.map((g) => TEN_GOD_INFO[g].hanzi),
      text: shown.length ? [...shown, RELATIVE_FAVOUR[r.favour]].filter(Boolean).join(" ")
        : `No separate sign in your chart, so tradition looks at the ${r.palace} part instead.${natal.pillars[r.palace] ? "" : " Add your birth time to see it."}`,
    };
  });
}

export function decadeAnswer(natal: Natal, luck: LuckPillar): { label: string; tone: string; text: string } {
  const { effect } = luckEffect(natal, luck);
  return { ...MONTH_PLAIN[effect > 0 ? "supportive" : effect < 0 ? "challenging" : "mixed"], text: DECADE_PLAIN[effect] };
}
