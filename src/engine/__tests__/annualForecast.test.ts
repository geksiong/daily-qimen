import { describe, expect, it } from "vitest";
import { annualForecast, baziYearAt, forecastExport, isFanYin, judge, liChunOf, luckIndexAt, luckStartOf, taiSuiRelations, yearPillarOf } from "../annualForecast";
import { easeNote } from "@/content/annualForecastCopy";
import { analyseNatal, findInteractions, type PillarRef } from "../baziEngine";
import { BRANCHES, type Element } from "../glossary";
import { computeNatal } from "../natal";
import type { Natal } from "../natal";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { computePillars, pillarFromIndex, type LuckPillar } from "../tymeAdapter";

/** B01: 己卯 丙子 戊午 戊午; favourable wood, metal, water. */
const birth = { date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: null, luckDirectionBasis: "M" as const };
const natal = computeNatal(birth, DEFAULT_SCHOOL_CONFIG);
const pillarsAt = (epochMs: number) =>
  computePillars({ epochMs, zone: "UTC", longitude: null, timeKnown: true, config: { use_true_solar_time: false, bazi_zi_hour: "split" } });

describe("BaZi year", () => {
  it("changes at Li Chun, not 1 January", () => {
    expect(baziYearAt(Date.UTC(2027, 0, 15))).toBe(2026);
    expect(baziYearAt(liChunOf(2027) - 1000)).toBe(2026);
    expect(baziYearAt(liChunOf(2027))).toBe(2027);
    expect(yearPillarOf(2027).hanzi).toBe("丁未");
  });
});

describe("Tai Sui", () => {
  const all = (year: "wu_branch" | "wei") => Object.fromEntries(BRANCHES.map((b) => [b, taiSuiRelations(b, year)]).filter(([, r]) => r!.length));
  it("matches the usual lists for Horse and Goat years", () => {
    expect(all("wu_branch")).toEqual({ zi: ["chong"], chou: ["hai"], mao: ["po"], wu_branch: ["zhi", "xing"] });
    expect(all("wei")).toEqual({ zi: ["hai"], chou: ["chong", "xing"], wei: ["zhi"], xu: ["xing", "po"] });
  });
});

