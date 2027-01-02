import { describe, expect, it } from "vitest";
import { palaceDetail } from "@/lib/palaceDetail";
import { PALACES } from "../qimenCommon";
import { castQimenYear, yearDoorDirections, yearJu } from "../qimenYear";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";

const cast = (year: number, over = {}) => castQimenYear(year, { ...DEFAULT_SCHOOL_CONFIG, ...over });

describe("yearly Qimen chart (DOMAIN §4.10)", () => {
  it("uses Yin Dun 1, 4 and 7 for the upper, middle and lower sixty-year cycles", () => {
    expect([1863, 1864, 1923, 1924, 1983, 1984, 2043, 2044].map((y) => yearJu(y).ju)).toEqual([7, 1, 1, 4, 4, 7, 7, 1]);
    expect(yearJu(2026)).toEqual({ dun: "yin", yuan: "lower", ju: 7, from: 1984, to: 2043 });
  });

  it("matches the two worked years in 《奇门遁甲统宗》 附年奇门起例", () => {
    // 上元甲子年: 休门 and 天蓬 both stay in 坎1.
    const jiaZi = cast(1864).plate;
    expect([jiaZi.zhiFuStar, jiaZi.zhiFuPalace, jiaZi.zhiShiDoor, jiaZi.zhiShiPalace]).toEqual(["peng", 1, "xiu", 1]);
    // 乙丑年: 休门 to 离9, 天蓬 to 坤2, the deity 值符 on 天蓬.
    const yiChou = cast(1865).plate;
    expect([yiChou.palaces[2].stars[0], yiChou.palaces[9].door, yiChou.palaces[2].deity]).toEqual(["peng", "xiu", "zhi_fu_deity"]);
  });

  it("casts 2026 丙午 from its year pillar", () => {
    // 甲辰 group: 壬 leads from palace 3. 丙 is in 9; two steps back from 3 is 1.
    const { plate, pillars, startEpochMs, endEpochMs } = cast(2026);
    expect(pillars.year.hanzi).toBe("丙午");
    expect([plate.zhiFuStar, plate.zhiFuPalace, plate.zhiShiDoor, plate.zhiShiPalace]).toEqual(["chong", 9, "shang", 1]);
    expect([plate.kongWang, plate.horse]).toEqual([["yin", "mao"], "shen"]);
    expect(new Date(startEpochMs).toISOString().slice(0, 10)).toBe("2026-02-03"); // 04:02 on 4 Feb in Beijing
    expect(new Date(endEpochMs).toISOString().slice(0, 10)).toBe("2027-02-04");
  });

  it("takes Void and Horse from the year pillar whatever the settings", () => {
    for (const basis of ["by_chart", "always_day", "hour"]) {
      const { plate } = cast(2026, { qimen_void_basis: basis, qimen_horse_basis: basis });
      expect([plate.voidBasis, plate.horseBasis, plate.horse]).toEqual(["year", "year", "shen"]);
    }
    expect(cast(2026, { qimen_ju_method: "chai_bu" }).plate).toEqual(cast(2026).plate);
  });

  it("builds every year of a full 180-year round in both layouts, with palace details", () => {
    for (const qimen_layout of ["zhuan_pan", "fei_pan"]) for (let y = 1924; y <= 2103; y++) {
      const chart = cast(y, { qimen_layout });
      for (const d of yearDoorDirections(chart.plate)) {
        expect(d.palace).not.toBe(5);
        expect(chart.plate.palaces[d.palace].door).toBe(d.door);
      }
      if (qimen_layout === "zhuan_pan") expect(yearDoorDirections(chart.plate)).toHaveLength(3);
      for (const p of PALACES) {
        expect(palaceDetail(chart, p, "year").extras).toEqual([]); // the yearly plate has no extra marks
        const text = JSON.stringify(palaceDetail(chart, p, "year"));
        expect(text).not.toMatch(/undefined|null|hour pillar|day pillar|Hourly|[Ss]trength/);
      }
    }
  });
});
