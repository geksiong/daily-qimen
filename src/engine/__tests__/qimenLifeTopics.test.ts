import { describe, expect, it } from "vitest";
import type { PalaceNumber } from "../glossary";
import { castQimen } from "../qimenEngine";
import { DOOR_LIFE_TOPIC, qimenLifeTopics } from "../qimenLifeTopics";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";

const RING: PalaceNumber[] = [4, 9, 2, 3, 7, 8, 1, 6];
const zone = "Asia/Singapore";
const cast = ([year, month, day, hour, minute]: readonly number[], config = {}) => castQimen({
  epochMs: wallToInstant({ year, month, day, hour, minute, second: 0 }, zone).epochMs, zone, longitude: null, chart: "birth",
  config: { ...DEFAULT_SCHOOL_CONFIG, use_true_solar_time: false, ...config },
});

/**
 * Topics after the door's own, transcribed from sample birth charts per palace in RING order.
 * 元辰 is omitted (rule unknown). Only samples 1 and 6 print 母亲 and 父亲.
 */
const SAMPLES: [string, number[], string][] = [
  ["birth 1", [1980, 10, 24, 8, 25], "|教育 婚姻|母亲 迁移||健康 因果|兄弟|父母 子女|父亲"],
  ["birth 2", [1956, 10, 21, 9, 0], "健康 婚姻 父母|子女||||教育|因果 兄弟|迁移"],
  ["birth 3", [1996, 5, 29, 10, 0], "||迁移|||健康 因果 兄弟 子女|婚姻|教育 父母"],
  ["birth 4", [1972, 5, 26, 14, 0], "子女|婚姻|教育|兄弟||父母||健康 因果 迁移"],
  ["birth 5", [1955, 10, 26, 3, 0], "|||健康 婚姻 子女||迁移|教育 因果 兄弟|父母"],
  ["birth 6", [1983, 11, 11, 17, 1], "因果 迁移 子女|婚姻|母亲|||健康||父亲 教育 父母 兄弟"],
  ["birth 7", [1989, 3, 24, 7, 0], "婚姻 迁移 兄弟|健康||教育 父母||因果||子女"],
  ["birth 8", [1986, 1, 13, 8, 0], "教育|兄弟|健康 婚姻|因果 子女|父母|||迁移"],
  ["birth 9", [1954, 2, 23, 6, 0], "教育 婚姻||健康 迁移|父母|兄弟||因果 子女|"],
];

describe("birth-chart life topics", () => {
  it.each(SAMPLES)("places every topic in %s", (_sample, wall, expected) => {
    const printsParents = expected.includes("母亲");
    const chart = cast(wall);
    const topics = qimenLifeTopics(chart);
    const actual = RING.map((p) => {
      const [own, ...placed] = topics[p];
      expect(own).toMatchObject(DOOR_LIFE_TOPIC[chart.plate.palaces[p].door!]);
      return placed.map((t) => t.hanzi).filter((t) => printsParents || (t !== "母亲" && t !== "父亲")).join(" ");
    });
    expect(actual.join("|")).toBe(expected);
  });

  it.each(["zhuan_pan", "fei_pan"] as const)("places all 18 topics exactly once in the %s layout", (qimen_layout) => {
    for (const [, wall] of SAMPLES) {
      const all = Object.values(qimenLifeTopics(cast(wall, { qimen_layout }))).flat().map((t) => t.hanzi);
      expect(all).toHaveLength(18);
      expect(new Set(all).size).toBe(18);
    }
  });
});
