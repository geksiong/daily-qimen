import { describe, expect, it } from "vitest";
import { dateAction, MEDICAL_NOTE, OFFICER_ACTION } from "@/content/dateActions";
import { annualSectors, YEAR_SECTORS } from "../annualSectors";
import { yearPillarOf } from "../annualForecast";
import { OFFICERS } from "../glossary";
import { clashes } from "../lookupTables";

const of = (year: number) => Object.fromEntries(annualSectors(year).map((s) => [s.id, s]));

describe("annual sectors (DOMAIN §6.5)", () => {
  it("Tai Sui is the year's branch and Sui Po is opposite it, in any year", () => {
    for (let y = 1920; y < 2110; y++) {
      const s = of(y);
      expect(annualSectors(y).map((x) => x.id)).toEqual([...YEAR_SECTORS]);
      expect(s.tai_sui!.branch).toBe(yearPillarOf(y).branch);
      expect(clashes(s.tai_sui!.branch!, s.sui_po!.branch!)).toBe(true);
    }
  });
  it("gives compass ranges, including across north", () => {
    expect(of(2026).tai_sui!.bearing).toEqual({ from: 172.5, to: 187.5 });
    expect(of(2026).san_sha!.bearing).toEqual({ from: 337.5, to: 22.5 });
    expect(of(2027).sui_po).toMatchObject({ branch: "chou", palace: 8, bearing: { from: 22.5, to: 37.5 } });
  });
  it("has no direction when the Five Yellow is in the centre", () => {
    const centre = Array.from({ length: 9 }, (_, i) => 2020 + i).filter((y) => of(y).five_yellow!.palace === null);
    expect(centre).toEqual([2022]);
    expect(of(2022).five_yellow!.bearing).toBeNull();
  });
});

describe("date actions", () => {
  it("covers every officer, and never ties medical care to one", () => {
    for (const o of OFFICERS) {
      expect(dateAction(o, "launch")).toBe(OFFICER_ACTION[o]);
      expect(dateAction(o, "medical")).toBeNull();
    }
    expect(MEDICAL_NOTE).toContain("do not wait");
  });
});
