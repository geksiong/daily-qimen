/**
 * Qimen engine tests. Expected values are worked by hand from DOMAIN §4 (they check the code
 * implements the spec). Checking the spec against reference software is VERIFICATION V1.2.
 */
import { describe, expect, it } from "vitest";
import { SixtyCycle } from "tyme4ts";
import { PALACE_RING, QIMEN_DOORS, QIMEN_STARS, type PalaceNumber } from "../glossary";
import { INTENTS } from "../intents";
import { JU_TABLE, SOLAR_TERM_NAMES, fuTouIndex, kongWangOfXun, xunOf } from "../lookupTables";
import { PALACES, earthPlate, fly } from "../qimenCommon";
import { analyseIntent, buildPlate, castQimen, tianYi } from "../qimenEngine";
import { chaiBu } from "../qimenJu";
import { DEFAULT_SCHOOL_CONFIG, parseSchoolConfig, type SchoolConfig } from "../schoolConfig";
import { wallToInstant } from "../solarTime";
import { pillarFromIndex } from "../tymeAdapter";

const cfg = (over: Partial<SchoolConfig> = {}) => ({ ...DEFAULT_SCHOOL_CONFIG, qimen_void_basis: "hour" as const, qimen_horse_basis: "hour" as const, ...over });
const idx = (hanzi: string) => SixtyCycle.fromName(hanzi).getIndex();
const where = <T,>(rec: Record<PalaceNumber, T>, pred: (v: T) => boolean) => PALACES.filter((p) => pred(rec[p]));

describe("tables", () => {
  it("has a Ju row for all 24 terms", () => {
    expect(Object.keys(JU_TABLE).sort()).toEqual([...SOLAR_TERM_NAMES].sort());
  });
  it("Kong Wang by xun matches tyme4ts for all 60 pillars", () => {
    for (let i = 0; i < 60; i++) {
      const lib = SixtyCycle.fromIndex(i).getExtraEarthBranches().map((b) => b.getName()).join("");
      const mine = kongWangOfXun(xunOf(i)).map((b) => ({ zi: "子", chou: "丑", yin: "寅", mao: "卯", chen: "辰", si: "巳", wu_branch: "午", wei: "未", shen: "申", you: "酉", xu: "戌", hai: "亥" })[b]).join("");
      expect(mine).toBe(lib);
    }
  });
  it("Fu Tou walks back to the latest 甲 or 己 day", () => {
    expect(pillarFromIndex(fuTouIndex(idx("丁未"))).hanzi).toBe("甲辰");
    expect(pillarFromIndex(fuTouIndex(idx("己卯"))).hanzi).toBe("己卯");
    expect(pillarFromIndex(fuTouIndex(idx("乙丑"))).hanzi).toBe("甲子");
    expect(pillarFromIndex(fuTouIndex(idx("癸亥"))).hanzi).toBe("己未");
  });
  it("earth plate: Yang Ju 1 and Yin Ju 9", () => {
    expect(earthPlate("yang", 1)).toEqual({ 1: "wu", 2: "ji", 3: "geng", 4: "xin", 5: "ren", 6: "gui", 7: "ding", 8: "bing", 9: "yi" });
    expect(earthPlate("yin", 9)).toEqual({ 9: "wu", 8: "ji", 7: "geng", 6: "xin", 5: "ren", 4: "gui", 3: "ding", 2: "bing", 1: "yi" });
  });
  it("fly wraps through all nine palaces", () => {
    expect(fly(9, 1)).toBe(1);
    expect(fly(1, -1)).toBe(9);
    expect(fly(5, 13)).toBe(9);
  });
});

