import { describe, expect, it } from "vitest";
import { STEMS, STEM_INFO } from "../glossary";
import { isStemPairMarkerObserved, stemPairMarker, STEM_PAIR_MARKER_GLYPH } from "../qimenStemPairMarkers";

const plateStems = STEMS.filter((stem) => stem !== "jia");
const pairs = plateStems.flatMap((heaven) => plateStems.map((earth) => [heaven, earth] as const));
const stemOf = (hanzi: string) => plateStems.find((stem) => STEM_INFO[stem].hanzi === hanzi)!;

/** Transcribed from sample charts: heaven stem, earth stem, marker for palaces 4 9 2 / 3 5 7 / 8 1 6. */
const SAMPLES = [
  ["birth 1", "癸壬⊗ 壬乙⊖ 乙丁○ 戊癸⊖ 辛辛⊗ 丁己⊗ 丙戊○ 庚丙⊗ 己庚⊗"],
  ["birth 2", "己乙⊖ 癸辛⊗ 丁己⊗ 辛戊⊗ 丙丙⊗ 庚癸⊗ 乙壬⊗ 戊庚⊗ 壬丁⊖"],
  ["birth 3", "戊丙○ 壬辛⊗ 庚癸⊗ 己丁⊖ 乙乙⊖ 丁己⊗ 癸庚⊗ 辛壬⊗ 丙戊○"],
  ["birth 4", "丁庚⊗ 己丙⊗ 庚戊⊗ 乙己⊖ 辛辛⊗ 丙癸⊗ 壬丁⊖ 癸乙⊖ 戊壬⊗"],
  ["birth 5", "壬丙⊗ 癸庚⊗ 己戊⊖ 戊乙⊖ 丁丁○ 辛壬⊗ 庚辛⊗ 丙己⊖ 乙癸⊖"],
  ["birth 6", "辛癸⊗ 乙戊⊖ 己丙⊗ 庚丁⊖ 壬壬⊗ 丁庚⊗ 丙己⊖ 戊乙⊖ 癸辛⊗"],
  ["birth 7", "丁己⊗ 乙丁○ 壬乙⊖ 己戊⊖ 庚庚⊗ 辛壬⊗ 戊癸⊖ 癸丙○ 丙辛○"],
  ["birth 8", "癸癸⊗ 己己⊗ 辛辛⊗ 壬壬⊗ 丁丁○ 乙乙⊖ 戊戊⊗ 庚庚⊗ 丙丙⊗"],
  ["birth 9", "壬壬⊗ 戊戊⊗ 庚庚⊗ 辛辛⊗ 癸癸⊗ 丙丙⊗ 乙乙⊖ 己己⊗ 丁丁○"],
  ["moment 1", "丁己⊗ 乙丁○ 壬乙⊖ 己戊⊖ 庚庚⊗ 辛壬⊗ 戊癸⊖ 癸丙○ 丙辛○"],
  ["moment 3", "己辛⊗ 丁乙○ 癸己⊗ 乙庚⊗ 壬壬⊗ 戊丁○ 辛丙○ 庚戊⊗ 丙癸⊗"],
  ["moment 4", "乙丁○ 辛庚⊗ 己壬⊗ 戊癸⊖ 丙丙⊗ 癸戊○ 壬己⊗ 庚辛⊗ 丁乙○"],
  ["moment 5", "戊戊⊗ 癸癸⊗ 丙丙⊗ 乙乙⊖ 己己⊗ 辛辛⊗ 壬壬⊗ 丁丁○ 庚庚⊗"],
  ["moment 6", "己庚⊗ 庚丙⊗ 丙戊○ 丁己⊗ 辛辛⊗ 戊癸⊖ 乙丁○ 壬乙⊖ 癸壬⊗"],
  ["moment 7", "辛乙⊗ 丙壬⊗ 乙丁○ 癸丙○ 戊戊⊗ 壬庚⊗ 己辛⊗ 庚癸⊗ 丁己⊗"],
] as const;

describe("stem-pair markers", () => {
  it.each(SAMPLES)("matches every marker in %s", (_sample, cells) => {
    const readings = cells.split(" ");
    expect(readings).toHaveLength(9);
    for (const [heaven, earth, glyph] of readings) {
      const pair = [stemOf(heaven), stemOf(earth)] as const;
      expect(`${heaven}${earth}${STEM_PAIR_MARKER_GLYPH[stemPairMarker(...pair)]}`).toBe(`${heaven}${earth}${glyph}`);
      expect(isStemPairMarkerObserved(...pair)).toBe(true);
    }
  });

  it("covers all 81 pairs, counting only sampled pairs as observed", () => {
    const sampled = new Set(SAMPLES.flatMap(([, cells]) => cells.split(" ").map((cell) => cell.slice(0, 2))));
    const observed = pairs.filter((pair) => isStemPairMarkerObserved(...pair));
    expect(pairs.filter((pair) => stemPairMarker(...pair) === "unknown")).toEqual([]);
    expect(new Set(observed.map(([h, e]) => STEM_INFO[h].hanzi + STEM_INFO[e].hanzi))).toEqual(sampled);
    expect(observed).toHaveLength(60);
  });

  it("fills unsampled pairs from the published table", () => {
    expect(pairs.filter(([h, e]) => !isStemPairMarkerObserved(h, e) && stemPairMarker(h, e) === "circle").map(([h, e]) => STEM_INFO[h].hanzi + STEM_INFO[e].hanzi).join(" ")).toBe("乙丙 丙乙 丙丁 丁丙 丁戊 丁壬 壬戊");
    expect(pairs.filter(([h, e]) => !isStemPairMarkerObserved(h, e) && stemPairMarker(h, e) === "minus").map(([h, e]) => STEM_INFO[h].hanzi + STEM_INFO[e].hanzi).join(" ")).toBe("庚乙");
    expect(pairs.filter(([h, e]) => !isStemPairMarkerObserved(h, e) && stemPairMarker(h, e) === "cross").map(([h, e]) => STEM_INFO[h].hanzi + STEM_INFO[e].hanzi).join(" ")).toBe("乙辛 丙庚 丁辛 丁癸 戊己 戊辛 己癸 庚己 庚壬 辛丁 辛己 壬癸 癸丁");
  });

  it("has no marker without a heaven stem", () => {
    expect(stemPairMarker(undefined, "xin")).toBe("unknown");
  });
});
