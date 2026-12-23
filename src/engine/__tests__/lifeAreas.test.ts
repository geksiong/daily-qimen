import { describe, expect, it } from "vitest";
import { AREA_ADVICE, areaStarText } from "@/content/lifeAreaCopy";
import { annualForecast, forecastExport } from "../annualForecast";
import { AREA_STARS, AREA_STATUSES, areaOf, familyOf, LIFE_AREAS } from "../lifeAreas";
import { computeNatal } from "../natal";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";

/** B01: 己卯 丙子 戊午 戊午; favourable wood, metal, water. */
const birth = { date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" as const };
const natalOf = (date: string) => computeNatal({ ...birth, date }, DEFAULT_SCHOOL_CONFIG);
const at = (year: number) => Object.fromEntries(annualForecast(natalOf(birth.date), year).areas.map((a) => [a.area, a]));

describe("life areas (DOMAIN §3.9)", () => {
  it("groups each element by its relation to the Day Master", () => {
    expect((["earth", "metal", "water", "wood", "fire"] as const).map((e) => familyOf("wu", e))).toEqual(["peer", "output", "wealth", "officer", "resource"]);
    expect([areaOf("peer", true), areaOf("peer", false)]).toEqual(["support", "money"]);
  });

  it("2026 丙午 for a 戊 Day Master born in a 卯 year", () => {
    const a = at(2026);
    expect(a.support).toMatchObject({ status: "care" }); // fire is Resource and unfavourable
    expect(a.support!.reasons.filter((r) => r.type === "ten_god")).toMatchObject([{ from: "stem", god: "pian_yin", effect: -1 }, { from: "branch", god: "zheng_yin", effect: -1 }]);
    expect(a.work!.reasons).toContainEqual(expect.objectContaining({ type: "contact", slot: "month", effect: -1 })); // 午 pushes out favourable 子 water
    expect(a.relationships).toMatchObject({ status: "active" }); // 午 repeats the day branch; 天喜 and 桃花 are on 卯
    expect(a.relationships!.reasons.flatMap((r) => (r.type === "star" ? [r.star] : []))).toEqual(["tian_xi", "tao_hua"]);
  });

  it("takes every effect from the outlook, places each Ten God once, and never lets a star decide", () => {
    const seen = new Set<string>();
    for (const date of ["2000-01-01", "1986-08-20", "1974-02-10", "1991-10-15"]) {
      const n = natalOf(date);
      for (let y = 2000; y < 2060; y++) {
        const f = annualForecast(n, y);
        const gods = f.areas.flatMap((a) => a.reasons).filter((r) => r.type === "ten_god");
        expect(gods.map((r) => [r.from, r.effect]).sort()).toEqual(f.reasons.filter((r) => r.rule === "stem" || r.rule === "branch").map((r) => [r.rule, r.effect]).sort());
        const clash = f.reasons.find((r) => r.rule === "clash");
        for (const a of f.areas) {
          seen.add(a.status);
          const effects = a.reasons.map((r) => r.effect as number);
          expect(["helped", "mixed"].includes(a.status)).toBe(effects.some((e) => e > 0));
          expect(["care", "mixed"].includes(a.status)).toBe(effects.some((e) => e < 0));
          for (const r of a.reasons) {
            if (r.type === "star") expect(r.effect).toBe(0);
            if (r.type === "contact" && r.effect) expect(r.effect).toBe(clash!.effect);
          }
        }
      }
    }
    expect([...seen].sort()).toEqual([...AREA_STATUSES].sort());
  });

  it("has text for every status and star, and is exported", () => {
    for (const a of LIFE_AREAS) {
      for (const s of AREA_STATUSES) expect(AREA_ADVICE[a][s]).toBeTruthy();
      for (const s of AREA_STARS[a]) expect(areaStarText(s).note).toBeTruthy();
    }
    expect(forecastExport(annualForecast(natalOf(birth.date), 2026)).life_areas[2]).toMatchObject({ area: "relationships", status: "active" });
  });
});