describe("Zhuan Pan", () => {
  it("Yang Ju 1, 甲子 hour: complete Fu Yin (everything at home)", () => {
    const plate = buildPlate({ dun: "yang", ju: 1, hourIndex: idx("甲子"), config: cfg() });
    expect(plate.starFuYin).toBe(true);
    expect(plate.doorFuYin).toBe(true);
    expect(plate.palaces[1].stars).toEqual(["peng"]);
    expect(plate.palaces[2].stars).toEqual(["rui", "qin"]);
    expect(plate.palaces[1].door).toBe("xiu");
    expect(plate.palaces[1].deity).toBe("zhi_fu_deity");
    expect(plate.palaces[8].deity).toBe("teng_she"); // clockwise in Yang Dun
    expect(plate.palaces[5].stars).toEqual([]);
    expect(plate.palaces[5].door).toBeNull();
  });

  it("Yang Ju 1, 乙丑 hour: Fan Yin, door moves one palace", () => {
    const plate = buildPlate({ dun: "yang", ju: 1, hourIndex: idx("乙丑"), config: cfg() });
    expect(plate.zhiFuStar).toBe("peng");
    expect(plate.zhiFuPalace).toBe(9);
    expect(plate.starFanYin).toBe(true);
    expect(plate.palaces[9].stars).toEqual(["peng"]);
    expect(tianYi(plate)).toEqual({ star: "ying", palace: 1 });
    expect(plate.palaces[9].heavenStems).toEqual(["wu"]);
    expect(plate.palaces[8].stars).toEqual(["rui", "qin"]);
    expect(plate.palaces[8].heavenStems).toEqual(["ji", "ren"]);
    expect(plate.zhiShiDoor).toBe("xiu");
    expect(plate.zhiShiPalace).toBe(2);
    expect(plate.palaces[2].door).toBe("xiu");
    expect(plate.palaces[7].door).toBe("sheng");
    const deities = Object.fromEntries(PALACE_RING.map((p) => [p, plate.palaces[p].deity]));
    expect(deities).toEqual({ 9: "zhi_fu_deity", 2: "teng_she", 7: "tai_yin", 6: "liu_he", 1: "gou_chen_deity", 8: "zhu_que_deity", 3: "jiu_di", 4: "jiu_tian" });
  });

  it("Yin Ju 9, 甲子 hour: deities run counter-clockwise", () => {
    const base = buildPlate({ dun: "yin", ju: 9, hourIndex: idx("甲子"), config: cfg() });
    expect(base.palaces[9].deity).toBe("zhi_fu_deity");
    expect(base.palaces[4].deity).toBe("teng_she");
    expect(base.palaces[1].deity).toBe("bai_hu");
    expect(base.palaces[6].deity).toBe("xuan_wu");
  });

  it("the deity pair setting swaps slots 4–5 only in its own Dun", () => {
    const pair = (dun: "yang" | "yin", qimen_deity_pair: SchoolConfig["qimen_deity_pair"]) => {
      const at = Object.values(buildPlate({ dun, ju: 9, hourIndex: idx("甲子"), config: cfg({ qimen_deity_pair }) }).palaces).map((p) => p.deity);
      const [tiger, hook] = [["bai_hu", "xuan_wu"], ["gou_chen_deity", "zhu_que_deity"]].map((ds) => ds.every((d) => at.includes(d as never)));
      expect(tiger).toBe(!hook);
      return hook ? "hook" : "tiger";
    };
    expect([pair("yang", "always_bai_hu_xuan_wu"), pair("yin", "always_bai_hu_xuan_wu")]).toEqual(["tiger", "tiger"]);
    expect([pair("yang", "yang_gou_chen_zhu_que"), pair("yin", "yang_gou_chen_zhu_que")]).toEqual(["hook", "tiger"]);
    expect([pair("yang", "yin_gou_chen_zhu_que"), pair("yin", "yin_gou_chen_zhu_que")]).toEqual(["tiger", "hook"]);
  });

  it("lead Yi in palace 5: borrowing options", () => {
    // Yang Ju 1 puts 壬 in palace 5; 甲辰 xun hides 壬.
    const kun = buildPlate({ dun: "yang", ju: 1, hourIndex: idx("甲辰"), config: cfg() });
    expect(kun.leadPalace).toBe(5);
    expect(kun.zhiFuStar).toBe("qin");
    expect(kun.zhiShiDoor).toBe("si_door");
    expect(kun.zhiFuPalace).toBe(2);
    expect(kun.palaces[2].stars).toEqual(["rui", "qin"]);

    const gen = buildPlate({ dun: "yang", ju: 1, hourIndex: idx("甲辰"), config: cfg({ qimen_center_borrow: "gen_8" }) });
    expect(gen.zhiShiDoor).toBe("sheng");
    expect(gen.zhiFuPalace).toBe(8);
    expect(gen.palaces[8].stars).toEqual(["ren_star", "qin"]);

    const byDun = buildPlate({ dun: "yang", ju: 1, hourIndex: idx("甲辰"), config: cfg({ qimen_center_borrow: "by_dun" }) });
    expect(byDun.borrowPalace).toBe(8);

    const borrowed = (dun: "yang" | "yin", qimen_center_borrow: "yang_2_yin_8" | "by_dun") =>
      buildPlate({ dun, ju: 1, hourIndex: idx("甲辰"), config: cfg({ qimen_center_borrow }) }).borrowPalace;
    expect([borrowed("yang", "yang_2_yin_8"), borrowed("yin", "yang_2_yin_8"), borrowed("yang", "by_dun"), borrowed("yin", "by_dun")]).toEqual([2, 8, 8, 2]);
  });
});

