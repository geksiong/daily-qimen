import { describe, expect, it } from "vitest";
import { PALACES } from "@/engine/qimenCommon";
import { castQimenYear } from "@/engine/qimenYear";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { qimenYearAnswer } from "../qimenYearAnswer";

describe("qimenYearAnswer", () => {
  it("is plain in every year, palace and layout", () => {
    for (const qimen_layout of ["zhuan_pan", "fei_pan"] as const) for (let y = 1984; y <= 2043; y++) {
      const { plate } = castQimenYear(y, { ...DEFAULT_SCHOOL_CONFIG, qimen_layout });
      for (const p of PALACES) {
        const a = qimenYearAnswer(plate, p);
        expect(a.directions.length).toBeGreaterThanOrEqual(2);
        const c = plate.palaces[p];
        expect(a.you!.cautions).toHaveLength([c.kongWang, c.menPo, c.jiXing.length > 0].filter(Boolean).length);
        expect(JSON.stringify(Object.values(a)).replace(/"[a-z]+":/gi, "")).not.toMatch(/\p{Script=Han}|qimen|palace|\bdoor|\bstem|\bvoid|oppress|punish|undefined/iu);
      }
    }
  });
  it("names 2026's directions, and leaves out the person without a birth chart", () => {
    const a = qimenYearAnswer(castQimenYear(2026, { ...DEFAULT_SCHOOL_CONFIG }).plate, null);
    expect(a.directions.map((d) => d.direction)).toEqual(["South-west", "West", "North-west"]);
    expect(a.directions.map((d) => d.notes.length)).toEqual([0, 1, 0]);
    expect([a.you, a.overall]).toEqual([null, null]);
  });
});
