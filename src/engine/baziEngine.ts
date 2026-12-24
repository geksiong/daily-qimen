/**
 * BaZi analysis (DOMAIN §2.5, §3): Ten Gods, element weights, Day Master strength,
 * Yong Shen (four methods), interactions and optional transformations. Pure.
 */
import {
  ELEMENTS, ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO,
  type Branch, type Element, type Stem, type TenGod, type TenGodGroup,
} from "./glossary";
import type { SchoolConfig } from "./schoolConfig";
import { hiddenStemsOf, type HiddenType, type Pillar } from "./tymeAdapter";

export type Slot = "year" | "month" | "day" | "hour";
export const SLOTS: readonly Slot[] = ["year", "month", "day", "hour"];
export type NatalPillars = { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null };

// ── Element relations ───────────────────────────────────────────────────────

export const producerOf = (e: Element): Element => ELEMENTS.find((x) => ELEMENT_INFO[x].produces === e)!;
export const controllerOf = (e: Element): Element => ELEMENTS.find((x) => ELEMENT_INFO[x].controls === e)!;

/** Element of each Ten God group relative to a Day Master element. */
export function groupElement(dm: Element, group: TenGodGroup): Element {
  switch (group) {
    case "companion": return dm;
    case "output": return ELEMENT_INFO[dm].produces;
    case "wealth": return ELEMENT_INFO[dm].controls;
    case "officer": return controllerOf(dm);
    case "resource": return producerOf(dm);
  }
}

/** Ten God of `other` relative to Day Master `dm` (GLOSSARY §10). */
export function tenGodOf(dm: Stem, other: Stem): TenGod {
  const a = STEM_INFO[dm];
  const b = STEM_INFO[other];
  const same = a.polarity === b.polarity;
  const pick = (s: TenGod, d: TenGod) => (same ? s : d);
  if (a.element === b.element) return pick("bi_jian", "jie_cai");
  if (ELEMENT_INFO[a.element].produces === b.element) return pick("shi_shen", "shang_guan");
  if (ELEMENT_INFO[a.element].controls === b.element) return pick("pian_cai", "zheng_cai");
  if (ELEMENT_INFO[b.element].controls === a.element) return pick("qi_sha", "zheng_guan");
  return pick("pian_yin", "zheng_yin");
}

/** How a transit stem relates to the Day Master, for the Tier 2 "transit weather" card. */
export type TransitRelation = "supports" | "nourishes" | "drains" | "pressures" | "rewards";
export function transitRelation(dm: Stem, transit: Stem): { relation: TransitRelation; tenGod: TenGod } {
  const tenGod = tenGodOf(dm, transit);
  const relation: Record<TenGodGroup, TransitRelation> = {
    companion: "supports", resource: "nourishes", output: "drains", officer: "pressures", wealth: "rewards",
  };
  return { relation: relation[TEN_GOD_INFO[tenGod].group], tenGod };
}

// ── Interaction tables (DOMAIN §3.4) ────────────────────────────────────────

export const STEM_COMBOS: readonly [Stem, Stem, Element][] = [
  ["jia", "ji", "earth"], ["yi", "geng", "metal"], ["bing", "xin", "water"], ["ding", "ren", "wood"], ["wu", "gui", "fire"],
];
export const STEM_CLASHES: readonly [Stem, Stem][] = [["jia", "geng"], ["yi", "xin"], ["bing", "ren"], ["ding", "gui"]];
export const SIX_COMBOS: readonly [Branch, Branch, Element][] = [
  ["zi", "chou", "earth"], ["yin", "hai", "wood"], ["mao", "xu", "fire"], ["chen", "you", "metal"], ["si", "shen", "water"], ["wu_branch", "wei", "fire"],
];
export const THREE_HARMONY: readonly [Branch, Branch, Branch, Element][] = [
  ["shen", "zi", "chen", "water"], ["hai", "mao", "wei", "wood"], ["yin", "wu_branch", "xu", "fire"], ["si", "you", "chou", "metal"],
];
export const DIRECTIONAL: readonly [Branch, Branch, Branch, Element][] = [
  ["yin", "mao", "chen", "wood"], ["si", "wu_branch", "wei", "fire"], ["shen", "you", "xu", "metal"], ["hai", "zi", "chou", "water"],
];
export const SIX_CLASHES: readonly [Branch, Branch][] = [["zi", "wu_branch"], ["chou", "wei"], ["yin", "shen"], ["mao", "you"], ["chen", "xu"], ["si", "hai"]];
export const SIX_HARMS: readonly [Branch, Branch][] = [["zi", "wei"], ["chou", "wu_branch"], ["yin", "si"], ["mao", "chen"], ["shen", "hai"], ["you", "xu"]];
export const PUNISH_GROUPS: readonly { members: Branch[]; kind: PunishmentKind }[] = [
  { members: ["yin", "si", "shen"], kind: "ungrateful" },
  { members: ["chou", "xu", "wei"], kind: "bullying" },
  { members: ["zi", "mao"], kind: "uncivil" },
];
export const SELF_PUNISH: readonly Branch[] = ["chen", "wu_branch", "you", "hai"];

