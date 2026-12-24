/**
 * Whole-chart checks: cast each sample's moment and compare what the sample prints, so that defaults
 * and wiring are tested as well as the lookup tables. Expected values are transcribed from the images.
 */
import { describe, expect, it } from "vitest";
import { BRANCH_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "../glossary";
import { hourlyFlyingStars } from "../hourlyFlyingStars";
import { qimenCellAnnotations } from "../qimenCellAnnotations";
import { castQimen, tianYi } from "../qimenEngine";
import { starVitality } from "../qimenStarVitality";
import { stemVitality } from "../qimenStemVitality";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { wallToInstant } from "../solarTime";

type Wall = readonly [number, number, number, number, number];
type Labels = Partial<Record<PalaceNumber, string>>;
const OUTER: PalaceNumber[] = [4, 9, 2, 3, 7, 8, 1, 6];
const zone = "Asia/Singapore";

/** Uses the app's defaults on purpose, with a real longitude, so a default that departs from the samples fails here. */
const cast = ([year, month, day, hour, minute]: Wall) => castQimen({
  epochMs: wallToInstant({ year, month, day, hour, minute, second: 0 }, zone).epochMs, zone, longitude: 103.85,
  config: DEFAULT_SCHOOL_CONFIG,
});

/** Sample, clock time, void branches, horse palace, pattern names per palace. */
const SAMPLES: readonly [number, Wall, string, PalaceNumber, Labels][] = [
  [1, [2026, 3, 2, 21, 16], "午未", 4, { 4: "丁奇旺相 門迫", 9: "門迫", 3: "門迫", 7: "宮迫", 1: "宮迫", 6: "丙奇入墓 宮迫" }],
  [2, [2026, 3, 3, 11, 1], "辰巳", 2, { 9: "丁奇旺相", 3: "擊刑", 7: "人假" }],
  [3, [2026, 3, 10, 19, 44], "子丑", 2, { 4: "鬼假 宮迫", 9: "丁奇旺相 宮迫", 2: "癸入墓", 3: "乙奇昇殿", 8: "門迫", 6: "丙奇入墓 真詐 權怡" }],
  [4, [2026, 3, 14, 17, 21], "寅卯", 6, { 4: "乙奇旺相", 9: "擊刑", 2: "擊刑", 3: "擊刑 宮迫", 8: "地網 宮迫" }],
  [5, [2026, 4, 5, 7, 47], "戌亥", 8, { 4: "宮迫", 9: "宮迫", 2: "天遁 真詐", 3: "乙奇昇殿", 8: "門迫", 6: "戰格" }],
  [6, [2026, 2, 14, 17, 16], "戌亥", 6, { 9: "白熒", 2: "丙奇得使 鳥穴 權怡", 8: "休詐" }],
  [7, [2026, 2, 12, 20, 23], "寅卯", 2, { 4: "辛入墓 白虎猖狂", 9: "丙奇昇殿 重詐 權怡", 2: "門迫", 3: "門迫", 7: "飛宮 地網 宮迫", 8: "己入墓", 1: "大格 門迫", 6: "玉女 門迫" }],
  [8, [2026, 1, 1, 2, 30], "申酉", 6, { 4: "休詐 丁奇旺相 門迫", 9: "門迫", 3: "門迫", 7: "宮迫", 1: "宮迫", 6: "宮迫" }],
  [9, [2026, 3, 11, 2, 30], "戌亥", 6, { 4: "螣蛇妖嬌 擊刑", 9: "丁奇旺相", 2: "小格 門迫", 3: "門迫", 7: "宮迫", 1: "青龍逃走 乙奇旺相 門迫", 6: "戊入墓 相佐 門迫" }],
  [10, [2026, 9, 26, 16, 7], "子丑", 8, { 4: "壬入墓 擊刑 門迫", 9: "門迫", 3: "門迫", 7: "宮迫", 1: "宮迫", 6: "地假 宮迫" }],
  [11, [2026, 11, 10, 18, 7], "子丑", 6, { 4: "辛入墓 門迫", 9: "休詐 門迫", 2: "擊刑", 3: "門迫", 7: "丁奇昇殿 宮迫", 1: "宮迫", 6: "宮迫" }],
  [12, [2026, 11, 5, 10, 7], "子丑", 6, { 4: "宮迫", 9: "相佐 螣蛇妖嬌 宮迫", 3: "青龍逃走 乙奇昇殿", 7: "白虎猖狂", 8: "門迫", 1: "權怡 朱雀投江" }],
  [13, [2026, 12, 9, 11, 48], "寅卯", 2, { 4: "青龍逃走 乙奇旺相 宮迫", 9: "相佐 地網 宮迫", 3: "權怡", 7: "飛鳥跌穴 重詐", 8: "地假 己入墓 門迫", 1: "玉女守門" }],
  [14, [2026, 12, 22, 9, 1], "申酉", 6, { 4: "宮迫", 9: "宮迫", 3: "朱雀投江", 7: "重詐", 8: "門迫", 6: "白虎猖狂" }],
];

/** Differences whose rule is not yet known (VERIFICATION V3.15), as palace, then − missing or + extra here. */
const KNOWN_GAPS: Record<number, string[]> = {
  9: ["6 −相佐"],
  10: ["6 −地假", "6 +丁奇得使"],
  12: ["9 −相佐", "2 +天遁"],
  13: ["9 −相佐", "3 +丁奇得使", "7 −飛鳥跌穴", "7 +丙奇得使", "8 −地假", "1 −玉女守門"],
};

describe("moment samples, cast whole", () => {
  it.each(SAMPLES)("moment %i: void, horse, deity names and pattern names", (sample, wall, voids, horsePalace, labels) => {
    const { plate } = cast(wall);
    expect(plate.kongWang.map((b) => BRANCH_INFO[b].hanzi).sort()).toEqual([...voids].sort());
    expect(plate.horsePalace).toBe(horsePalace);
    // Samples 1–9 and 14 are Yang Dun and print 勾陳 朱雀; 10–13 are Yin Dun and print 白虎 玄武.
    const deities = OUTER.map((p) => plate.palaces[p].deity);
    expect(deities).toEqual(expect.arrayContaining(sample >= 10 && sample <= 13 ? ["bai_hu", "xuan_wu"] : ["gou_chen_deity", "zhu_que_deity"]));
    const gaps = OUTER.flatMap((p) => {
      const printed = labels[p]?.split(" ") ?? [];
      const ours = qimenCellAnnotations(plate, p).map((a) => a.hanzi);
      return [
        ...printed.filter((x) => !ours.includes(x)).map((x) => `${p} −${x}`),
        ...ours.filter((x) => !printed.includes(x)).map((x) => `${p} +${x}`),
      ];
    });
    expect(gaps).toEqual(KNOWN_GAPS[sample] ?? []);
  });

  it("moment 14: every other field on the chart", () => {
    const { plate, pillars, ju } = cast([2026, 12, 22, 9, 1]);
    expect(Object.values(pillars).map((p) => p.hanzi)).toEqual(["丙午", "庚子", "庚午", "辛巳"]);
    expect([ju.dun, ju.ju, plate.xunShou.hanzi, plate.zhiFuStar, plate.zhiShiPalace, tianYi(plate).palace]).toEqual(["yang", 7, "甲戌", "ren_star", 6, 6]);
    const flying = hourlyFlyingStars(pillars.day.branch, pillars.hour.branch, ju.dun);
    // Heaven stem(s) + dots, earth stem, first star + dots, door, deity, flying star.
    expect(OUTER.map((p) => {
      const c = plate.palaces[p];
      return [
        c.heavenStems.map((s) => STEM_INFO[s].hanzi).join("") + stemVitality(c.heavenStems[0]!, pillars.month.branch, p).dots,
        STEM_INFO[c.earthStem].hanzi,
        QIMEN_STAR_INFO[c.stars[0]!].hanzi + starVitality(c.stars[0]!, p, 9).dots,
        QIMEN_DOOR_INFO[c.door!].hanzi, QIMEN_DEITY_INFO[c.deity!].hanzi, flying[p],
      ].join(" ");
    })).toEqual([
      "庚2 丁 天英3 死门 六合 5", "壬丙5 庚 天芮3 惊门 勾陈 1", "戊5 壬 天柱3 开门 朱雀 3",
      "丁2 癸 天辅4 景门 太阴 4", "乙2 戊 天心4 休门 九地 8",
      "癸3 己 天冲2 杜门 腾蛇 9", "己3 辛 天任2 伤门 值符 2", "辛4 乙 天蓬3 生门 九天 7",
    ]);
    expect(plate.palaces[5].earthStem).toBe("bing");
    expect(flying[5]).toBe(6);
  });

  it("takes void and horse from the day on a birth chart", () => {
    const epochMs = wallToInstant({ year: 1983, month: 11, day: 11, hour: 17, minute: 1, second: 0 }, zone).epochMs;
    const { plate } = castQimen({ epochMs, zone, longitude: null, chart: "birth", config: { ...DEFAULT_SCHOOL_CONFIG, use_true_solar_time: false } });
    expect(plate.kongWang).toEqual(["chen", "si"]); // birth sample 6
    expect(plate.horsePalace).toBe(4);
  });
});
