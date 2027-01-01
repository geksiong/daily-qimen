import { describe, expect, it } from "vitest";
import { annualForecast } from "@/engine/annualForecast";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { monthAnswer, monthsInWords, yearAnswer, type YearAnswer } from "../yearAnswer";

const birth = { date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" as const };
const natal = computeNatal(birth, DEFAULT_SCHOOL_CONFIG);
const text = (a: YearAnswer) => [a.headline, ...a.why.map((w) => w.text), ...a.suggestions, a.easier?.months ?? "", a.slower?.months ?? "", ...a.worthKnowing.flatMap((w) => [w.title, w.text])].join(" ");
const JARGON = /[\u4e00-\u9fff]|\b(stem|branch|pillar|clash|day master|ten god|tai sui|favourable|unfavourable|element|chart|wood|fire|earth|metal|water)\b/i;

describe("monthsInWords", () => {
  it("joins runs and wraps to January", () => {
    expect(monthsInWords([0])).toBe("February");
    expect(monthsInWords([0, 3, 4, 5])).toBe("February and May to July");
    expect(monthsInWords([1, 3, 8, 9])).toBe("March, May and October to November");
    expect(monthsInWords([1, 4, 8, 9, 10, 11])).toBe("March, June and October to January");
  });
});

describe("yearAnswer", () => {
  it("never uses technical terms or leaves gaps, for many charts, years and months", () => {
    for (const date of ["2000-01-01", "1986-08-20", "1974-02-10", "1991-10-15"]) {
      const n = computeNatal({ ...birth, date }, DEFAULT_SCHOOL_CONFIG);
      for (let y = 2000; y < 2060; y++) {
        const f = annualForecast(n, y), a = yearAnswer(f, 0);
        const all = [text(a), ...f.months.map((m) => { const p = monthAnswer(m); return [p.label, p.theme, p.advice, ...p.also.flatMap((x) => [x.title, x.text])].join(" "); })].join(" ");
        expect(all).not.toMatch(JARGON);
        // The original terms sit beside the plain sentences, never in them, and no line goes without.
        for (const x of [...a.why, ...a.worthKnowing]) { expect(x.zh.length, x.text).toBeGreaterThan(0); for (const t of x.zh) expect(t).toMatch(/^\p{Script=Han}+( \p{Script=Han}+)*$/u); }
        expect(all).not.toMatch(/undefined|null|\.\./);
        expect(new Set(a.why.map((w) => w.text)).size).toBe(a.why.length);
      }
    }
  });

  it("matches the outlook and its reasons", () => {
    for (let y = 2000; y < 2060; y++) {
      const f = annualForecast(natal, y), a = yearAnswer(f, 0);
      const clash = f.reasons.find((r) => r.rule === "clash" && r.targets.some((t) => t !== "luck"));
      if (clash && clash.effect !== 0) expect(a.why.some((w) => w.source === "you" && w.mark === (clash.effect > 0 ? "yes" : "no"))).toBe(true);
      expect(/^A (good|demanding) year/.test(a.headline)).toBe(f.outlook !== "mixed");
      const decade = f.reasons.find((r) => r.rule === "luck");
      if (decade) expect(a.why.find((w) => w.source === "decade")!.mark).toBe(decade.effect > 0 ? "yes" : decade.effect < 0 ? "no" : "partly");
    }
  });

  it("leaves out months that are over in the current year", () => {
    const f = annualForecast(natal, 2026);
    const a = yearAnswer(f, f.months[10]!.startEpochMs + 1);
    expect(`${a.easier?.months} ${a.slower?.months}`).not.toMatch(/February|March|April|May|June|July|August|September|October|November/);
  });
});
