import { expect, it } from "vitest";
import { castQimen, dayStemPalace } from "../qimenEngine";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";
import { QIMEN_DOOR_INFO, type PalaceNumber } from "../glossary";

/** Visible fields in docs/qimenmingpan.jpeg, read in Luo Shu order. */
it("matches the reference birth-hour chart's pillars, Ju, and doors", () => {
  const zone = "Asia/Singapore";
  const epochMs = wallToInstant({ year: 1980, month: 10, day: 24, hour: 8, minute: 25, second: 0 }, zone).epochMs;
  const chart = castQimen({ epochMs, zone, longitude: 103.8, config: { ...DEFAULT_SCHOOL_CONFIG } });
  expect(Object.values(chart.pillars).map((p) => p.hanzi)).toEqual(["庚申", "丙戌", "庚午", "庚辰"]);
  expect([chart.ju.dun, chart.ju.ju]).toEqual(["yin", 8]);
  expect(dayStemPalace(chart.plate, chart.pillars.day.index)).toEqual({ stem: "geng", plateStem: "geng", palace: 1 });
  const layout: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];
  expect(layout.map((p) => {
    const door = chart.plate.palaces[p].door;
    return door ? QIMEN_DOOR_INFO[door].hanzi : null;
  })).toEqual(["生门", "伤门", "杜门", "休门", null, "景门", "开门", "惊门", "死门"]);
});
