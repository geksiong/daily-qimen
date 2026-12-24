/** Advisor's answer for a birth chart (UI_UX §3.7): what helps, what the chart says, and how the ten-year periods run. Judges nothing new. */
import { MONTH_PLAIN } from "@/content/annualForecastCopy";
import { POSITIVE_INTERACTIONS } from "@/content/interactionCopy";
import { DECADE_PLAIN, FAMILY_PLAIN, SHORT_AREA, STRENGTH_PLAIN } from "@/content/natalAnswerCopy";
import { luckEffect } from "@/engine/annualForecast";
import { groupElement, SLOTS, type Slot } from "@/engine/baziEngine";
import { ELEMENT_INFO, STEM_INFO, type Element, type TenGodGroup } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import type { LuckPillar } from "@/engine/tymeAdapter";
import type { ReasonMark } from "./dayAnswer";

const GROUPS: TenGodGroup[] = ["companion", "output", "wealth", "officer", "resource"];
const list = (xs: readonly string[]) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const names = (es: readonly Element[]) => list(es.map((e) => ELEMENT_INFO[e].english));

export interface NatalAnswer {
  headline: string;
  why: { mark: ReasonMark; text: string }[];
  does: string[];
  ease: string | null;
  /** Pairs of areas, grouped by how they get along. */
  relations: { mark: ReasonMark; title: string; pairs: string[] }[];
}

export function natalAnswer(natal: Natal): NatalAnswer {
  const { yongShen: y, dayMaster, interactions } = natal.analysis;
  const dm = STEM_INFO[dayMaster].element;
  const family = (e: Element) => FAMILY_PLAIN[GROUPS.find((g) => groupElement(dm, g) === e)!];
  const helpful = y.favourable.slice(0, 2);
  // Of the elements that do not help, the one the chart already has most of.
  const heaviest = y.unfavourable.length ? y.unfavourable.reduce((a, b) => (y.weights[b] > y.weights[a] ? b : a)) : null;

  // One line per pair of pillars, however many relationships the two share.
  const pairs = new Map<string, { slots: [Slot, Slot]; good: boolean; bad: boolean }>();
  for (const it of interactions) {
    const slots = SLOTS.filter((s) => it.members.some((m) => m.key === `natal.${s}`));
    for (let i = 0; i < slots.length; i++) for (let j = i + 1; j < slots.length; j++) {
      const key = `${slots[i]}-${slots[j]}`, pair = pairs.get(key) ?? { slots: [slots[i]!, slots[j]!], good: false, bad: false };
      pair[POSITIVE_INTERACTIONS.has(it.type) ? "good" : "bad"] = true;
      pairs.set(key, pair);
    }
  }
  const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
  return {
    headline: `Your chart does best with ${list(helpful.map((e) => family(e).best))}`,
    why: [
      { mark: "partly", text: `You are ${STEM_INFO[dayMaster].english}. ${STRENGTH_PLAIN[y.strength]}` },
      { mark: "yes", text: `${names(y.favourable)} ${y.favourable.length > 1 ? "help" : "helps"} you.` },
      ...(y.unfavourable.length ? [{ mark: "no" as const, text: `Take more care with ${names(y.unfavourable)}.` }] : []),
    ],
    does: helpful.map((e) => family(e).does),
    ease: heaviest && `Go easier on ${family(heaviest).ease}.`,
    relations: ([["yes", "Tend to support each other"], ["partly", "Close, with some friction"], ["no", "Can pull against each other"]] as const)
      .map(([mark, title]) => ({ mark, title, pairs: [...pairs.values()].filter((p) => (p.good && p.bad ? "partly" : p.good ? "yes" : "no") === mark).map(({ slots: [a, b] }) => `${cap(SHORT_AREA[a])} and ${SHORT_AREA[b]}`) }))
      .filter((r) => r.pairs.length > 0),
  };
}

export function decadeAnswer(natal: Natal, luck: LuckPillar): { label: string; tone: string; text: string } {
  const { effect } = luckEffect(natal, luck);
  return { ...MONTH_PLAIN[effect > 0 ? "supportive" : effect < 0 ? "challenging" : "mixed"], text: DECADE_PLAIN[effect] };
}
