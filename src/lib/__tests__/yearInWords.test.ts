import { describe, expect, it } from "vitest";
import { annualForecast } from "@/engine/annualForecast";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { monthsInWords, yearInWords } from "../yearInWords";

const birth = { date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" as const };
const natal = computeNatal(birth, DEFAULT_SCHOOL_CONFIG);
const text = (w: ReturnType<typeof yearInWords>) => [w.opening, w.about, w.timing].join(" ");

describe("monthsInWords", () => {
  it("joins runs and wraps to January", () => {
    expect(monthsInWords([0])).toBe("February");
    expect(monthsInWords([0, 3, 4, 5])).toBe("February and May to July");
    expect(monthsInWords([1, 3, 8, 9])).toBe("March, May and October to November");
    expect(monthsInWords([1, 4, 8, 9, 10, 11])).toBe("March, June and October to January");
  });
});

describe("yearInWords", () => {
  it("never uses technical terms or leaves gaps, for many charts and years", () => {
    for (const date of ["2000-01-01", "1986-08-20", "1974-02-10", "1991-10-15"]) {
      const n = computeNatal({ ...birth, date }, DEFAULT_SCHOOL_CONFIG);
      for (let y = 2000; y < 2060; y++) {
        const t = text(yearInWords(annualForecast(n, y), 0));
        expect(t).not.toMatch(/[\u4e00-\u9fff]|\b(stem|branch|pillar|clash|day master|ten god|tai sui|favourable|unfavourable|element|chart|wood|fire|earth|metal|water)\b/i);
        expect(t).not.toMatch(/undefined|null|\.\.| {2}/);
      }
    }
  });

  it("matches the outlook and its reasons", () => {
    for (let y = 2000; y < 2060; y++) {
      const f = annualForecast(natal, y), w = yearInWords(f, 0);
      const clash = f.reasons.find((r) => r.rule === "clash" && r.targets.some((t) => t !== "luck"));
      if (clash && clash.effect < 0) expect(w.about).toContain("Go carefully with");
      if (clash && clash.effect > 0) expect(w.about).toContain("can work in your favour");
      expect(/^A (good|demanding) year/.test(w.opening)).toBe(f.outlook !== "mixed");
    }
  });

  it("leaves out months that are over in the current year", () => {
    const f = annualForecast(natal, 2026);
    const w = yearInWords(f, f.months[10]!.startEpochMs + 1);
    expect(w.timing).not.toMatch(/February|March|April|May|June|July|August|September|October|November/);
  });
});
