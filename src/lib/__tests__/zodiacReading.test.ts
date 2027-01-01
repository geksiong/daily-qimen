import { describe, expect, it } from "vitest";
import { STAR_COPY } from "@/content/annualForecastCopy";
import { NO_TOPIC_STAR, ZODIAC_TOPICS, ZODIAC_TOPIC_STARS, ZODIAC_YEAR } from "@/content/zodiacTopicCopy";
import { yearPillarOf } from "@/engine/annualForecast";
import { YEAR_ADDED_STARS, type YearStar } from "@/engine/annualStars";
import { BRANCHES, type Branch } from "@/engine/glossary";
import { zodiacReading } from "../zodiacReading";

const JARGON = /[\u4e00-\u9fff]|\b(stem|branch|pillar|clash|day master|ten god|tai sui|favourable|unfavourable|element)\b/i;

describe("zodiacReading", () => {
  it("sums up only the stars on the animal, for every animal and year of a cycle", () => {
    for (let y = 1984; y < 2044; y++) for (const b of BRANCHES) {
      const r = zodiacReading(b, yearPillarOf(y)), all: YearStar[] = [r.stars.cycle, ...r.stars.extras];
      expect([...r.helpful, ...r.care].sort()).toEqual([...all].sort());
      expect(r.topics.map((t) => t.topic)).toEqual([...ZODIAC_TOPICS]);
      for (const t of r.topics) {
        const tones = new Set(t.stars.map((s) => STAR_COPY[s].tone));
        for (const s of t.stars) expect(all).toContain(s);
        expect(t.status).toBe(tones.size === 2 ? "mixed" : tones.has("helpful") ? "helpful" : tones.has("care") ? "care" : "none");
        expect(t.advice).toHaveLength(tones.size || 1);
        expect(t.advice[0] === NO_TOPIC_STAR).toBe(t.stars.length === 0);
      }
    }
  });

  it("gives every star it counts at least one topic, and lists none twice in a topic", () => {
    const placed = new Set(Object.values(ZODIAC_TOPIC_STARS).flat().map(([s]) => s));
    expect([...placed].sort()).toEqual(Object.keys(STAR_COPY).filter((s) => !(YEAR_ADDED_STARS as readonly string[]).includes(s)).sort());
    for (const list of Object.values(ZODIAC_TOPIC_STARS)) expect(new Set(list.map(([s]) => s)).size).toBe(list.length);
  });

  it("uses plain words, never repeated between entries", () => {
    const lines = [...Object.values(ZODIAC_TOPIC_STARS).flat().map(([, t]) => t), ...Object.values(ZODIAC_YEAR).flatMap((x) => [x.headline, x.advice]), NO_TOPIC_STAR];
    for (const l of lines) expect(l).not.toMatch(JARGON);
    expect(new Set(lines).size).toBe(lines.length);
  });

  it("says when Tai Sui lowers the label, and only then", () => {
    const at = (y: number, b: Branch) => { const { band, loweredBy } = zodiacReading(b, yearPillarOf(y)); return [band, loweredBy]; };
    expect(at(2026, "zi")).toEqual(["even", "chong"]);
    expect(at(2026, "wu_branch")).toEqual(["even", "zhi"]);
    expect(at(2026, "yin")).toEqual(["even", null]);
    expect(at(2026, "chou")).toEqual(["great", null]); // 害 does not lower it
    expect(at(2024, "xu")).toEqual(["even", null]); // opposite the year, but already lowest
  });

  // VERIFICATION V2.20: the main modern source's order, best first, and how many animals it labels 大吉 and 吉. The rest are 平.
  // The rule was fitted to 2024 to 2026. 2022 was compared only afterwards.
  it("labels 37 of the source's 48 animals as it does, and the rest one step away", () => {
    const years: Record<number, { great: number; good: number; order: Branch[] }> = {
      2022: { great: 5, good: 3, order: ["you", "wu_branch", "hai", "wei", "mao", "si", "xu", "yin", "chou", "shen", "zi", "chen"] },
      2024: { great: 4, good: 4, order: ["hai", "si", "chou", "you", "wei", "zi", "yin", "chen", "shen", "wu_branch", "xu", "mao"] },
      2025: { great: 4, good: 4, order: ["zi", "you", "wu_branch", "xu", "yin", "shen", "hai", "si", "chen", "mao", "chou", "wei"] },
      2026: { great: 4, good: 4, order: ["chou", "you", "xu", "wei", "hai", "si", "mao", "chen", "shen", "wu_branch", "zi", "yin"] },
    };
    const level = { great: 0, good: 1, even: 2 };
    const differ: string[] = [];
    for (const [y, { great, good, order }] of Object.entries(years)) order.forEach((b, i) => {
      const off = level[zodiacReading(b, yearPillarOf(+y)).band] - (i < great ? 0 : i < great + good ? 1 : 2);
      expect(Math.abs(off)).toBeLessThanOrEqual(1);
      if (off) differ.push(`${y} ${b}`);
    });
    expect(differ).toEqual(["2022 mao", "2022 xu", "2022 yin", "2022 shen", "2024 chen", "2025 shen", "2025 hai", "2025 si", "2026 wei", "2026 mao", "2026 chen"]);
  });

  it("puts the animals the source names as best and worst of 2023 at the top and bottom", () => {
    // Its 2023 article gives no labels: Dog first, Goat second, Rat in the top three, Rooster last.
    const band = (b: Branch) => zodiacReading(b, yearPillarOf(2023)).band;
    expect(["xu", "wei", "zi"].map((b) => band(b as Branch))).toEqual(["great", "great", "great"]);
    expect(band("you")).toBe("even");
  });
});