export type PunishmentKind = "ungrateful" | "bullying" | "uncivil" | "self";
export type InteractionType =
  | "stem_combo" | "stem_clash" | "six_combo" | "three_harmony" | "directional" | "six_clash" | "six_harm" | "punishment";

/** A pillar taking part in interaction finding, e.g. key "natal.month" or "transit.day". */
export interface PillarRef { key: string; pillar: Pillar }
export interface InteractionMember { key: string; part: "stem" | "branch" }
export interface Interaction {
  type: InteractionType;
  members: InteractionMember[];
  element?: Element;
  /** Three-harmony with only 2 of 3 branches, or a 3-branch punishment with only 2. */
  partial?: boolean;
  punishment?: PunishmentKind;
}

const pairMatch = <P extends readonly [unknown, unknown, ...unknown[]]>(pairs: readonly P[], a: P[0], b: P[0]): P | undefined =>
  pairs.find((p) => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));

export const branchesClash = (a: Branch, b: Branch) => !!pairMatch(SIX_CLASHES, a, b);
export const branchesHarm = (a: Branch, b: Branch) => !!pairMatch(SIX_HARMS, a, b);
export function branchesPunish(a: Branch, b: Branch): boolean {
  if (a === b) return SELF_PUNISH.includes(a);
  return PUNISH_GROUPS.some((g) => g.members.includes(a) && g.members.includes(b));
}

/** All interactions among the given pillars (never within one pillar). Callers filter by key. */
export function findInteractions(refs: readonly PillarRef[]): Interaction[] {
  const out: Interaction[] = [];
  const S = (key: string): InteractionMember => ({ key, part: "stem" });
  const B = (key: string): InteractionMember => ({ key, part: "branch" });

  for (let i = 0; i < refs.length; i++) {
    for (let j = i + 1; j < refs.length; j++) {
      const a = refs[i]!, b = refs[j]!;
      const sc = pairMatch(STEM_COMBOS, a.pillar.stem, b.pillar.stem);
      if (sc) out.push({ type: "stem_combo", members: [S(a.key), S(b.key)], element: sc[2] });
      if (pairMatch(STEM_CLASHES, a.pillar.stem, b.pillar.stem)) out.push({ type: "stem_clash", members: [S(a.key), S(b.key)] });

      const ab = a.pillar.branch, bb = b.pillar.branch;
      const six = pairMatch(SIX_COMBOS, ab, bb);
      if (six) out.push({ type: "six_combo", members: [B(a.key), B(b.key)], element: six[2] });
      if (branchesClash(ab, bb)) out.push({ type: "six_clash", members: [B(a.key), B(b.key)] });
      if (branchesHarm(ab, bb)) out.push({ type: "six_harm", members: [B(a.key), B(b.key)] });
      if (ab === bb && SELF_PUNISH.includes(ab)) out.push({ type: "punishment", punishment: "self", members: [B(a.key), B(b.key)] });
    }
  }

  const holders = (b: Branch) => refs.filter((r) => r.pillar.branch === b).map((r) => B(r.key));
  for (const [x, y, z, el] of DIRECTIONAL) {
    if ([x, y, z].every((b) => holders(b).length)) out.push({ type: "directional", element: el, members: [x, y, z].flatMap(holders) });
  }
  for (const [x, y, z, el] of THREE_HARMONY) {
    const present = [x, y, z].filter((b) => holders(b).length);
    if (present.length >= 2) out.push({ type: "three_harmony", element: el, partial: present.length === 2, members: present.flatMap(holders) });
  }
  for (const g of PUNISH_GROUPS) {
    const present = g.members.filter((b) => holders(b).length);
    if (present.length >= 2) {
      out.push({ type: "punishment", punishment: g.kind, partial: present.length < g.members.length, members: present.flatMap(holders) });
    }
  }
  return out;
}

