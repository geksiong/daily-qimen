/**
 * BaZi analysis, almanac, resolver and direction tests.
 * Expected values are hand-worked from DOMAIN §3, §5–7 (spec conformance), or cross-checked with tyme4ts.
 */
import { describe, expect, it } from "vitest";
import { HeavenStem, LunarYear, SixtyCycle } from "tyme4ts";
import {
  analyseNatal, elementWeights, evaluateTransformations, findInteractions, structureOf, tenGodOf, transitRelation, yongShen,
  type NatalPillars,
} from "../baziEngine";
import { resolveBanner, baziSignal, BANNER_STATES, type Signal } from "../conflictResolver";
import { optimalDirection } from "../direction";
import { STEMS, TEN_GODS } from "../glossary";
import { INTENTS } from "../intents";
import { analyseIntent, buildPlate } from "../qimenEngine";
import { DEFAULT_SCHOOL_CONFIG, type SchoolConfig } from "../schoolConfig";
import { wallToInstant } from "../solarTime";
import { annualCenter, dayAlmanac, fiveYellowPalace, officerGreen, tongShuSignal } from "../tongShuEngine";
import { luckCycles, pillarFromIndex } from "../tymeAdapter";

const P = (hanzi: string) => pillarFromIndex(SixtyCycle.fromName(hanzi).getIndex());
const natal = (y: string, m: string, d: string, h: string | null): NatalPillars => ({ year: P(y), month: P(m), day: P(d), hour: h ? P(h) : null });
const cfg = (over: Partial<SchoolConfig> = {}): SchoolConfig => ({ ...DEFAULT_SCHOOL_CONFIG, qimen_void_basis: "hour", qimen_horse_basis: "hour", ...over });

/** B01: 2000-01-01 12:00 Beijing → 己卯 丙子 戊午 戊午 (Day Master 戊 earth). */
const B01 = natal("己卯", "丙子", "戊午", "戊午");

describe("Ten Gods", () => {
  it("match tyme4ts for all 100 stem pairs", () => {
    for (const a of STEMS) for (const b of STEMS) {
      const lib = HeavenStem.fromIndex(STEMS.indexOf(a)).getTenStar(HeavenStem.fromIndex(STEMS.indexOf(b))).getIndex();
      expect(tenGodOf(a, b)).toBe(TEN_GODS[lib]);
    }
  });
  it("describe the transit relation", () => {
    expect(transitRelation("wu", "bing")).toEqual({ relation: "nourishes", tenGod: "pian_yin" });
    expect(transitRelation("wu", "jia")).toEqual({ relation: "pressures", tenGod: "qi_sha" });
  });
});

describe("BaZi strength & Yong Shen (B01, hand-worked)", () => {
  // Stems (DM excluded): 己 earth 1, 丙 fire 1, 戊 earth 1.
  // Branches: 卯 乙 wood 1 | 子 (month ×2) 癸 water 2 | 午 丁 fire 1 + 己 earth .5 | 午 again.
  // earth 3, fire 3, wood 1, water 2, metal 0 → support (earth+fire) 6 / 9 = 0.667 → strong.
  it("weights and strength", () => {
    expect(elementWeights(B01)).toEqual({ wood: 1, fire: 3, earth: 3, metal: 0, water: 2 });
    const y = yongShen(B01, cfg());
    expect(y.ratio).toBeCloseTo(6 / 9);
    expect(y.strength).toBe("strong");
  });
  it("strength method: companion ≥ resource → officer (wood) primary", () => {
    const y = yongShen(B01, cfg());
    expect(y.primary).toBe("wood");
    expect(y.favourable).toEqual(["wood", "metal", "water"]);
    expect(y.unfavourable).toEqual(["fire", "earth"]);
  });
  it("tiao_hou: winter month → fire first, water removed", () => {
    const y = yongShen(B01, cfg({ bazi_yong_shen_method: "tiao_hou" }));
    expect(y.primary).toBe("fire");
    expect(y.favourable).toEqual(["fire", "wood", "metal"]);
  });
  it("ge_ju: 子 month, 癸 not exposed → 正财 structure → officer, output", () => {
    expect(structureOf(B01)).toBe("zheng_cai");
    const y = yongShen(B01, cfg({ bazi_yong_shen_method: "ge_ju" }));
    expect(y.structure).toBe("zheng_cai");
    expect(y.favourable).toEqual(["wood", "metal"]);
  });
  it("manual", () => {
    const y = yongShen(B01, cfg({ bazi_yong_shen_method: "manual", bazi_manual_favourable: ["water", "metal"] }));
    expect(y.primary).toBe("water");
    expect(y.unfavourable).toEqual(["wood", "fire", "earth"]);
  });
  it("unknown hour: three pillars only", () => {
    expect(elementWeights({ ...B01, hour: null })).toEqual({ wood: 1, fire: 2, earth: 1.5, metal: 0, water: 2 });
  });
});