describe("annual forecast", () => {
  it("year and month pillars agree with the four-pillar engine", () => {
    for (const y of [1984, 2024, 2026, 2027, 2031]) {
      const f = annualForecast(natal, y);
      expect(f.months).toHaveLength(12);
      f.months.forEach((m, i) => {
        for (const ms of [m.startEpochMs + 1000, m.endEpochMs - 1000]) {
          const p = pillarsAt(ms);
          expect(p.year.hanzi).toBe(f.pillar.hanzi);
          expect(p.month.hanzi).toBe(m.pillar.hanzi);
        }
        expect(m.endEpochMs).toBe(f.months[i + 1]?.startEpochMs ?? f.endEpochMs);
      });
    }
  });

  it("2027 for B01: fire over earth, both unfavourable", () => {
    const f = annualForecast(natal, 2027);
    expect(f.stemTenGod).toBe("zheng_yin");
    expect(f.hidden[0]).toMatchObject({ stem: "ji", tenGod: "jie_cai" });
    expect(f.reasons.slice(0, 2)).toMatchObject([{ rule: "stem", element: "fire", favourable: false }, { rule: "branch", element: "earth", favourable: false }]);
    expect(f.outlook).toBe("challenging");
    expect(f.taiSui).toEqual([]);
    expect(f.stars).toEqual({ cycle: "bai_hu", extras: ["jiang_xing", "tian_xiong", "xue_ren", "tian_jie", "da_sha", "jin_kui"], added: ["tai_ji"] }); // Rabbit in a Goat year
    expect(forecastExport(f).annual_stars).toEqual({ main: "bai_hu", others: ["jiang_xing", "tian_xiong", "xue_ren", "tian_jie", "da_sha", "jin_kui"], added: ["tai_ji"] });
    expect(f.interactions.every((i) => i.members.some((m) => m.key === "transit.year"))).toBe(true);
    // 未 pairs with 午 (day and hour) and harms 子 (month).
    expect(f.interactions.filter((i) => i.type === "six_combo").map((i) => i.members[0]!.key)).toEqual(["natal.day", "natal.hour"]);
    expect(f.interactions.some((i) => i.type === "six_harm" && i.members[0]!.key === "natal.month")).toBe(true);
  });

  it("flags full opposition to the day pillar", () => {
    const f = annualForecast(natal, 2032); // 壬子 against day 戊午
    expect(f.special).toContainEqual({ type: "fan_yin", slot: "day" });
    expect(f.reasons).toContainEqual({ rule: "opposes_day", effect: 0 }); // strong Day Master
  });

  it("flags a repeated pillar", () => {
    expect(annualForecast(natal, 2038).special).toEqual(expect.arrayContaining([{ type: "fu_yin", slot: "day" }, { type: "fu_yin", slot: "hour" }]));
  });

  it("notes a year that shares only the luck pillar's animal", () => {
    const f = annualForecast(natal, 2018); // 戊戌 under 甲戌
    expect([f.pillar.hanzi, f.luck?.pillar.hanzi]).toEqual(["戊戌", "甲戌"]);
    expect(f.repeatsLuckBranch).toBe(true);
    expect(forecastExport(f).repeats_luck_branch).toBe(true);
    expect(annualForecast(natal, 2019).repeatsLuckBranch).toBe(false);
  });

  it("leaves a full luck-pillar match to 岁运并临", () => {
    const base = annualForecast(natal, 2018);
    const luck = { ...natal.luck, pillars: natal.luck.pillars.map((p) => (p.pillar.index === base.luck!.pillar.index ? { ...p, pillar: base.pillar } : p)) };
    const f = annualForecast({ ...natal, luck }, 2018);
    expect(f.special).toContainEqual({ type: "sui_yun_bing_lin" });
    expect(f.repeatsLuckBranch).toBe(false);
  });

  it("fan yin needs both a clash and stem control", () => {
    const P = (i: number) => pillarFromIndex(i);
    expect(isFanYin(P(0), P(6))).toBe(true); // 甲子 庚午
    expect(isFanYin(P(0), P(30))).toBe(false); // 甲子 甲午
    expect(isFanYin(P(0), P(1))).toBe(false);
  });

  it("places luck-pillar changes in the right year", () => {
    const at = luckStartOf(natal.luck, 1);
    expect(luckIndexAt(natal.luck, at - 1)).toBe(0);
    expect(luckIndexAt(natal.luck, at)).toBe(1);
    expect(luckIndexAt(natal.luck, natal.birthEpochMs)).toBe(-1);
    const f = annualForecast(natal, baziYearAt(at));
    expect(f.luckChange).toMatchObject({ atEpochMs: at, from: natal.luck.pillars[0], to: natal.luck.pillars[1] });
    expect(annualForecast(natal, f.year + 1).luckChange).toBeNull();
  });

  it("exports compact, readable JSON", () => {
    const x = forecastExport(annualForecast(natal, 2027));
    expect(x).toMatchObject({ year: 2027, pillar: "丁未", outlook: "challenging" });
    expect(x.start_utc).toMatch(/^2027-02-0[34]T/);
    expect(x.interactions).toContain("six_harm: natal.month + transit.year");
    expect(x.months.map((m) => m.pillar).slice(0, 2)).toEqual(["壬寅", "癸卯"]);
  });

  it("works without a birth time", () => {
    const f = annualForecast(computeNatal({ ...birth, time: null }, DEFAULT_SCHOOL_CONFIG), 2027);
    expect(JSON.stringify(f.interactions)).not.toContain("natal.hour");
  });
});