// ── Transformations (DOMAIN §3.4 `evaluate`) ────────────────────────────────

export interface Transformation {
  type: "stem_combo" | "directional" | "three_harmony" | "six_combo";
  slots: Slot[];
  element: Element;
}

const monthSupports = (month: Branch, el: Element, branchEl: (b: Branch) => Element) => {
  const m = branchEl(month);
  return m === el || ELEMENT_INFO[m].produces === el;
};

/** VERIFY: V3.6. Natal only; the Day Master never transforms; each branch joins at most one transformation. */
export function evaluateTransformations(p: NatalPillars): Transformation[] {
  const out: Transformation[] = [];
  const branchEl = (b: Branch) => STEM_INFO[hiddenStemsOf(b)[0]!.stem].element;
  const present = SLOTS.filter((s) => p[s] !== null) as Slot[];
  const pil = (s: Slot) => p[s]!;

  // Stems: only year–month can transform (other adjacent pairs include the Day Master).
  const ym = pairMatch(STEM_COMBOS, p.year.stem, p.month.stem);
  if (ym && monthSupports(p.month.branch, ym[2], branchEl) && !pairMatch(STEM_CLASHES, p.month.stem, p.day.stem)) {
    out.push({ type: "stem_combo", slots: ["year", "month"], element: ym[2] });
  }

  // Branches by precedence.
  const used = new Set<Slot>();
  const slotsOf = (b: Branch) => present.filter((s) => pil(s).branch === b && !used.has(s));
  for (const [kind, table] of [["directional", DIRECTIONAL], ["three_harmony", THREE_HARMONY]] as const) {
    for (const [x, y, z, el] of table) {
      const picks = [x, y, z].map((b) => slotsOf(b)[0]);
      if (picks.every((s): s is Slot => s !== undefined)) {
        picks.forEach((s) => used.add(s));
        out.push({ type: kind, slots: picks, element: el });
      }
    }
  }
  const order: Slot[] = ["year", "month", "day", "hour"];
  for (let i = 0; i + 1 < order.length; i++) {
    const a = order[i]!, b = order[i + 1]!;
    if (!p[a] || !p[b] || used.has(a) || used.has(b)) continue;
    const six = pairMatch(SIX_COMBOS, pil(a).branch, pil(b).branch);
    if (!six || !monthSupports(p.month.branch, six[2], branchEl)) continue;
    const clashed = (s: Slot) => present.some((o) => o !== s && branchesClash(pil(o).branch, pil(s).branch));
    if (clashed(a) || clashed(b)) continue;
    used.add(a).add(b);
    out.push({ type: "six_combo", slots: [a, b], element: six[2] });
  }
  return out;
}

// ── Weights, strength, Yong Shen (DOMAIN §3.2–3.3) ──────────────────────────

const HIDDEN_WEIGHT: Record<HiddenType, number> = { main: 1, middle: 0.5, residual: 0.3 };
/** VERIFY: V2.2 (weights and thresholds are tunable constants). */
export const STRENGTH = { strongAbove: 0.5, weakBelow: 0.35, specialBelow: 0.15, specialAbove: 0.8, monthMultiplier: 2 } as const;

export type ElementWeights = Record<Element, number>;