describe("interactions", () => {
  it("B01: 子午 clashes, 子卯 punishment, 午午 self-punishment", () => {
    const types = analyseNatal(B01, cfg()).interactions.map((i) => `${i.type}${i.punishment ? `:${i.punishment}` : ""}`).sort();
    expect(types).toEqual(["punishment:self", "punishment:uncivil", "six_clash", "six_clash"]);
  });
  it("half and full three-harmony, directional trio", () => {
    const refs = ["甲申", "丙子", "戊辰"].map((h, i) => ({ key: `k${i}`, pillar: P(h) }));
    const th = findInteractions(refs).find((i) => i.type === "three_harmony");
    expect(th).toMatchObject({ element: "water", partial: false });
    const half = findInteractions(refs.slice(0, 2)).find((i) => i.type === "three_harmony");
    expect(half).toMatchObject({ element: "water", partial: true });
    const dir = findInteractions(["丙寅", "丁卯", "戊辰"].map((h, i) => ({ key: `d${i}`, pillar: P(h) })));
    expect(dir.find((i) => i.type === "directional")?.element).toBe("wood");
  });
});

describe("transformations (evaluate)", () => {
  it("year–month stem combination 甲己 transforms with an earth-supporting month branch", () => {
    const p = natal("甲子", "己巳", "丙午", null); // 巳 (fire) produces earth
    expect(evaluateTransformations(p)).toContainEqual({ type: "stem_combo", slots: ["year", "month"], element: "earth" });
    expect(elementWeights(p, evaluateTransformations(p)).wood).toBe(0);
  });
  it("adjacent 子丑 six combination transforms; a clash on 丑 breaks it", () => {
    expect(evaluateTransformations(natal("甲子", "乙丑", "丙寅", null))).toContainEqual({ type: "six_combo", slots: ["year", "month"], element: "earth" });
    expect(evaluateTransformations(natal("甲子", "乙丑", "丁未", null)).filter((t) => t.type === "six_combo")).toEqual([]);
  });
  it("B01 has nothing to transform", () => {
    expect(evaluateTransformations(B01)).toEqual([]);
  });
});

describe("luck cycles", () => {
  it("B01 male: backward from 丙子 month, first pillar 乙亥, starts after 8y 2m 11d", () => {
    const l = luckCycles(wallToInstant({ year: 2000, month: 1, day: 1, hour: 12, minute: 0, second: 0 }, "Asia/Shanghai").epochMs, "M");
    expect(l.forward).toBe(false);
    expect(l.pillars.slice(0, 3).map((p) => p.pillar.hanzi)).toEqual(["乙亥", "甲戌", "癸酉"]);
    expect(l.startOffset).toEqual({ years: 8, months: 2, days: 11 });
    expect(l.pillars[0]!.startYear).toBe(2008);
  });
});

