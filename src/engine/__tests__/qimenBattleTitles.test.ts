import { describe, expect, it } from "vitest";
import { STEMS, STEM_INFO } from "../glossary";
import { battleTitle } from "../qimenBattleTitles";

const plateStems = STEMS.filter((stem) => stem !== "jia");
const stemOf = (hanzi: string) => plateStems.find((stem) => STEM_INFO[stem].hanzi === hanzi)!;

/** Transcribed from sample charts: heaven stem, earth stem, title (without 战) for palaces 4 9 2 / 3 5 7 / 8 1 6. */
const SAMPLES = [
  ["moment 1", "丁己斥 乙丁谋 壬乙教 己戊寡 庚庚不 辛壬败 戊癸势 癸丙正 丙辛步"],
  ["moment 3", "己辛避 丁乙计 癸己泽 乙庚主 壬壬谷 戊丁客 辛丙导 庚戊穷 丙癸危"],
  ["moment 4", "乙丁谋 辛庚罚 己壬声 戊癸势 丙丙轻 癸戊爱 壬己后 庚辛天 丁乙计"],
  ["moment 5", "戊戊和 癸癸害 丙丙轻 乙乙信 己己缓 辛辛守 壬壬谷 丁丁间 庚庚不"],
  ["moment 6", "己庚虚 庚丙争 丙戊赏 丁己斥 辛辛守 戊癸势 乙丁谋 壬乙教 癸壬养"],
  ["moment 7", "辛乙昼 丙壬粮 乙丁谋 癸丙正 戊戊和 壬庚畏 己辛避 庚癸围 丁己斥"],
] as const;

describe("battle titles", () => {
  it.each(SAMPLES)("matches every title in %s", (_sample, cells) => {
    const readings = cells.split(" ");
    expect(readings).toHaveLength(9);
    for (const [heaven, earth, name] of readings) {
      expect(`${heaven}${earth}${battleTitle(stemOf(heaven), stemOf(earth))?.hanzi}`).toBe(`${heaven}${earth}${name}战`);
    }
  });

  it("gives each of the 38 sampled pairs its own chapter", () => {
    const titles = plateStems.flatMap((heaven) => plateStems.map((earth) => battleTitle(heaven, earth))).filter((t) => t !== null);
    expect(titles).toHaveLength(38);
    expect(new Set(titles.map((t) => t.chapter)).size).toBe(38);
    expect(new Set(titles.map((t) => t.hanzi)).size).toBe(38);
  });

  it("stays blank for unseen pairs and missing heaven stems", () => {
    expect(battleTitle("yi", "bing")).toBeNull();
    expect(battleTitle(undefined, "yi")).toBeNull();
  });
});
