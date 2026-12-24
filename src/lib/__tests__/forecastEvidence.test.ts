/** Counted rows must be exactly the outlook's own reasons, and no contact found by the engine may go missing. */
import { describe, expect, it } from "vitest";
import { annualForecast } from "@/engine/annualForecast";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { forecastEvidence } from "../forecastEvidence";

describe("forecastEvidence", () => {
  it.each(["2000-01-01", "1986-08-20", "1974-02-10", "1991-10-15"])("explains every year and month for %s", (date) => {
    const natal = computeNatal({ date, time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
    for (let y = 2000; y < 2060; y++) {
      const f = annualForecast(natal, y);
      for (const month of [null, ...f.months]) {
        const r = month ?? f, rows = forecastEvidence(f, natal, month);
        expect(new Set(rows.map((x) => x.id)).size).toBe(rows.length);
        expect(rows.filter((x) => x.weight === "reading").map((x) => [x.id, x.effect])).toEqual(r.reasons.map((x) => [x.rule, x.effect]));
        for (const x of rows) expect(`${x.english} ${x.finding}`).not.toMatch(/undefined|null|NaN/);
        const self = month ? "transit.month" : "transit.year";
        for (const it of r.interactions) for (const m of it.members) {
          if (m.key !== self) expect(rows.some((x) => x.pillars.includes(m.key) && x.pillars.includes(self)), `${y} ${it.type} ${m.key}`).toBe(true);
        }
      }
      const rows = forecastEvidence(f, natal, null);
      // Every reason an area lists can be found by filtering on that area.
      for (const a of f.areas) if (a.reasons.length) expect(rows.some((x) => x.areas.includes(a.area)), `${y} ${a.area}`).toBe(true);
    }
  });
});