const noWeights = (): ElementWeights => ({ wood: 0, fire: 0, earth: 0, metal: 0, water: 0 });

/** What each stem and branch adds to the element weights. The Day Master itself is not weighed. */
export function weightParts(p: NatalPillars, transformations: readonly Transformation[] = []): { slot: Slot; part: "stem" | "branch"; weights: ElementWeights }[] {
  const stemOverride = new Map<Slot, Element>();
  const branchOverride = new Map<Slot, Element>();
  for (const t of transformations) {
    for (const s of t.slots) (t.type === "stem_combo" ? stemOverride : branchOverride).set(s, t.element);
  }
  const out: ReturnType<typeof weightParts> = [];
  for (const slot of ["year", "month", "hour"] as const) {
    const pl = p[slot];
    if (pl) out.push({ slot, part: "stem", weights: { ...noWeights(), [stemOverride.get(slot) ?? STEM_INFO[pl.stem].element]: 1 } });
  }
  for (const slot of SLOTS) {
    const pl = p[slot];
    if (!pl) continue;
    const mult = slot === "month" ? STRENGTH.monthMultiplier : 1, over = branchOverride.get(slot), weights = noWeights();
    for (const h of hiddenStemsOf(pl.branch)) weights[over ?? STEM_INFO[h.stem].element] += mult * HIDDEN_WEIGHT[h.type];
    out.push({ slot, part: "branch", weights });
  }
  return out;
}

export function elementWeights(p: NatalPillars, transformations: readonly Transformation[] = []): ElementWeights {
  const w = noWeights();
  for (const part of weightParts(p, transformations)) for (const e of ELEMENTS) w[e] += part.weights[e];
  return w;
}

export type Strength = "strong" | "weak" | "balanced";

export interface YongShen {
  method: SchoolConfig["bazi_yong_shen_method"];
  strength: Strength;
  /** Support ratio r (DOMAIN §3.3.1). */
  ratio: number;
  weights: ElementWeights;
  primary: Element;
  /** Favourable elements, primary first. */
  favourable: Element[];
  unfavourable: Element[];
  specialStructurePossible: boolean;
  /** ge_ju only. */
  structure?: TenGod;
  transformations: Transformation[];
}

const uniq = <T,>(xs: T[]) => [...new Set(xs)];

function strengthMethod(dm: Element, w: ElementWeights, strength: Strength): { primary: Element; favourable: Element[] } {
  const g = (k: TenGodGroup) => groupElement(dm, k);
  if (strength === "strong") {
    const primary = w[g("companion")] >= w[g("resource")] ? g("officer") : g("wealth");
    return { primary, favourable: uniq([primary, g("output"), g("wealth"), g("officer")]) };
  }
  if (strength === "weak") {
    const wealthHeaviest = w[g("wealth")] >= Math.max(w[g("output")], w[g("officer")]);
    const primary = wealthHeaviest ? g("companion") : g("resource");
    return { primary, favourable: uniq([primary, g("resource"), g("companion")]) };
  }
  const lowest = ELEMENTS.reduce((lo, e) => (w[e] < w[lo] ? e : lo), ELEMENTS[0]);
  return { primary: lowest, favourable: [lowest, producerOf(lowest)] };
}

const GE_JU_GROUPS: Record<TenGod, TenGodGroup[]> = {
  zheng_guan: ["wealth", "resource"],
  qi_sha: ["output", "resource"],
  zheng_cai: ["officer", "output"],
  pian_cai: ["officer", "output"],
  shi_shen: ["wealth", "companion"],
  shang_guan: ["wealth", "resource"],
  zheng_yin: ["officer", "companion"],
  pian_yin: ["officer", "companion"],
  bi_jian: ["officer", "wealth", "output"],
  jie_cai: ["officer", "wealth", "output"],
};

/** Structure (格) from the month branch: main hidden stem, unless only a lesser one is exposed. VERIFY: V3.5 */
export function structureOf(p: NatalPillars): TenGod {
  const dm = p.day.stem;
  const hidden = hiddenStemsOf(p.month.branch);
  const exposed = new Set([p.year.stem, p.month.stem, p.hour?.stem].filter(Boolean));
  const main = hidden[0]!;
  const chosen = exposed.has(main.stem) ? main : hidden.slice(1).find((h) => exposed.has(h.stem)) ?? main;
  return tenGodOf(dm, chosen.stem);
}

