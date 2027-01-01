/**
 * The six relations (六亲, DOMAIN §3.11): the Ten God and the pillar that stand for each relative. Pure. Shown only: nothing is scored by it.
 * Follows 《渊海子平》 六亲总篇, where a man's and a woman's chart differ for partner and children. VERIFY: V2.19
 */
import { groupElement, SLOTS, type Slot } from "./baziEngine";
import { STEM_INFO, TEN_GOD_INFO, type Element, type TenGod } from "./glossary";
import type { Natal } from "./natal";

export const RELATIVES = ["father", "mother", "siblings", "partner", "children"] as const;
export type Relative = (typeof RELATIVES)[number];

/** Gods for each relative; `standIn` is read only when none of `gods` is in the chart. */
export function relativeGods(r: Relative, basis: "M" | "F"): { gods: readonly TenGod[]; standIn?: TenGod } {
  switch (r) {
    case "father": return { gods: ["pian_cai"] };
    case "mother": return { gods: ["zheng_yin"], standIn: "pian_yin" };
    case "siblings": return { gods: ["bi_jian", "jie_cai"] };
    case "partner": return basis === "M" ? { gods: ["zheng_cai"], standIn: "pian_cai" } : { gods: ["zheng_guan"], standIn: "qi_sha" };
    case "children": return { gods: basis === "M" ? ["qi_sha", "zheng_guan"] : ["shi_shen", "shang_guan"] };
  }
}

/** The pillar that is the relative's place (宫), whatever stars the chart has. */
export const RELATIVE_PALACE: Record<Relative, Slot> = { father: "month", mother: "month", siblings: "month", partner: "day", children: "hour" };

export interface RelativeReading {
  relative: Relative;
  /** The gods found, or those looked for when none is there. */
  gods: readonly TenGod[];
  /** True when only the stand-in was found. */
  standIn: boolean;
  /** Pillars that show it on the stem. */
  open: Slot[];
  /** Pillars that hold it only as a hidden stem. */
  hidden: Slot[];
  palace: Slot;
  element: Element;
  favour: 1 | 0 | -1;
}

export function relativesOf(natal: Natal): RelativeReading[] {
  const { dayMaster, pillars, yongShen: y } = natal.analysis;
  const find = (gods: readonly TenGod[]) => {
    const open = SLOTS.filter((s) => s !== "day" && pillars[s]?.stemTenGod && gods.includes(pillars[s].stemTenGod));
    return { open, hidden: SLOTS.filter((s) => !open.includes(s) && pillars[s]?.hidden.some((h) => gods.includes(h.tenGod))) };
  };
  return RELATIVES.map((relative) => {
    const { gods, standIn } = relativeGods(relative, natal.luckDirectionBasis);
    const own = find(gods), other = standIn && !own.open.length && !own.hidden.length ? find([standIn]) : null;
    const use = other && other.open.length + other.hidden.length ? { gods: [standIn!], standIn: true, ...other } : { gods, standIn: false, ...own };
    const element = groupElement(STEM_INFO[dayMaster].element, TEN_GOD_INFO[use.gods[0]!].group);
    return { relative, ...use, palace: RELATIVE_PALACE[relative], element, favour: y.favourable.includes(element) ? 1 : y.unfavourable.includes(element) ? -1 : 0 };
  });
}