describe("Fei Pan", () => {
  it("Yang Ju 1, 乙丑 hour (hand-worked)", () => {
    const plate = buildPlate({ dun: "yang", ju: 1, hourIndex: idx("乙丑"), config: cfg({ qimen_layout: "fei_pan" }) });
    const starAt = Object.fromEntries(PALACES.map((p) => [p, plate.palaces[p].stars[0]]));
    expect(starAt).toEqual({ 9: "peng", 1: "rui", 2: "chong", 3: "fu_star", 4: "qin", 5: "xin_star", 6: "zhu_star", 7: "ren_star", 8: "ying" });
    expect(tianYi(plate)).toEqual({ star: "ying", palace: 8 });
    expect(plate.starFanYin).toBe(true);
    const doorAt = Object.fromEntries(PALACES.map((p) => [p, plate.palaces[p].door]));
    expect(doorAt).toEqual({ 2: "xiu", 3: "si_door", 4: "shang", 5: "du", 6: null, 7: "kai", 8: "jing_fear", 9: "sheng", 1: "jing_view" });
    const deityAt = Object.fromEntries(PALACES.map((p) => [p, plate.palaces[p].deity]));
    expect(deityAt).toEqual({ 9: "zhi_fu_deity", 1: "teng_she", 2: "tai_yin", 3: "liu_he", 4: "gou_chen_deity", 5: "tai_chang", 6: "zhu_que_deity", 7: "jiu_di", 8: "jiu_tian" });
  });

  it("follow_dun flies backward in Yin Dun; always_forward does not", () => {
    const back = buildPlate({ dun: "yin", ju: 9, hourIndex: idx("乙丑"), config: cfg({ qimen_layout: "fei_pan" }) });
    const fwd = buildPlate({ dun: "yin", ju: 9, hourIndex: idx("乙丑"), config: cfg({ qimen_layout: "fei_pan", qimen_fei_pan_direction: "always_forward" }) });
    // Yin Ju 9: 戊 at 9 (L = 9), 乙 at 1 (T = 1). Star home 8 (天任) → fly(1, ±(8 − 9)).
    expect(back.palaces[2].stars).toContain("ren_star");
    expect(fwd.palaces[9].stars).toContain("ren_star");
  });
});

describe("marker bases", () => {
  const hourIndex = idx("庚辰");
  const dayIndex = idx("庚午");

  it("places day Void and day Horse independently of the hour-based plate", () => {
    const plate = buildPlate({ dun: "yin", ju: 8, hourIndex, dayIndex, config: cfg({ qimen_void_basis: "always_day", qimen_horse_basis: "always_day" }) });
    expect(plate.xunShou.hanzi).toBe("甲戌");
    expect(plate.kongWang).toEqual(["xu", "hai"]);
    expect(where(plate.palaces, (p) => p.kongWang)).toEqual([6]);
    expect(plate.horse).toBe("shen");
    expect(plate.horsePalace).toBe(2);
    expect(where(plate.palaces, (p) => p.yiMa)).toEqual([2]);
  });

  it("can mix day Void with hour Horse", () => {
    const plate = buildPlate({ dun: "yin", ju: 8, hourIndex, dayIndex, config: cfg({ qimen_void_basis: "always_day" }) });
    expect(plate.kongWang).toEqual(["xu", "hai"]);
    expect(plate.horse).toBe("yin");
    expect(plate.horsePalace).toBe(8);
  });

  it("requires the day index for day-based markers", () => {
    expect(() => buildPlate({ dun: "yin", ju: 8, hourIndex, config: cfg({ qimen_horse_basis: "always_day" }) })).toThrow("Day pillar index is required");
  });
});

