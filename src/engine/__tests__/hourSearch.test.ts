import { describe, expect, it } from "vitest";
import { matchingPalaces, searchHours, type HourCriteria } from "../hourSearch";
import { SAN_JI_MEN } from "../glossary";
import { buildPlate, castQimen, analyseIntent } from "../qimenEngine";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";

const place = { zone: "Asia/Singapore", longitude: 103.8, config: DEFAULT_SCHOOL_CONFIG, dayStart: "zi_2300" as const };
const start = { year: 2026, month: 12, day: 29 };
const ALL: HourCriteria = { doors: [], stems: [], palace: null, avoid: [] };
const LUCKY: HourCriteria = { doors: SAN_JI_MEN, stems: ["yi", "bing", "ding"], palace: null, avoid: ["kong_wang", "men_po", "ji_xing", "fu_fan_yin"] };

describe("hour search", () => {
  it("offers all eight outer palaces of every hour when nothing is asked for", () => {
    const all = searchHours({ start, days: 2, criteria: ALL, place });
    expect(all).toHaveLength(24);
    expect(all.every((h) => h.palaces.length === 8 && h.palaces.every((p) => p.palace !== 5))).toBe(true);
  });

  it("needs every condition in the same palace", () => {
    // Yang Ju 1, 乙丑: 生门 is in 7 and 乙 on the heaven plate in 1 (worked example, Learn → Qimen).
    const plate = buildPlate({ dun: "yang", ju: 1, hourIndex: 1, config: DEFAULT_SCHOOL_CONFIG });
    const at = (c: Partial<HourCriteria>) => matchingPalaces(plate, { ...ALL, ...c }).map((p) => p.palace);
    expect(at({ doors: ["sheng"] })).toEqual([7]);
    expect(at({ stems: ["yi"] })).toEqual([1]);
    expect(at({ doors: ["sheng"], stems: ["yi"] })).toEqual([]);
    expect(at({ doors: ["sheng"], palace: 6 })).toEqual([]);
    expect(at({ avoid: ["kong_wang"] })).not.toContain(6);
    expect(at({ avoid: ["fu_fan_yin"] })).toEqual([]); // the chart is 反吟
  });

  it("returns exactly the hours whose own chart passes, and loading one gives the same chart", () => {
    const found = searchHours({ start, days: 14, criteria: LUCKY, place });
    expect(found.length).toBeGreaterThan(0);
    const hits = new Set(found.map((h) => h.window.midEpochMs));
    for (const h of searchHours({ start, days: 14, criteria: ALL, place })) {
      const { plate } = castQimen({ epochMs: h.window.midEpochMs, zone: place.zone, longitude: place.longitude, config: place.config });
      const ok = !plate.starFuYin && !plate.starFanYin && ([1, 2, 3, 4, 6, 7, 8, 9] as const).some((p) => {
        const c = plate.palaces[p];
        return ["kai", "xiu", "sheng"].includes(c.door!) && c.heavenStems.some((s) => ["yi", "bing", "ding"].includes(s)) && !c.kongWang && !c.menPo && !c.jiXing.length;
      });
      expect(hits.has(h.window.midEpochMs)).toBe(ok);
    }
  });

  it("agrees with the Qimen signal: lucky doors with nothing adverse means a green matter palace", () => {
    const criteria = { ...LUCKY, stems: [] };
    for (const h of searchHours({ start, days: 5, criteria: ALL, place })) {
      const c = castQimen({ epochMs: h.window.midEpochMs, zone: place.zone, longitude: place.longitude, config: place.config });
      const a = analyseIntent(c.plate, "general", c.pillars.day.index);
      if (a.matterPalace === 5) continue;
      expect(matchingPalaces(c.plate, criteria).some((p) => p.palace === a.matterPalace)).toBe(a.signal === "green");
    }
  });

  it("drops night hours and hours already over", () => {
    const now = Date.parse("2026-12-29T14:00:00+08:00");
    const hours = searchHours({ start, days: 1, criteria: ALL, place, daytimeOnly: true, notBeforeEpochMs: now });
    expect(hours.map((h) => h.window.branch)).toEqual(["wei", "shen", "you", "xu"]);
  });
});
