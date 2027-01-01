import { describe, expect, it } from "vitest";
import { annualForecast } from "@/engine/annualForecast";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG, type SchoolConfig } from "@/engine/schoolConfig";
import { decadeAnswer, familyAnswer, natalAnswer } from "../natalAnswer";
import { agreedElements, natalEvidence } from "../natalEvidence";

const configs: Partial<SchoolConfig>[] = [
  {}, { bazi_transformations: "evaluate" }, { bazi_yong_shen_method: "tiao_hou" }, { bazi_yong_shen_method: "ge_ju" },
  { bazi_yong_shen_method: "manual", bazi_manual_favourable: ["wood", "fire", "earth", "metal", "water"] },
];
const natals = configs.flatMap((over, c) => Array.from({ length: 80 }, (_, i) => {
  const d = new Date(Date.UTC(1950, 0, 1) + (i * 331 + c) * 86_400_000).toISOString().slice(0, 10);
  const config = { ...DEFAULT_SCHOOL_CONFIG, ...over };
  return { config, natal: computeNatal({ date: d, time: i % 9 ? `${String((i * 5) % 24).padStart(2, "0")}:20` : null, zone: "Asia/Singapore", longitude: null, luckDirectionBasis: i % 2 ? "M" : "F" }, config) };
}));
const bad = /undefined|null|NaN|\.\./;

describe("natalAnswer", () => {
  it("is plain and names only elements the chart favours or does not", () => {
    for (const { natal } of natals) {
      const a = natalAnswer(natal);
      const text = [a.headline, a.ease ?? "", ...a.does, ...a.why.map((w) => w.text), ...a.relations.flatMap((r) => [r.title, ...r.pairs.map((p) => p.text)])].join(" ");
      expect(text).not.toMatch(/\p{Script=Han}|pillar|day master|\bstem|\bbranch|officer|companion/iu);
      expect(text).not.toMatch(bad);
      for (const x of [...a.why, ...a.relations.flatMap((r) => r.pairs)]) { expect(x.zh.length, x.text).toBeGreaterThan(0); for (const t of x.zh) expect(t).toMatch(/^\p{Script=Han}+( \p{Script=Han}+)*$/u); }
      expect(a.ease === null).toBe(natal.analysis.yongShen.unfavourable.length === 0);
      const pairs = a.relations.flatMap((r) => r.pairs.map((p) => p.text));
      expect(new Set(pairs).size).toBe(pairs.length);
    }
  });
  it("describes every relative plainly, with the star's name beside it", () => {
    for (const { natal } of natals) {
      const family = familyAnswer(natal);
      expect(family).toHaveLength(5);
      for (const r of family) {
        expect(`${r.title} ${r.text}`).not.toMatch(/\p{Script=Han}|pillar|day master|\bstem|\bbranch|officer|companion|wealth|resource/iu);
        expect(r.text).not.toMatch(bad);
        for (const t of [r.titleZh, ...r.zh]) expect(t).toMatch(/^\p{Script=Han}+$/u);
      }
    }
  });
  it("rates a decade as the yearly forecast does", () => {
    for (const { natal } of natals.slice(0, 40)) for (const l of natal.luck.pillars.slice(0, 6)) {
      const f = annualForecast(natal, l.startYear + 4), reason = f.reasons.find((r) => r.rule === "luck");
      expect(f.luck?.pillar.hanzi).toBe(l.pillar.hanzi);
      expect(decadeAnswer(natal, l).label).toBe({ 1: "Easier", 0: "Even", [-1]: "Slower" }[reason!.effect]);
    }
  });
});

describe("natalEvidence", () => {
  it("adds its strength rows up to the support ratio, and counts only the method in use", () => {
    for (const { natal, config } of natals) {
      const y = natal.analysis.yongShen, rows = natalEvidence(natal, config, [{ key: "transit.luck", pillar: natal.luck.pillars[2]!.pillar }]);
      const sums = rows.reduce<[number, number]>((n, r) => (r.support ? [n[0] + r.support[0], n[1] + r.support[1]] : n), [0, 0]);
      expect(sums[0] / sums[1]).toBeCloseTo(y.ratio, 10);
      expect(rows.filter((r) => r.group === "method" && r.weight === "reading").map((r) => r.id)).toEqual([`method-${y.method}`]);
      expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
      for (const r of rows) expect(r.finding + r.hanzi + r.english).not.toMatch(bad);
      expect(rows.filter((r) => r.group === "relatives" || r.id === "life_stages").every((r) => r.weight === "reference" && r.effect === 0)).toBe(true);
      expect(rows.filter((r) => r.group === "relatives")).toHaveLength(5);
      if (y.method !== "manual") for (const e of agreedElements(natal, config)) expect(y.favourable).toContain(e);
    }
  });
});