describe("plate invariants (all 1,080 Dun × Ju × hour combinations, both layouts)", () => {
  for (const layout of ["zhuan_pan", "fei_pan"] as const) {
    it(layout, () => {
      for (const dun of ["yang", "yin"] as const) {
        for (let ju = 1; ju <= 9; ju++) {
          for (let h = 0; h < 60; h++) {
            const plate = buildPlate({ dun, ju, hourIndex: h, config: cfg({ qimen_layout: layout }) });
            const stars = PALACES.flatMap((p) => plate.palaces[p].stars).sort();
            const doors = PALACES.map((p) => plate.palaces[p].door).filter(Boolean).sort();
            const heaven = PALACES.flatMap((p) => plate.palaces[p].heavenStems).sort();
            expect(stars).toEqual([...QIMEN_STARS].sort());
            expect(doors).toEqual([...QIMEN_DOORS].sort());
            expect(heaven).toEqual(["bing", "ding", "geng", "gui", "ji", "ren", "wu", "xin", "yi"]);
            expect(plate.palaces[plate.zhiFuPalace].stars).toContain(plate.zhiFuStar);
            expect(plate.palaces[plate.zhiShiPalace].door).toBe(plate.zhiShiDoor);
            expect(where(plate.palaces, (p) => p.deity === "zhi_fu_deity")).toEqual([plate.zhiFuPalace]);
            for (const intent of INTENTS) analyseIntent(plate, intent, h); // every intent resolvable
          }
        }
      }
    });
  }
});

