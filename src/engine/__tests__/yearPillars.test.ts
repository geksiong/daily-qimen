import { describe, expect, it } from "vitest";
import { annualForecast, forecastExport } from "../annualForecast";
import { computeNatal } from "../natal";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";

/** B01: 己卯 丙子 戊午 戊午; favourable wood, metal, water. */
const birth = { date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" as const };
const natal = computeNatal(birth, DEFAULT_SCHOOL_CONFIG);
const at = (year: number) => Object.fromEntries(annualForecast(natal, year).pillars.map((p) => [p.slot, p]));

describe("year against pillars (DOMAIN §3.8)", () => {
  it("2026 午: clashes the month, repeats the day and hour, and leaves 破 out", () => {
    const p = at(2026);
    expect(p.year).toMatchObject({ contacts: [], debated: [] }); // 卯午 is only a destruction
    expect(p.month).toMatchObject({ branch: "zi", tenGod: "zheng_cai", contacts: [{ type: "clash", element: "water", favourable: true }], debated: [] });
    for (const s of ["day", "hour"]) {
      expect(p[s]).toMatchObject({ contacts: [{ type: "same", effect: 0 }], debated: [{ type: "punishment", kind: "self" }] });
    }
  });

  it("2027 未: half harmony, harm and pairing", () => {
    const p = at(2027);
    expect(p.year!.contacts).toEqual([{ type: "half_harmony", element: "wood", effect: 0 }]);
    expect(p.month).toMatchObject({ contacts: [], debated: [{ type: "harm" }] });
    expect(p.day!.contacts).toEqual([{ type: "six_combo", effect: 0 }]);
  });

  it("names the punishment kind", () => {
    expect(at(2020).year!.debated).toEqual([{ type: "punishment", kind: "uncivil" }]); // 子 year, 卯 branch
  });

  it("clash and group effects always match the outlook's reasons", () => {
    let clashes = 0, groups = 0;
    for (const date of ["2000-01-01", "1986-08-20", "1974-02-10", "1991-10-15"]) {
      const n = computeNatal({ ...birth, date }, DEFAULT_SCHOOL_CONFIG);
      for (let y = 2000; y < 2060; y++) {
        const f = annualForecast(n, y);
        const clash = f.reasons.find((r) => r.rule === "clash"), lead = f.reasons.find((r) => r.rule === "branch")!;
        expect(f.pillars.filter((p) => p.contacts.some((c) => c.type === "clash")).map((p) => p.slot)).toEqual(clash?.targets.filter((t) => t !== "luck") ?? []);
        for (const c of f.pillars.flatMap((p) => p.contacts)) {
          if (c.type === "clash") { clashes++; expect(c.effect).toBe(clash!.effect); }
          if ((c.type === "three_harmony" || c.type === "directional") && c.counted) { groups++; expect(c).toMatchObject({ element: lead.element, effect: lead.effect }); }
        }
      }
    }
    expect(clashes).toBeGreaterThan(0);
    expect(groups).toBeGreaterThan(0);
  });

  it("is exported, and leaves out an unknown hour", () => {
    expect(forecastExport(annualForecast(natal, 2027)).against_pillars[1]).toEqual({ pillar: "natal.month", ten_god: "zheng_cai", contacts: [], schools_differ: [{ type: "harm" }], annual_stars: { main: "si_fu", others: ["tao_hua", "yue_de"], added: [] } });
    expect(annualForecast(computeNatal({ ...birth, time: null }, DEFAULT_SCHOOL_CONFIG), 2027).pillars.map((p) => p.slot)).toEqual(["year", "month", "day"]);
  });
});
