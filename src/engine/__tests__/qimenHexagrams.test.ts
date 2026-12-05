import { describe, expect, it } from "vitest";
import { QIMEN_DOORS, QIMEN_STARS } from "../glossary";
import { qimenHexagram } from "../qimenHexagrams";

describe("Qimen hexagram border", () => {
  it("matches all eight star and door pairs in the reference chart", () => {
    expect(qimenHexagram("chong", "sheng")).toMatchObject({ number: 62, name: "小過", jiaZi: "辛酉" });
    expect(qimenHexagram("fu_star", "shang")).toMatchObject({ number: 42, name: "益", jiaZi: "庚子" });
    expect(qimenHexagram("ying", "du")).toMatchObject({ number: 50, name: "鼎", jiaZi: "戊午" });
    expect(qimenHexagram("ren_star", "xiu")).toMatchObject({ number: 4, name: "蒙", jiaZi: "庚申" });
    expect(qimenHexagram("rui", "jing_view")).toMatchObject({ number: 36, name: "明夷", jiaZi: "辛丑" });
    expect(qimenHexagram("peng", "kai")).toMatchObject({ number: 5, name: "需", jiaZi: "乙巳" });
    expect(qimenHexagram("xin_star", "jing_fear")).toMatchObject({ number: 10, name: "履", jiaZi: "戊辰" });
    expect(qimenHexagram("zhu_star", "si_door")).toMatchObject({ number: 45, name: "萃", jiaZi: "壬戌" });
  });

  it("covers all 64 star and door combinations and leaves the center star undefined", () => {
    const hexagrams = QIMEN_STARS.filter((star) => star !== "qin").flatMap((star) =>
      QIMEN_DOORS.map((door) => qimenHexagram(star, door)!));
    expect(new Set(hexagrams.map((hexagram) => hexagram.number)).size).toBe(64);
    expect(hexagrams.every((hexagram) => hexagram.name && hexagram.jiaZi && hexagram.glyph)).toBe(true);
    expect(qimenHexagram("qin", "sheng")).toBeNull();
    expect(qimenHexagram("chong", null)).toBeNull();
  });
});