describe("Ju methods", () => {
  const at = (y: number, mo: number, d: number, h: number) =>
    wallToInstant({ year: y, month: mo, day: d, hour: h, minute: 0, second: 0 }, "Asia/Shanghai").epochMs;

  it("Chai Bu: 2026-11-29 (丁未 day, 小雪) → Fu Tou 甲辰, lower Yuan, Yin Ju 2", () => {
    const r = chaiBu({ epochMs: at(2026, 11, 29, 12), zone: "Asia/Shanghai", date: { year: 2026, month: 11, day: 29 }, dayIndex: idx("丁未") });
    expect(r).toMatchObject({ termName: "小雪", dun: "yin", yuan: "lower", ju: 2, isIntercalary: false });
    expect(pillarFromIndex(r.fuTouIndex).hanzi).toBe("甲辰");
  });

  it("Zhi Run: under `unified`, the Ju advances with the day pillar at 23:00", () => {
    const at = (local: string, zi: SchoolConfig["bazi_zi_hour"]) =>
      castQimen({ epochMs: Date.parse(`${local}+08:00`), zone: "Asia/Shanghai", longitude: null, config: cfg({ qimen_ju_method: "zhi_run", bazi_zi_hour: zi }) });
    let changed = 0;
    for (let i = 0; i < 365; i++) {
      const day = (n: number) => new Date(Date.UTC(2026, 0, 1 + n)).toISOString().slice(0, 10);
      const before = at(`${day(i)}T22:30`, "unified");
      const late = at(`${day(i)}T23:30`, "unified");
      const next = at(`${day(i + 1)}T00:30`, "unified");
      expect(late.pillars.day.hanzi).toBe(next.pillars.day.hanzi);
      expect(late.ju).toEqual({ ...next.ju, termIndex: late.ju.termIndex, termName: late.ju.termName });
      // `split` keeps the old day, and so the old Ju, until midnight.
      const split = at(`${day(i)}T23:30`, "split");
      expect([split.ju.dun, split.ju.ju, split.ju.yuan]).toEqual([before.ju.dun, before.ju.ju, before.ju.yuan]);
      if (late.ju.yuan !== before.ju.yuan) changed++;
    }
    expect(changed).toBe(73);
  });
  it("Zhi Run: 15-day blocks, Yuan agrees with Fu Tou, offsets within the rule, 闰 only at 芒种/大雪", () => {
    let prevLabel = -1;
    let blockLen = 0;
    let blocksSeen = 0; // the sweep starts mid-block, so skip the first block's length
    const seenIntercalary = new Set<string>();
    for (let n = 0; n < 3 * 366; n++) {
      const d = new Date(Date.UTC(2023, 0, 1 + n));
      const date = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
      const epochMs = at(date.year, date.month, date.day, 12);
      const p = castQimen({ epochMs, zone: "Asia/Shanghai", longitude: null, config: cfg({ qimen_ju_method: "zhi_run", use_true_solar_time: false }) });
      const r = p.ju;
      const cb = chaiBu({ epochMs, zone: "Asia/Shanghai", date, dayIndex: p.pillars.day.index });
      expect(r.yuan).toBe(cb.yuan);
      if (r.isIntercalary) {
        expect(["芒种", "大雪"]).toContain(r.labelName);
        seenIntercalary.add(`${date.year}-${r.labelName}`);
      }
      const key = r.labelIndex * 2 + (r.isIntercalary ? 1 : 0);
      if (key !== prevLabel) {
        if (blocksSeen++ > 1) expect(blockLen).toBe(15);
        prevLabel = key;
        blockLen = 0;
        if ((r.labelName === "冬至" || r.labelName === "夏至") && !r.isIntercalary) {
          expect(r.zhiRunOffsetDays!).toBeGreaterThanOrEqual(-9);
          expect(r.zhiRunOffsetDays!).toBeLessThanOrEqual(5);
        }
      }
      blockLen++;
    }
    expect(seenIntercalary.size).toBeGreaterThan(0); // a 闰 block occurs within three years
  });
});

describe("castQimen + analyseIntent", () => {
  it.each(["zhuan_pan", "fei_pan"] as const)("lets every intent be both green and red in %s", (qimen_layout) => {
    // Guards against a matter symbol that contradicts the green rule, e.g. a door outside 开休生.
    const seen = new Map(INTENTS.map((i) => [i, new Set<string>()]));
    for (const dun of ["yang", "yin"] as const) for (let ju = 1; ju <= 9; ju++) for (let h = 0; h < 60; h++) {
      const plate = buildPlate({ dun, ju, hourIndex: h, config: cfg({ qimen_layout }) });
      for (const intent of INTENTS) {
        const a = analyseIntent(plate, intent, h);
        seen.get(intent)!.add(a.signal);
        if (a.reasons.includes("kong_wang") !== plate.palaces[a.matterPalace].kongWang) throw new Error(`Void not reflected: ${dun} ${ju} ${h} ${intent}`);
      }
    }
    for (const intent of INTENTS) expect([...seen.get(intent)!].sort(), intent).toEqual(["green", "red"]);
  });
  it("casts a chart for an instant and analyses every intent", () => {
    const epochMs = wallToInstant({ year: 2026, month: 11, day: 29, hour: 14, minute: 30, second: 0 }, "Asia/Singapore").epochMs;
    const chart = castQimen({ epochMs, zone: "Asia/Singapore", longitude: 103.85, config: parseSchoolConfig({}) });
    expect(chart.ju.dun).toBe("yin");
    expect(chart.pillars.hour.hanzi).toBe(pillarFromIndex(chart.plate.hourPillar.index).hanzi);
    for (const intent of INTENTS) {
      const a = analyseIntent(chart.plate, intent, chart.pillars.day.index);
      expect(a.signal === "green").toBe(a.reasons.length === 0);
      if (a.signal === "green") expect(["kai", "xiu", "sheng"]).toContain(chart.plate.palaces[a.matterPalace].door);
    }
  });
});
