/**
 * The year by area of life (DOMAIN §3.9). Pure. Regroups what the forecast already found: only effects taken from the outlook's
 * own reasons (§3.5) can help or hinder an area. Stars and neutral contacts can make an area active, never good or bad.
 * VERIFY: V2.15 (which Ten Gods, pillars and stars belong to an area).
 */
import type { Effect, OutlookReason } from "./annualForecast";
import type { AnnualStars, YearCycleStar, YearExtraStar } from "./annualStars";
import { controllerOf, producerOf } from "./baziEngine";
import { STEM_INFO, type Element, type Stem, type TenGod } from "./glossary";
import type { PersonalStar, PersonalStarHit } from "./personalStars";
import type { PillarContact, PillarReading } from "./yearPillars";

export const LIFE_AREAS = ["money", "work", "relationships", "support"] as const;
export type LifeArea = (typeof LIFE_AREAS)[number];

export const AREA_STATUSES = ["helped", "care", "mixed", "active", "quiet"] as const;
export type AreaStatus = (typeof AREA_STATUSES)[number];

/** Ten Gods in pairs: 比劫, 食伤, 财, 官杀, 印. */
export type GodFamily = "peer" | "output" | "wealth" | "officer" | "resource";
export type AreaStar = YearCycleStar | YearExtraStar | PersonalStar;

export type AreaReason =
  /** `god` is null when the branch acts as a full group's element, which has no single Ten God. Effect 0: the stem has little effect. */
  | { type: "ten_god"; from: "stem" | "branch"; god: TenGod | null; family: GodFamily; element: Element; effect: Effect }
  | { type: "contact"; slot: "month" | "day"; contact: PillarContact; effect: Effect }
  | { type: "star"; star: AreaStar; effect: 0 };

export interface AreaReading { area: LifeArea; status: AreaStatus; reasons: AreaReason[] }

export function familyOf(dayMaster: Stem, e: Element): GodFamily {
  const dm = STEM_INFO[dayMaster].element;
  return e === dm ? "peer" : producerOf(e) === dm ? "output" : controllerOf(e) === dm ? "wealth" : controllerOf(dm) === e ? "officer" : "resource";
}

/** Peers share the load when favourable and compete for money when not. */
export function areaOf(family: GodFamily, favourable: boolean): LifeArea {
  switch (family) {
    case "wealth": return "money";
    case "officer": case "output": return "work";
    case "resource": return "support";
    case "peer": return favourable ? "support" : "money";
  }
}

/** 岁破 is also 大耗, and 死符 shares its place with 小耗. */
export const AREA_STARS: Record<LifeArea, readonly AreaStar[]> = {
  money: ["sui_po", "si_fu", "jie_sha"],
  work: ["jiang_xing", "yi_ma", "guan_fu"],
  relationships: ["hong_luan", "tian_xi", "tao_hua", "gu_chen", "gua_su"],
  support: ["gui_ren", "tian_de", "yue_de", "long_de", "fu_de", "tai_yang", "tai_yin"],
};
const AREA_SLOT: Partial<Record<LifeArea, "month" | "day">> = { work: "month", relationships: "day" };

export function lifeAreas(
  dayMaster: Stem, gods: { stem: TenGod; branch: TenGod }, reasons: readonly OutlookReason[],
  pillars: readonly PillarReading[], stars: AnnualStars, personal: readonly PersonalStarHit[],
): AreaReading[] {
  const all = new Set<AreaStar>([stars.cycle, ...stars.extras, ...personal.map((p) => p.star)]);
  const tenGods = reasons.flatMap((r) => {
    if (r.rule !== "stem" && r.rule !== "branch") return [];
    const family = familyOf(dayMaster, r.element);
    const god = r.rule === "stem" ? gods.stem : r.group ? null : gods.branch;
    return [{ area: areaOf(family, r.favourable), reason: { type: "ten_god", from: r.rule, god, family, element: r.element, effect: r.effect } satisfies AreaReason }];
  });

  return LIFE_AREAS.map((area) => {
    const slot = AREA_SLOT[area];
    const found: AreaReason[] = [
      ...tenGods.filter((t) => t.area === area).map((t) => t.reason),
      // A counted full group is already the branch's Ten God reason.
      ...(slot ? pillars.filter((p) => p.slot === slot).flatMap((p) => p.contacts) : [])
        .filter((c) => !("counted" in c && c.counted))
        .map((contact): AreaReason => ({ type: "contact", slot: slot!, contact, effect: contact.effect })),
      ...AREA_STARS[area].filter((s) => all.has(s)).map((star): AreaReason => ({ type: "star", star, effect: 0 })),
    ];
    const helps = found.some((r) => r.effect > 0), hinders = found.some((r) => r.effect < 0);
    const stirs = found.some((r) => r.type !== "ten_god" && r.effect === 0);
    return { area, status: helps && hinders ? "mixed" : helps ? "helped" : hinders ? "care" : stirs ? "active" : "quiet", reasons: found };
  });
}
