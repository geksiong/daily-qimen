import { describe, expect, it } from "vitest";
import { isWuBuYuShi, qimenCellAnnotations } from "../qimenCellAnnotations";
import { buildPlate, castQimen } from "../qimenEngine";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";
import { pillarFromIndex } from "../tymeAdapter";
import type { PalaceNumber, QimenDeity, QimenDoor, Stem } from "../glossary";

function fixture(palace: PalaceNumber, heaven: Stem[], earth: Stem, door: QimenDoor, deity: QimenDeity, hiddenYi: Stem = "gui") {
  const plate = buildPlate({ dun: "yang", ju: 1, hourIndex: 50, dayIndex: 0, config: DEFAULT_SCHOOL_CONFIG });
  plate.xunShou.hiddenYi = hiddenYi;
  plate.palaces[palace] = { ...plate.palaces[palace], heavenStems: heaven, earthStem: earth, door, deity, jiXing: [] };
  return qimenCellAnnotations(plate, palace).map((a) => a.hanzi);
}

describe("moment chart cell annotations", () => {
  it("uses the sample charts' door and palace oppression convention", () => {
    expect(fixture(4, ["ding"], "ji", "kai", "jiu_tian")).toContain("門迫");
    expect(fixture(4, ["ji"], "xin", "si_door", "jiu_di")).toContain("宮迫");
  });

  it("keeps multiple favourable and adverse labels on one palace", () => {
    const labels = fixture(6, ["bing"], "gui", "sheng", "tai_yin", "gui");
    expect(labels).toEqual(expect.arrayContaining(["真詐", "權怡", "丙奇入墓"]));
  });

  it("recognises the reference's red combinations", () => {
    expect(fixture(4, ["yi"], "xin", "du", "jiu_tian")).toContain("乙奇旺相");
    expect(fixture(3, ["yi"], "geng", "jing_view", "liu_he")).toContain("乙奇昇殿");
    expect(fixture(9, ["bing"], "ren", "sheng", "jiu_di", "ren")).toEqual(expect.arrayContaining(["丙奇昇殿", "重詐", "權怡"]));
    expect(fixture(2, ["bing"], "wu", "si_door", "jiu_tian", "wu")).toContain("飛鳥跌穴");
    expect(fixture(2, ["bing"], "ren", "kai", "jiu_tian")).not.toContain("天遁");
    for (const deity of ["jiu_di", "tai_yin", "liu_he"] as const) expect(fixture(8, ["ji"], "yi", "du", deity)).toContain("地假");
    expect(fixture(6, ["wu"], "yi", "jing_view", "zhi_fu_deity", "wu")).toContain("相佐");
    expect(fixture(4, ["ji"], "geng", "si_door", "jiu_di")).toContain("鬼假");
    expect(fixture(7, ["ren"], "ji", "jing_fear", "jiu_tian")).toContain("人假");
    expect(fixture(8, ["yi"], "ding", "sheng", "liu_he")).toContain("休詐");
    expect(fixture(2, ["bing"], "bing", "kai", "xuan_wu")).toContain("天遁");
    const plate = buildPlate({ dun: "yang", ju: 1, hourIndex: 50, dayIndex: 0, config: DEFAULT_SCHOOL_CONFIG });
    const leadPalace = plate.zhiShiPalace;
    plate.palaces[leadPalace] = { ...plate.palaces[leadPalace], heavenStems: ["ding"], door: plate.zhiShiDoor };
    expect(qimenCellAnnotations(plate, leadPalace).map((a) => a.hanzi)).toContain("玉女");
    const at = (heaven: Stem, earth: Stem, palace: PalaceNumber) => {
      const cell = { ...plate.palaces[palace], heavenStems: [heaven], earthStem: earth };
      return qimenCellAnnotations({ ...plate, palaces: { ...plate.palaces, [palace]: cell } }, palace).map((a) => a.hanzi);
    };
    const elsewhere = ([1, 2, 3, 4] as PalaceNumber[]).find((p) => p !== leadPalace)!;
    expect(at("wu", "ding", leadPalace)).toContain("玉女守門");
    expect(at("wu", "ding", elsewhere)).not.toContain("玉女守門");
    for (const [heaven, earth, name] of [["yi", "ji", "乙奇得使"], ["bing", "wu", "丙奇得使"], ["ding", "ren", "丁奇得使"]] as const) {
      expect(at(heaven, earth, leadPalace)).toContain(name);
      expect(at(heaven, earth, elsewhere)).not.toContain(name);
    }
  });

  it("names 地遁 and 人遁 only when every part is there", () => {
    expect(fixture(3, ["yi"], "ji", "kai", "jiu_tian")).toContain("地遁");
    expect(fixture(3, ["yi"], "ji", "xiu", "jiu_tian")).not.toContain("地遁");
    expect(fixture(3, ["yi"], "geng", "kai", "jiu_tian")).not.toContain("地遁");
    expect(fixture(3, ["ding"], "ji", "xiu", "tai_yin")).toEqual(expect.arrayContaining(["人遁", "真詐"]));
    expect(fixture(3, ["ding"], "ji", "xiu", "liu_he")).not.toContain("人遁");
    expect(fixture(3, ["ding"], "ji", "kai", "tai_yin")).not.toContain("人遁");
  });

  it("finds one 五不遇时 hour on every day", () => {
    const expected = ["庚午", "辛巳", "壬辰", "癸卯", "甲寅", "乙丑", "丙子", "丁酉", "戊申", "己未"]; // 甲 day to 癸 day
    for (let day = 0; day < 60; day++) {
      const first = ((day % 5) * 12) % 60; // 甲 and 己 days start at 甲子
      const hours = Array.from({ length: 12 }, (_, h) => (first + h) % 60).filter((h) => isWuBuYuShi(day, h));
      expect(hours.map((h) => pillarFromIndex(h).hanzi)).toEqual([expected[day % 10]]);
    }
  });

  it("recognises the reference's black stem and palace conditions", () => {
    expect(fixture(4, ["xin"], "yi", "xiu", "jiu_di")).toEqual(expect.arrayContaining(["辛入墓", "白虎猖狂"]));
    expect(fixture(7, ["ren"], "geng", "du", "jiu_tian", "ren")).toContain("飛宮");
    expect(fixture(1, ["geng"], "gui", "si_door", "tai_yin")).toEqual(expect.arrayContaining(["大格", "門迫"]));
    expect(fixture(9, ["geng"], "bing", "jing_view", "jiu_di")).toContain("白熒");
    expect(fixture(6, ["geng"], "geng", "sheng", "teng_she")).toContain("戰格");
    expect(fixture(2, ["gui"], "ji", "kai", "liu_he")).toContain("癸入墓");
  });

  it.each([
    ["moment 8", [2026, 1, 1, 2, 30], {}],
    ["moment 9", [2026, 3, 11, 2, 30], { 1: "青龍逃走", 2: "小格", 4: "螣蛇妖嬌" }],
    ["moment 10", [2026, 9, 26, 16, 7], {}],
    ["moment 11", [2026, 11, 10, 18, 7], {}],
    ["moment 12", [2026, 11, 5, 10, 7], { 1: "朱雀投江", 3: "青龍逃走", 9: "螣蛇妖嬌" }],
    ["moment 13", [2026, 12, 9, 11, 48], { 4: "青龍逃走" }],
  ])("places the adverse stem-pair names as in %s", (_sample, [year, month, day, hour, minute], expected) => {
    const zone = "Asia/Singapore";
    const { epochMs } = wallToInstant({ year, month, day, hour, minute, second: 0 }, zone);
    const { plate } = castQimen({ epochMs, zone, longitude: null, config: { ...DEFAULT_SCHOOL_CONFIG, use_true_solar_time: false } });
    const names = ["小格", "青龍逃走", "螣蛇妖嬌", "朱雀投江"];
    const actual = ([1, 2, 3, 4, 6, 7, 8, 9] as PalaceNumber[]).flatMap((p) =>
      qimenCellAnnotations(plate, p).filter((a) => names.includes(a.hanzi)).map((a) => [p, a.hanzi, a.tone]));
    expect(actual).toEqual(Object.entries(expected).map(([p, hanzi]) => [Number(p), hanzi, "adverse"]));
  });
});
