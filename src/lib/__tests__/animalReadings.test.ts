import { describe, expect, it } from "vitest";
import { STAR_COPY } from "@/content/annualForecastCopy";
import { starAdvice, starTheme } from "@/content/starAreaCopy";
import { areaStrategy, STAR_STRATEGY, starStrategy } from "@/content/starStrategyCopy";
import { annualForecast } from "@/engine/annualForecast";
import { allStars, annualStars, YEAR_ADDED_STARS, YEAR_CYCLE_STARS, YEAR_EXTRA_STARS, YEAR_FURTHER_STARS, YEAR_STEM_STARS } from "@/engine/annualStars";
import { SLOTS } from "@/engine/baziEngine";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { animalAnswers } from "../animalReadings";

const birth = { date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" as const };
const JARGON = /[\u4e00-\u9fff]|\b(stem|branch|pillar|clash|day master|ten god|tai sui|favourable|unfavourable|element)\b/i;

describe("animalAnswers", () => {
  it("reads each of the four animals with its own stars, in plain words", () => {
    for (const date of ["2000-01-01", "1986-08-20", "1974-02-10", "1991-10-15"]) {
      const n = computeNatal({ ...birth, date }, DEFAULT_SCHOOL_CONFIG);
      for (let y = 2000; y < 2060; y++) {
        const f = annualForecast(n, y), answers = animalAnswers(f);
        expect(answers.map((a) => a.reading.slot)).toEqual(["year", "month", "day", "hour"]);
        expect(f.pillars[0]!.stars).toEqual(f.stars);
        for (const a of answers) {
          const { reading: r } = a, effects = r.contacts.map((c) => c.effect);
          expect(r.stars).toEqual(annualStars(r.branch, f.pillar));
          expect(`${a.meets} ${a.advice} ${[...a.helpful, ...a.care].map((s) => starTheme(s, r.slot)).join(" ")}`).not.toMatch(JARGON);
          expect(a.meetsZh.length > 0).toBe(!/does not touch/.test(a.meets));
          for (const t of a.meetsZh) expect(t).toMatch(/^\p{Script=Han}+( \p{Script=Han}+)*$/u);
          // Only the outlook's own effects may help or hinder. Stars never do.
          expect(["helped", "mixed"].includes(a.status)).toBe(effects.includes(1));
          expect(["care", "mixed"].includes(a.status)).toBe(effects.includes(-1));
          const all = allStars(r.stars);
          expect([...a.helpful, ...a.care].sort()).toEqual(all.filter((s) => STAR_COPY[s].tone !== "mixed").sort());
        }
      }
    }
  });

  it("has plain wording for every star in every area, never repeated between areas", () => {
    for (const star of [...YEAR_CYCLE_STARS, ...YEAR_EXTRA_STARS, ...YEAR_STEM_STARS, ...YEAR_FURTHER_STARS, ...YEAR_ADDED_STARS]) {
      for (const s of SLOTS) expect(`${starTheme(star, s)} ${starAdvice(star, s)}`).not.toMatch(JARGON);
      expect(new Set(SLOTS.map((s) => starAdvice(star, s))).size, star).toBe(4);
      if (!(YEAR_CYCLE_STARS as readonly string[]).includes(star)) expect(new Set(SLOTS.map((s) => starTheme(star, s))).size, star).toBe(4);
    }
  });

  it("has plain advice for every star in every topic, and never the same advice twice", () => {
    for (const star of [...YEAR_CYCLE_STARS, ...YEAR_EXTRA_STARS, ...YEAR_STEM_STARS, ...YEAR_FURTHER_STARS, ...YEAR_ADDED_STARS]) {
      const { meaning, strategy } = starStrategy(star);
      expect(strategy !== null).toBe(star in STAR_STRATEGY);
      if (strategy) expect(`${meaning} ${strategy}`).not.toMatch(JARGON);
      for (const s of SLOTS) {
        expect(areaStrategy(star, s)).not.toMatch(JARGON);
        expect(areaStrategy(star, s)).not.toBe(strategy);
      }
    }
  });

  it("gives two pillars that share an animal advice for their own areas", () => {
    const [, month, day] = animalAnswers(annualForecast(computeNatal({ ...birth, date: "1986-08-20" }, DEFAULT_SCHOOL_CONFIG), 2027));
    expect(month!.reading.branch).toBe(day!.reading.branch);
    expect(month!.advice).not.toBe(day!.advice);
  });

  it("leaves out an unknown hour", () => {
    expect(animalAnswers(annualForecast(computeNatal({ ...birth, time: null }, DEFAULT_SCHOOL_CONFIG), 2027))).toHaveLength(3);
  });
});
