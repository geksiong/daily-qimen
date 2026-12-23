/**
 * Personal stars (DOMAIN §3.7): stars placed by the natal chart that a year or month branch lands on. Pure.
 * Unlike the annual stars (§3.6), these depend on the day pillar as well as the birth year. VERIFY: V2.11
 */
import type { Branch } from "./glossary";
import { horseOf, kongWangOfXun, peachOf, xunOf } from "./lookupTables";
import type { Natal } from "./natal";

export const PERSONAL_STARS = ["gui_ren", "yi_ma", "tao_hua", "kong_wang"] as const;
export type PersonalStar = (typeof PERSONAL_STARS)[number];

export interface PersonalStarHit {
  star: PersonalStar;
  /** Natal pillars that place the star on this branch. */
  from: ("year" | "day")[];
}

/** The branches each natal pillar gives a star. 贵人 comes from the Day Master and 空亡 from the day pillar's xun; 驿马 and 桃花 from both the year and day branches. */
export function personalStarBranches(natal: Pick<Natal, "pillars" | "guiRen">): Record<PersonalStar, Partial<Record<"year" | "day", readonly Branch[]>>> {
  const { year, day } = natal.pillars;
  return {
    gui_ren: { day: natal.guiRen },
    yi_ma: { year: [horseOf(year.branch)], day: [horseOf(day.branch)] },
    tao_hua: { year: [peachOf(year.branch)], day: [peachOf(day.branch)] },
    kong_wang: { day: kongWangOfXun(xunOf(day.index)) },
  };
}

/** Personal stars that a transit branch lands on, in `PERSONAL_STARS` order. */
export function personalStarsAt(natal: Pick<Natal, "pillars" | "guiRen">, branch: Branch): PersonalStarHit[] {
  const at = personalStarBranches(natal);
  return PERSONAL_STARS
    .map((star) => ({ star, from: (["year", "day"] as const).filter((p) => at[star][p]?.includes(branch)) }))
    .filter((h) => h.from.length > 0);
}
