import { describe, expect, it } from "vitest";
import { QIMEN_DOORS, QIMEN_STARS, type PalaceNumber } from "../glossary";
import { hourlyFlyingStars } from "../hourlyFlyingStars";
import { castQimen } from "../qimenEngine";
import { qimenHexagram, qimenMovingLine } from "../qimenHexagrams";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";

const RING: PalaceNumber[] = [4, 9, 2, 3, 7, 8, 1, 6];
const zone = "Asia/Singapore";

/** Red-dot lines transcribed from sample charts, one digit per palace in RING order; ? = unreadable. */
const SAMPLES: [string, [number, number, number, number, number], string][] = [
  ["birth 1", [1980, 10, 24, 8, 25], "54422362"],
  ["birth 2", [1956, 10, 21, 9, 0], "62414165"],
  ["birth 3", [1996, 5, 29, 10, 0], "24615354"],
  ["birth 4", [1972, 5, 26, 14, 0], "12155626"],
  ["birth 5", [1955, 10, 26, 3, 0], "13644251"],
  ["birth 6", [1983, 11, 11, 17, 1], "35563446"],
  ["birth 7", [1989, 3, 24, 7, 0], "11343463"],
  ["birth 8", [1986, 1, 13, 8, 0], "56652115"],
  ["birth 9", [1954, 2, 23, 6, 0], "21226643"],
  ["moment 1", [2026, 3, 2, 21, 16], "66321336"],
  ["moment 2", [2026, 3, 3, 11, 1], "42211334"],
  ["moment 3", [2026, 3, 10, 19, 44], "21431632"],
  ["moment 4", [2026, 3, 14, 17, 21], "51223313"],
  ["moment 5", [2026, 4, 5, 7, 47], "?25?3?52"],
  ["moment 6", [2026, 2, 14, 17, 16], "64614242"],
  ["moment 7", [2026, 2, 12, 20, 23], "22213522"],
];

describe("hexagram moving line", () => {
  it.each(SAMPLES)("matches every readable dot in %s", (_sample, [year, month, day, hour, minute], expected) => {
    const { epochMs } = wallToInstant({ year, month, day, hour, minute, second: 0 }, zone);
    const { plate, pillars, ju } = castQimen({ epochMs, zone, longitude: null, config: { ...DEFAULT_SCHOOL_CONFIG, use_true_solar_time: false } });
    const stars = hourlyFlyingStars(pillars.day.branch, pillars.hour.branch, ju.dun);
    const actual = RING.map((p, i) => expected[i] === "?" ? "?" : qimenMovingLine(plate.palaces[p].stars[0], plate.palaces[p].door, stars[p])?.line);
    expect(actual.join("")).toBe(expected);
  });

  it("covers 125 readable dots", () => {
    expect(SAMPLES.map(([, , lines]) => lines.replaceAll("?", "")).join("")).toHaveLength(125);
  });

  it("flips only the moving line, for every hexagram and flying star", () => {
    for (const star of QIMEN_STARS.filter((s) => s !== "qin")) for (const door of QIMEN_DOORS) for (let flying = 1; flying <= 9; flying++) {
      const { lines } = qimenHexagram(star, door)!;
      const { line, changed } = qimenMovingLine(star, door, flying)!;
      expect(changed.lines.flatMap((yang, i) => (yang === lines[i] ? [] : [i + 1]))).toEqual([line]);
    }
  });

  it("builds lines from the bottom up and names the changed hexagram", () => {
    // 大有: 离 over 乾. 3 + 1 + 8 = 12, so the top line moves and 离 becomes 震: 大壯.
    expect(qimenHexagram("ying", "kai")).toMatchObject({ name: "大有", lines: [true, true, true, true, false, true] });
    expect(qimenMovingLine("ying", "kai", 8)).toMatchObject({ line: 6, changed: { name: "大壯", number: 34 } });
  });

  it("has no moving line without a star trigram or door", () => {
    expect(qimenMovingLine("qin", "kai", 1)).toBeNull();
    expect(qimenMovingLine("ying", null, 1)).toBeNull();
  });
});
