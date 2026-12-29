import { describe, expect, it } from "vitest";
import { qimenSteps } from "../qimenSteps";

const text = (dun: "yang" | "yin", ju: number, hour: number) => Object.fromEntries(qimenSteps(dun, ju, hour).steps.map((s) => [s.id, s.text.join(" ")]));

describe("Qimen steps", () => {
  it("tells the worked example: Yang Dun Ju 1, 乙丑 hour", () => {
    const { steps } = qimenSteps("yang", 1, 1), t = text("yang", 1, 1);
    expect(steps.map((s) => s.focus)).toEqual([[1], [1], [9], [2], [9], [6]]);
    expect(t.earth).toContain("戊 1, 己 2, 庚 3, 辛 4, 壬 5, 癸 6, 丁 7, 丙 8, 乙 9.");
    expect(t.lead).toContain("甲子 xun, whose 甲 hides behind 戊");
    expect(t.stars).toContain("天蓬 moves there from 1. That is 4 steps clockwise");
    expect(t.stars).toContain("反吟");
    expect(t.doors).toContain("休门 counts 1 palace forward from 1 in number order and reaches 2.");
    expect(t.deities).toContain("腾蛇 2, 太阴 7, 六合 6, 勾陈 1, 朱雀 8, 九地 3, 九天 4.");
    expect(t.markers).toContain("palace 6 is Void");
  });
  it("explains 甲 hours, Yin Dun and the borrowed centre", () => {
    const jia = text("yin", 9, 0);
    expect(jia.earth).toContain("backward: 戊 9, 己 8");
    expect(jia.stars).toContain("伏吟");
    expect(jia.doors).toContain("no hours have passed");
    // Yang Ju 5: 戊, the lead of the 甲子 xun, is in the centre.
    expect(text("yang", 5, 1).lead).toContain("天禽, is Zhi Fu (值符). The centre has no door, so it borrows palace 2: 死门");
  });
  it("names the palaces the engine used, for every Dun, Ju and hour", () => {
    for (const dun of ["yang", "yin"] as const) for (let ju = 1; ju <= 9; ju++) for (let h = 0; h < 60; h++) {
      const { plate, steps } = qimenSteps(dun, ju, h);
      const [, , stars, doors, deities] = steps;
      expect(plate.palaces[stars!.focus[0]!].stars).toContain(plate.zhiFuStar);
      expect(plate.palaces[doors!.focus[0]!].door).toBe(plate.zhiShiDoor);
      expect(plate.palaces[deities!.focus[0]!].deity).toBe("zhi_fu_deity");
      expect(steps.flatMap((s) => s.text).join(" ")).not.toMatch(/undefined|NaN|null/);
    }
  });
});
