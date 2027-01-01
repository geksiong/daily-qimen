import { EarthBranch, HeavenStem } from "tyme4ts";
import { describe, expect, it } from "vitest";
import { LIFE_STAGE_INFO } from "@/content/lifeStageCopy";
import { BRANCHES, BRANCH_INFO, STEMS, STEM_INFO } from "../glossary";
import { LIFE_STAGES, lifeStageOf, sharedLifeStageOf } from "../lifeStages";
import { computeNatal } from "../natal";
import { relativeGods, relativesOf } from "../relatives";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";

describe("twelve life stages", () => {
  it("agrees with tyme4ts for every stem and branch", () => {
    for (const s of STEMS) for (const b of BRANCHES)
      expect(LIFE_STAGE_INFO[lifeStageOf(s, b)].hanzi, `${s} ${b}`).toBe(HeavenStem.fromName(STEM_INFO[s].hanzi).getTerrain(EarthBranch.fromName(BRANCH_INFO[b].hanzi)).getName());
  });
  it("gives each stem every stage once, in both schools", () => {
    for (const s of STEMS) for (const of of [lifeStageOf, sharedLifeStageOf]) expect(new Set(BRANCHES.map((b) => of(s, b))).size).toBe(LIFE_STAGES.length);
  });
  it("reads yin stems with their yang partner in the other school", () => {
    expect(sharedLifeStageOf("yi", "hai")).toBe("chang_sheng");
    expect(lifeStageOf("yi", "hai")).toBe("si");
    expect(sharedLifeStageOf("bing", "yin")).toBe(lifeStageOf("bing", "yin"));
  });
});

describe("six relations", () => {
  const chart = (basis: "M" | "F", time: string | null = "12:00") => computeNatal({ date: "1986-08-20", time, zone: "Asia/Singapore", longitude: null, luckDirectionBasis: basis }, DEFAULT_SCHOOL_CONFIG); // 丙寅 丙申 丙申 甲午
  const of = (n: ReturnType<typeof chart>, r: string) => relativesOf(n).find((x) => x.relative === r)!;
  it("differs between the male and female calculation only for partner and children", () => {
    for (const r of ["father", "mother", "siblings"] as const) expect(relativeGods(r, "M")).toEqual(relativeGods(r, "F"));
    expect(relativeGods("partner", "M").gods).toEqual(["zheng_cai"]);
    expect(relativeGods("partner", "F").gods).toEqual(["zheng_guan"]);
    expect(relativeGods("children", "F").gods).toEqual(["shi_shen", "shang_guan"]);
  });
  it("finds open and hidden stars, and a stand-in only when the main star is absent", () => {
    const m = chart("M"), f = chart("F");
    expect(of(m, "father")).toMatchObject({ gods: ["pian_cai"], standIn: false, open: [], hidden: ["month", "day"] }); // 庚 in 申
    expect(of(m, "siblings").open).toEqual(["year", "month"]); // 丙
    expect(of(m, "mother")).toMatchObject({ gods: ["pian_yin"], standIn: true, open: ["hour"], hidden: ["year"] }); // no 乙; 甲 in the hour and 寅
    expect(of(m, "partner")).toMatchObject({ gods: ["pian_cai"], standIn: true });
    expect(of(f, "partner")).toMatchObject({ gods: ["qi_sha"], standIn: true }); // 壬 in 申
  });
  it("leaves out the hour when the birth time is unknown", () => {
    for (const r of relativesOf(chart("M", null))) expect([...r.open, ...r.hidden]).not.toContain("hour");
  });
});