describe("outlook principles (DOMAIN §3.5)", () => {
  const P = (hanzi: string) => Array.from({ length: 60 }, (_, i) => pillarFromIndex(i)).find((p) => p.hanzi === hanzi)!;
  /** Judge `transit` against year/month/day/hour pillars with a chosen favourable set. */
  const run = (pillars: string, transit: string, favourable: Element[], o: { luck?: string; month?: boolean } = {}) => {
    const [year, month, day, hour] = pillars.split(" ").map(P);
    const np = { year: year!, month: month!, day: day!, hour: hour! };
    const analysis = analyseNatal(np, { bazi_yong_shen_method: "manual", bazi_manual_favourable: favourable, bazi_transformations: "display_only" });
    const luck = o.luck ? ({ pillar: P(o.luck) } as LuckPillar) : null;
    const context: PillarRef[] = [...Object.entries(np).map(([k, pillar]) => ({ key: `natal.${k}`, pillar })), ...(luck ? [{ key: "transit.luck", pillar: luck.pillar }] : [])];
    const self = { key: o.month ? "transit.month" : "transit.year", pillar: P(transit) };
    const j = judge(self, { pillars: np, analysis } as Natal, context, findInteractions([...context, self]), luck);
    return { ...j, get: (rule: string) => j.reasons.find((r) => r.rule === rule), strength: analysis.yongShen.strength };
  };

  it("stem leads: agreement is firm, disagreement is mixed with the stem's lean", () => {
    const c = "戊辰 戊辰 戊辰 戊辰";
    expect(run(c, "甲寅", ["wood"])).toMatchObject({ lean: null, outlook: "supportive" });
    expect(run(c, "甲寅", ["fire"])).toMatchObject({ lean: null, outlook: "challenging" });
    expect(run(c, "丙寅", ["fire"])).toMatchObject({ lean: "supportive", outlook: "mixed" });
    expect(run(c, "丙寅", ["wood"])).toMatchObject({ lean: "challenging", outlook: "mixed" });
  });
  it("合绊 and 虚浮: a tied or rootless stem has little effect", () => {
    expect(run("己丑 丙子 庚申 丙子", "甲申", ["wood"]).get("stem")).toMatchObject({ limit: "bound", boundTo: ["natal.year"], effect: 0 });
    expect(run("庚申 庚辰 甲子 庚午", "己卯", ["earth"]).get("stem")).toMatchObject({ limit: null }); // only the Day Master combines
    expect(run("庚子 庚申 庚子 庚子", "丙子", ["fire"]).get("stem")).toMatchObject({ limit: "unrooted", effect: 0 });
  });
  it("a full trio turns the branch to its element", () => {
    expect(run("戊子 壬子 戊辰 壬子", "庚申", ["metal"]).get("branch")).toMatchObject({ element: "water", group: "three_harmony", effect: -1 });
  });
  it("冲: removing an unfavourable element helps, a favourable one hurts", () => {
    const weakFire = "壬子 壬子 庚午 庚辰"; // water and metal far outweigh fire
    expect(run(weakFire, "戊子", ["earth"]).get("clash")).toMatchObject({ targets: ["day"], result: "removes", effect: 1 });
    expect(run(weakFire, "戊子", ["fire"]).get("clash")).toMatchObject({ result: "removes", effect: -1 });
  });
  it("岁运相战: hurts when the favourable stem is overpowered, unless eased", () => {
    // Year 丙 controls luck 庚. No earth or water stem outside the Day Master to ease it.
    const c = "甲寅 丙寅 甲寅 丙寅";
    expect(run(c, "丙午", ["metal"], { luck: "庚午" }).get("luck_conflict")).toMatchObject({ controller: "year", favoured: "controlled", eased: null, effect: -1 });
    expect(run(c, "丙午", ["fire"], { luck: "庚午" }).get("luck_conflict")).toMatchObject({ favoured: "controller", effect: 1 });
    expect(run(c, "丙午", ["fire", "metal"], { luck: "庚午" }).get("luck_conflict")).toMatchObject({ favoured: null, effect: 0 });
    expect(run(c, "丙子", ["metal"], { luck: "庚申" }).get("luck_conflict")).toMatchObject({ eased: "seated", effect: 0 });
    for (const month of ["戊寅", "壬寅"]) expect(run(`甲寅 ${month} 甲寅 丙寅`, "丙午", ["metal"], { luck: "庚午" }).get("luck_conflict")).toMatchObject({ eased: "mediated", effect: 0 });
  });
  it("岁运相战: a favourable luck stem does not subdue the year, and combining or months do not count", () => {
    const c = "甲寅 丙寅 甲寅 丙寅";
    expect(run(c, "庚午", ["fire"], { luck: "丙午" }).get("luck_conflict")).toMatchObject({ eased: "weak", effect: 0 }); // rootless year stem
    expect(run(c, "庚申", ["fire"], { luck: "丙午" }).get("luck_conflict")).toMatchObject({ controller: "luck", favoured: "controller", eased: null, effect: 0 });
    expect(run(c, "庚申", ["metal"], { luck: "丙午" }).get("luck_conflict")).toMatchObject({ controller: "luck", favoured: "controlled", effect: -1 });
    expect(run(c, "丙午", ["metal"], { luck: "辛未" }).get("luck_conflict")).toBeUndefined(); // 丙辛 combine
    expect(run(c, "丙午", ["metal"], { luck: "庚午", month: true }).get("luck_conflict")).toBeUndefined();
  });
  it("贪合忘冲 is noted but never changes the clash", () => {
    const plain = run("壬子 壬子 庚午 庚辰", "戊子", ["earth"]).get("clash");
    const paired = run("壬子 壬子 庚午 庚辰", "戊子", ["earth"], { luck: "乙丑" }).get("clash");
    expect(plain).toMatchObject({ easedBy: [], effect: 1 });
    expect(paired).toMatchObject({ easedBy: [{ by: "luck", pairsWith: "transit" }], effect: 1 }); // 丑 pairs with 子
    expect(run("己未 壬子 庚午 庚辰", "戊子", ["earth"]).get("clash")).toMatchObject({ easedBy: [{ by: "year", pairsWith: "target" }] }); // 未 pairs with 午
  });
  it("贪合忘冲 tells the birth-year pillar from the passing year", () => {
    const f = annualForecast(natal, 2024); // 辰 clashes the 戌 luck pillar, which pairs with the birth year's 卯
    const clash = f.reasons.find((r) => r.rule === "clash")!;
    expect(clash.easedBy).toEqual([{ by: "year", pairsWith: "target" }]);
    expect(easeNote(clash.easedBy, "year")).toContain("because your year pillar pairs with the clashed branch");
    const months = [2024, 2025, 2026, 2027].flatMap((y) => annualForecast(natal, y).months.flatMap((m) => m.reasons));
    const fromYear = months.flatMap((r) => (r.rule === "clash" ? r.easedBy : [])).filter((e) => e.by === "transit_year");
    expect(fromYear.length).toBeGreaterThan(0);
    expect(easeNote(fromYear, "month")).toContain("the year");
  });
  it("冲: a weak clash provokes an unfavourable element and leaves a favourable one unharmed", () => {
    const strongFire = "丙寅 甲午 丙午 甲午";
    expect(run(strongFire, "戊子", ["water"]).get("clash")).toMatchObject({ result: "provokes", effect: -1 });
    expect(run(strongFire, "戊子", ["fire"]).get("clash")).toMatchObject({ result: "provokes", effect: 0 });
  });
  it("辰戌丑未 clashes are light", () => {
    expect(run("戊辰 戊午 戊戌 戊午", "庚辰", ["metal"]).get("clash")).toMatchObject({ result: "storage", effect: 0 });
  });
  it("日犯岁君 only bites a weak Yang Day Master with nothing to ease it", () => {
    const weak = "丙午 戊戌 甲午 戊辰";
    expect(run(weak, "戊申", ["water", "wood"]).strength).toBe("weak");
    expect(run(weak, "戊申", ["water", "wood"]).get("offends_year")).toMatchObject({ excuse: null, effect: -1 });
    expect(run(weak, "戊申", ["water", "wood"], { luck: "庚子" }).get("offends_year")).toMatchObject({ excuse: "rescued", effect: 0 });
    expect(run(weak, "戊申", ["earth"]).get("offends_year")).toMatchObject({ excuse: "favourable" });
    expect(run(weak, "戊申", ["water"], { month: true }).get("offends_year")).toBeUndefined();
    expect(run(weak, "庚申", ["water"]).get("pressed_by_year")).toMatchObject({ effect: 0 });
  });
  it("大运 lifts or weighs on the year, and a divided pillar does neither", () => {
    const c = "戊辰 戊午 戊戌 戊午";
    const effect = (luck: string) => run(c, "丙申", ["metal", "water"], { luck }).get("luck")?.effect;
    expect([effect("壬子"), effect("丙午"), effect("丙子")]).toEqual([1, -1, 0]);
  });
  it("岁运并临 is harsh only with 七杀 or 羊刃", () => {
    const c = "戊辰 戊午 戊戌 戊午";
    expect(run(c, "甲申", ["metal"], { luck: "甲申" }).get("year_equals_luck")).toMatchObject({ harsh: true });
    expect(run(c, "壬申", ["metal"], { luck: "壬申" }).get("year_equals_luck")).toMatchObject({ harsh: false });
  });
  it("never collapses into one or two outlooks across many charts", () => {
    const n = { supportive: 0, mixed: 0, challenging: 0 }, m = { ...n };
    for (let i = 0; i < 60; i++) {
      const x = computeNatal({ ...birth, date: `${1950 + i}-${String(1 + (i * 5) % 12).padStart(2, "0")}-${String(1 + (i * 7) % 28).padStart(2, "0")}` }, DEFAULT_SCHOOL_CONFIG);
      for (let y = 2020; y < 2032; y++) { const f = annualForecast(x, y); n[f.outlook]++; f.months.forEach((k) => m[k.outlook]++); }
    }
    for (const c of [n, m]) for (const v of Object.values(c)) expect(v / (c.supportive + c.mixed + c.challenging)).toBeGreaterThan(0.05);
  });
});
