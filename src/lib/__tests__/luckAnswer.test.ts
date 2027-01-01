import { describe, expect, it } from "vitest";
import { annualForecast } from "@/engine/annualForecast";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { luckAnswer } from "../luckAnswer";

const JARGON = /\p{Script=Han}|\b(stem|branch|pillar|clash|day master|ten god|tai sui|favourable|unfavourable|element)\b|undefined|null|\.\./iu;

describe("luckAnswer", () => {
  it("restates the forecast's decade in plain words, for charts of both directions", () => {
    const seen = new Set<string>();
    for (const [i, date] of ["2000-01-01", "1986-08-20", "1974-02-10", "1991-10-15"].entries()) {
      const n = computeNatal({ date, time: i === 3 ? null : "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: i % 2 ? "F" : "M" }, DEFAULT_SCHOOL_CONFIG);
      for (let y = 2000; y < 2060; y++) {
        const f = annualForecast(n, y), a = luckAnswer(f, n);
        expect(a === null, `${date} ${y}`).toBe(f.luck === null);
        if (!a) continue;
        const effect = f.reasons.find((r) => r.rule === "luck")!.effect;
        expect(a.label).toBe({ 1: "Easier", 0: "Even", [-1]: "Slower" }[effect]);
        const lines = [...a.themes, ...a.thisYear, ...a.stars];
        expect([a.text, ...lines.map((l) => l.text)].join(" ")).not.toMatch(JARGON);
        const zh = a.thisYear.flatMap((t) => t.zh);
        zh.forEach((t) => seen.add(t));
        expect(zh.includes("同支")).toBe(f.repeatsLuckBranch);
        expect(zh.includes("岁运并临")).toBe(f.special.some((s) => s.type === "sui_yun_bing_lin"));
        expect(a.thisYear.length).toBeGreaterThan(0);
      }
    }
    for (const t of ["岁运相战", "同支", "冲", "六合"]) expect(seen, t).toContain(t);
  });

  it("is empty before the first period starts", () => {
    const n = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
    expect(luckAnswer(annualForecast(n, 2000), n)).toBeNull();
  });
});
