/**
 * The year branch against each natal branch (DOMAIN §3.8). Pure. Clash and group effects are taken from the outlook's own
 * reasons (§3.5), so this never disagrees with it or judges anything new.
 */
import type { Effect, OutlookReason } from "./annualForecast";
import { annualStars, type AnnualStars, type StarYear } from "./annualStars";
import { branchesHarm, branchesPunish, PUNISH_GROUPS, SLOTS, tenGodOf, type Interaction, type PunishmentKind, type Slot } from "./baziEngine";
import type { Branch, Element, TenGod } from "./glossary";
import type { Natal } from "./natal";
import { hiddenStemsOf } from "./tymeAdapter";

type ClashReason = Extract<OutlookReason, { rule: "clash" }>;

export type PillarContact =
  | { type: "clash"; element: Element; favourable: boolean; result: ClashReason["result"]; effect: Effect; easedBy: ClashReason["easedBy"] }
  /** 六合. Transits never transform (§3.4), so it binds (合而不化，反为羁绊) and has no effect of its own. */
  | { type: "six_combo"; effect: 0 }
  /** A full group. `counted` is false when the outlook does not use it, e.g. the chart already had the year's branch. */
  | { type: "three_harmony" | "directional"; element: Element; counted: boolean; favourable: boolean; effect: Effect }
  | { type: "half_harmony"; element: Element; effect: 0 }
  /** The year repeats this branch. */
  | { type: "same"; effect: 0 };

/** 刑 and 害: 《三命通会》 describes them, 《滴天髓阐微》 rejects them. Shown apart and never scored. */
export type DebatedContact = { type: "punishment"; kind: PunishmentKind } | { type: "harm" };

export interface PillarReading {
  slot: Slot;
  branch: Branch;
  /** Ten God of the branch's main hidden stem. */
  tenGod: TenGod;
  contacts: PillarContact[];
  debated: DebatedContact[];
  /** Stars the year places on this pillar's animal (§3.6). Shown only; they have no effect. */
  stars: AnnualStars;
}

export function yearAgainstPillars(
  natal: Natal, yearPillar: StarYear, interactions: readonly Interaction[], reasons: readonly OutlookReason[],
): PillarReading[] {
  const year = yearPillar.branch;
  const clash = reasons.find((r) => r.rule === "clash");
  const lead = reasons.find((r) => r.rule === "branch");

  return SLOTS.flatMap((slot) => {
    const pillar = natal.pillars[slot];
    if (!pillar) return [];
    const { branch } = pillar;
    const contacts: PillarContact[] = [];
    const debated: DebatedContact[] = [];

    if (clash?.targets.includes(slot)) {
      contacts.push({ type: "clash", element: clash.element, favourable: clash.favourable, result: clash.result, effect: clash.effect, easedBy: clash.easedBy });
    }
    if (branch === year) contacts.push({ type: "same", effect: 0 });
    else {
      // A pillar repeating the year's branch is listed in the group too, but its contact is the repeat above.
      for (const i of interactions) {
        if (!i.members.some((m) => m.key === `natal.${slot}` && m.part === "branch")) continue;
        if (i.type === "six_combo") contacts.push({ type: "six_combo", effect: 0 });
        else if (i.type === "three_harmony" && i.partial) contacts.push({ type: "half_harmony", element: i.element!, effect: 0 });
        else if (i.type === "three_harmony" || i.type === "directional") {
          const counted = lead?.group === i.type;
          contacts.push({
            type: i.type, element: i.element!, counted,
            favourable: natal.analysis.yongShen.favourable.includes(i.element!), effect: counted ? lead!.effect : 0,
          });
        }
      }
    }

    if (branchesPunish(branch, year)) {
      const group = PUNISH_GROUPS.find((g) => g.members.includes(branch) && g.members.includes(year));
      debated.push({ type: "punishment", kind: branch === year ? "self" : group!.kind });
    }
    if (branchesHarm(branch, year)) debated.push({ type: "harm" });

    return [{ slot, branch, tenGod: tenGodOf(natal.pillars.day.stem, hiddenStemsOf(branch)[0]!.stem), contacts, debated, stars: annualStars(branch, yearPillar) }];
  });
}