export function yongShen(p: NatalPillars, config: Pick<SchoolConfig, "bazi_yong_shen_method" | "bazi_manual_favourable" | "bazi_transformations">): YongShen {
  const transformations = config.bazi_transformations === "evaluate" ? evaluateTransformations(p) : [];
  const weights = elementWeights(p, transformations);
  const dm = STEM_INFO[p.day.stem].element;
  const total = ELEMENTS.reduce((n, e) => n + weights[e], 0);
  const ratio = total === 0 ? 0 : (weights[dm] + weights[producerOf(dm)]) / total;
  const strength: Strength = ratio > STRENGTH.strongAbove ? "strong" : ratio < STRENGTH.weakBelow ? "weak" : "balanced";
  const base = strengthMethod(dm, weights, strength);

  let primary = base.primary;
  let favourable = base.favourable;
  let structure: TenGod | undefined;

  switch (config.bazi_yong_shen_method) {
    case "tiao_hou": { // VERIFY: V3.4 (simplified)
      const b = p.month.branch;
      if (b === "hai" || b === "zi" || b === "chou") { primary = "fire"; favourable = uniq(["fire", ...base.favourable.filter((e) => e !== "water")]); }
      else if (b === "si" || b === "wu_branch" || b === "wei") { primary = "water"; favourable = uniq(["water", ...base.favourable.filter((e) => e !== "fire")]); }
      break;
    }
    case "ge_ju": {
      structure = structureOf(p);
      const groups = GE_JU_GROUPS[structure];
      const els = uniq(groups.map((g) => groupElement(dm, g)));
      primary = els[0]!;
      if (strength === "weak") primary = groups.includes("resource") ? groupElement(dm, "resource") : groupElement(dm, "companion");
      favourable = uniq([primary, ...els]);
      break;
    }
    case "manual":
      if (config.bazi_manual_favourable.length > 0) {
        favourable = uniq([...config.bazi_manual_favourable]);
        primary = favourable[0]!;
      }
      break;
  }

  return {
    method: config.bazi_yong_shen_method,
    strength, ratio, weights, primary, favourable,
    unfavourable: ELEMENTS.filter((e) => !favourable.includes(e)),
    specialStructurePossible: ratio < STRENGTH.specialBelow || ratio > STRENGTH.specialAbove,
    structure,
    transformations,
  };
}

// ── Full natal analysis ─────────────────────────────────────────────────────

export interface PillarAnalysis {
  pillar: Pillar;
  /** null for the Day Master itself. */
  stemTenGod: TenGod | null;
  hidden: { stem: Stem; type: HiddenType; tenGod: TenGod }[];
}

export interface NatalAnalysis {
  dayMaster: Stem;
  pillars: Record<Slot, PillarAnalysis | null>;
  yongShen: YongShen;
  interactions: Interaction[];
}

export function analyseNatal(p: NatalPillars, config: Pick<SchoolConfig, "bazi_yong_shen_method" | "bazi_manual_favourable" | "bazi_transformations">): NatalAnalysis {
  const dm = p.day.stem;
  const pillars = {} as Record<Slot, PillarAnalysis | null>;
  for (const s of SLOTS) {
    const pl = p[s];
    pillars[s] = pl
      ? {
          pillar: pl,
          stemTenGod: s === "day" ? null : tenGodOf(dm, pl.stem),
          hidden: hiddenStemsOf(pl.branch).map((h) => ({ ...h, tenGod: tenGodOf(dm, h.stem) })),
        }
      : null;
  }
  const refs: PillarRef[] = SLOTS.filter((s) => p[s]).map((s) => ({ key: `natal.${s}`, pillar: p[s]! }));
  return { dayMaster: dm, pillars, yongShen: yongShen(p, config), interactions: findInteractions(refs) };
}
