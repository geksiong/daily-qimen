/** Forecast findings as sentences, shared by Advisor's basis and Practitioner's evidence. */
import { SLOT_LABEL } from "@/content/interactionCopy";
import type { OutlookReason } from "@/engine/annualForecast";
import type { Slot } from "@/engine/baziEngine";
import { ELEMENT_INFO } from "@/engine/glossary";

const REF_NAME: Record<string, string> = { "transit.luck": "the luck pillar", "transit.year": "the year", "transit.month": "this month" };
const slotOf = (key: string): Slot | null => (key.startsWith("natal.") ? (key.slice(6) as Slot) : null);
export const refName = (key: string) => {
  const s = slotOf(key);
  return s ? `your ${SLOT_LABEL[s][1].toLowerCase()} pillar` : REF_NAME[key]!;
};

/** One step of the judgement: the principle's Chinese name, then what it means here. */
export function reasonText(r: OutlookReason, unit: "year" | "month"): [string, string] {
  const fav = (x: boolean) => (x ? "favourable" : "unfavourable");
  switch (r.rule) {
    case "stem": {
      const base = `The ${unit}'s stem brings ${ELEMENT_INFO[r.element].english}, ${fav(r.favourable)} for you`;
      if (r.limit === "bound") return ["合绊", `${base}, but it is tied up by the stem of ${r.boundTo.map(refName).join(" and ")}, so it has little effect.`];
      if (r.limit === "unrooted") return ["虚浮", `${base}, but it has no root in any branch, so it has little effect.`];
      return ["天干", `${base}. It leads the ${unit}.`];
    }
    case "branch":
      return r.group
        ? [r.group === "directional" ? "三会" : "三合", `The branch completes a full group of ${ELEMENT_INFO[r.element].english}, ${fav(r.favourable)} for you.`]
        : ["地支", `The branch brings ${ELEMENT_INFO[r.element].english}, ${fav(r.favourable)} for you.`];
    case "clash": {
      const target = r.targets.map((t) => (t === "luck" ? "the luck pillar" : `your ${t} branch`)).join(" and ");
      const el = `${fav(r.favourable)} ${ELEMENT_INFO[r.element].english}`;
      if (r.result === "storage") return ["冲", `Clashes with ${target}, but both are Earth storage branches, so the effect is light.`];
      if (r.result === "removes") return ["冲去", `Clashes with ${target} strongly enough to push out ${el}, which ${r.favourable ? "hurts" : "helps"}.`];
      return ["冲激", `Clashes with ${target}, but the ${ELEMENT_INFO[r.element].english} there is too strong to remove. ${r.favourable ? "It is favourable, so no harm is done." : "It is unfavourable, and stirring it up makes things harder."}`];
    }
    case "offends_year": {
      const why = {
        not_weak: "Your Day Master is not weak, so this does little harm.",
        favourable: "The year stem is favourable for you, so this does no harm.",
        rescued: "Another stem in your chart or luck pillar eases the conflict.",
        yin: "This is lighter for a Yin Day Master.",
      };
      return ["日犯岁君", `Your Day Master controls the year stem. ${r.excuse ? why[r.excuse] : "With a weak Day Master and nothing to ease it, take extra care."}`];
    }
    case "pressed_by_year": return ["岁伤日干", "The year stem controls your Day Master. Traditionally a lighter kind of pressure."];
    case "opposes_day": return ["天克地冲", `Stem and branch both oppose your day pillar. ${r.effect ? "Your Day Master is weak, so this is harder to absorb." : "Your Day Master is not weak and can absorb it."}`];
    case "year_equals_luck": return ["岁运并临", r.harsh ? "The year repeats your luck pillar and brings a forceful Ten God, which adds strain." : "The year repeats your luck pillar, but not with the Ten Gods traditionally feared."];
    case "luck_conflict": {
      const by = ELEMENT_INFO[r.by].english, hit = ELEMENT_INFO[r.controls].english;
      const base = r.controller === "year" ? `The year's ${by} stem controls the ${hit} stem of your luck pillar` : `The ${by} stem of your luck pillar controls the year's ${hit} stem`;
      if (r.eased === "weak") return ["岁运相战", `${base}, but one of them has little strength here, so not much comes of it.`];
      if (r.eased === "seated") return ["岁运相战", `${base}. ${hit} is favourable for you, and it stands firm on its own branch, so little is lost.`];
      if (r.eased === "mediated") return ["岁运相战", `${base}. ${hit} is favourable for you, and another stem in your chart eases the conflict.`];
      if (r.favoured === "controlled") return ["岁运相战", `${base}. ${hit} is favourable for you and nothing eases the conflict, which hurts.`];
      if (r.favoured === "controller") return ["岁运相战", r.effect > 0 ? `${base}. This holds back unfavourable ${hit}, which helps.` : `${base}. ${hit} is unfavourable for you, but a decade does not easily subdue a year.`];
      return ["岁运相战", `${base}. Both weigh about the same for you, so it changes little.`];
    }
    case "luck":
      return ["大运", r.effect > 0 ? "Your luck pillar is favourable and lifts the year."
        : r.effect < 0 ? "Your luck pillar is unfavourable and weighs on the year."
        : `Your luck pillar is divided: branch ${fav(r.branchFavourable)}, stem ${fav(r.stemFavourable)}. It neither lifts nor weighs on the year.`];
  }
}