describe("almanac", () => {
  it("2026-11-29 Singapore: 成, 明堂 黄道; San Sha W (未 day); annual Five Yellow S (2026 center 1)", () => {
    const a = dayAlmanac({ year: 2026, month: 11, day: 29 }, "Asia/Singapore", cfg());
    expect(a).toMatchObject({ officer: "cheng", twelveGod: "ming_tang", huangDao: true, siJue: false, siLi: false, suiPo: false, sanSha: [7] });
    expect(a.dayPillar.hanzi).toBe("丁未");
    expect(a.fiveYellow.annual).toBe(9);
    expect(a.excludedPalaces).toEqual([7, 9]);
  });
  it("Si Jue on the day before 立春; Si Li on the day before 冬至", () => {
    expect(dayAlmanac({ year: 2024, month: 2, day: 3 }, "Asia/Shanghai", cfg()).siJue).toBe(true);
    expect(dayAlmanac({ year: 2024, month: 2, day: 4 }, "Asia/Shanghai", cfg()).siJue).toBe(false);
    expect(dayAlmanac({ year: 2024, month: 12, day: 20 }, "Asia/Shanghai", cfg()).siLi).toBe(true);
  });
  it("annual Five Yellow follows Li Chun, not 1 January", () => {
    // 2024-01-20 is still the 2023 Li Chun year: center 4 → Five Yellow NW (6).
    expect(dayAlmanac({ year: 2024, month: 1, day: 20 }, "Asia/Shanghai", cfg()).fiveYellow.annual).toBe(6);
    expect(dayAlmanac({ year: 2024, month: 3, day: 1 }, "Asia/Shanghai", cfg()).fiveYellow.annual).toBe(7);
  });
  it("annual center formula matches tyme4ts LunarYear", () => {
    for (let y = 1950; y < 2060; y++) expect(annualCenter(y)).toBe(LunarYear.fromYear(y).getNineStar().getIndex() + 1);
    expect(fiveYellowPalace(5)).toBeNull();
  });
  it("San Sha and Five Yellow bases change the excluded palaces", () => {
    const both = dayAlmanac({ year: 2026, month: 11, day: 29 }, "Asia/Singapore", cfg({ san_sha_basis: "year_and_day" }));
    expect(both.sanSha.sort()).toEqual([1, 7]); // year 午 → N, day 未 → W
  });
  it("Tong Shu signal modes", () => {
    const a = dayAlmanac({ year: 2026, month: 11, day: 29 }, "Asia/Singapore", cfg());
    expect(tongShuSignal(a, "general", cfg())).toBe("green");
    expect(tongShuSignal({ ...a, huangDao: false }, "general", cfg({ tong_shu_day_signal: "both" }))).toBe("red");
    expect(tongShuSignal({ ...a, siLi: true }, "general", cfg())).toBe("red");
    expect(officerGreen("po", "release")).toBe(true);
    expect(officerGreen("po", "career")).toBe(false);
    expect(officerGreen("jian", "career")).toBe(true); // favoured overrides the verse
  });
});

describe("conflict resolver", () => {
  const s: Signal[] = ["green", "red"];
  it("covers all 8 combinations", () => {
    const states = new Set<string>();
    for (const t of s) for (const b of s) for (const q of s) {
      states.add(resolveBanner({ tongShu: t, bazi: b, qimen: q, intent: "general", officer: "cheng", isFixedDeadline: false }).state);
    }
    expect(states.size).toBe(8);
    for (const st of states) expect(BANNER_STATES).toContain(st);
  });
  it("fixed deadline variants and release override", () => {
    const r = (o: Partial<Parameters<typeof resolveBanner>[0]>) =>
      resolveBanner({ tongShu: "red", bazi: "red", qimen: "red", intent: "general", officer: "cheng", isFixedDeadline: false, ...o }).state;
    expect(r({ isFixedDeadline: true })).toBe("hard_stop_fixed");
    expect(r({ tongShu: "green", isFixedDeadline: true })).toBe("personal_veto_fixed");
    expect(r({ intent: "release", officer: "po" })).toBe("constructive_release");
    expect(r({ intent: "career", officer: "po" })).toBe("hard_stop");
  });
  it("await_window reports the next green Shi Chen", () => {
    const res = resolveBanner({
      tongShu: "green", bazi: "green", qimen: "red", intent: "general", officer: "cheng", isFixedDeadline: false,
      laterQimen: [{ branch: "shen", signal: "red" }, { branch: "you", signal: "green" }],
    });
    expect(res).toEqual({ state: "await_window", nextGreenShiChen: "you" });
  });
  it("BaZi signal: clash with natal day branch is red; favourable stem softens punishment/harm", () => {
    expect(baziSignal({ dayBranch: "wu_branch", yearBranch: "mao" }, P("甲子"), []).reasons).toEqual(["clash_day_branch"]);
    expect(baziSignal({ dayBranch: "wu_branch", yearBranch: "mao" }, P("丙午"), []).reasons).toEqual(["punish_or_harm_with_unfavourable_stem"]);
    expect(baziSignal({ dayBranch: "wu_branch", yearBranch: "mao" }, P("丙午"), ["fire"]).signal).toBe("green");
  });
});

describe("direction", () => {
  it("never points at an excluded or void palace, and backs onto the opposite palace", () => {
    for (let h = 0; h < 60; h++) {
      const plate = buildPlate({ dun: "yang", ju: 1, hourIndex: h, config: cfg() });
      for (const intent of INTENTS) {
        const a = analyseIntent(plate, intent, h);
        const d = optimalDirection(plate, a, [7, 9]);
        if (!d) continue;
        expect([7, 9]).not.toContain(d.facing);
        expect(plate.palaces[d.facing].kongWang).toBe(false);
        expect(d.facing + d.backing).toBe(10);
        if (a.signal === "green" && ![7, 9].includes(a.matterPalace) && !plate.palaces[a.matterPalace].kongWang) {
          expect(d).toMatchObject({ facing: a.matterPalace, reason: "matter_palace" });
        }
      }
    }
  });
});
