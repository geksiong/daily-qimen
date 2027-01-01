import { describe, expect, it } from "vitest";
import { INTENTS } from "@/engine/intents";
import { analyseIntent, castQimen } from "@/engine/qimenEngine";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import type { PalaceNumber } from "@/engine/glossary";
import { palaceDetail } from "../palaceDetail";
import { qimenAnswer } from "../qimenAnswer";
import { qimenEvidence } from "../todayEvidence";

const layouts = ["zhuan_pan", "fei_pan"] as const;
const charts = layouts.flatMap((qimen_layout) => Array.from({ length: 90 }, (_, i) => castQimen({
  epochMs: Date.UTC(2026, 0, 1, 1) + i * 97 * 3_600_000, zone: "Asia/Singapore", longitude: null, config: { ...DEFAULT_SCHOOL_CONFIG, qimen_layout },
})));

describe("qimenAnswer", () => {
  it("is plain, agrees with the engine and never argues against medical care", () => {
    for (const c of charts) for (const intent of INTENTS) {
      const a = analyseIntent(c.plate, intent, c.pillars.day.index), x = qimenAnswer(a, c.pillars.hour.stem);
      expect(x.good).toBe(a.signal === "green");
      expect(x.why.filter((w) => w.mark === "no")).toHaveLength(a.reasons.length);
      expect([x.headline, x.do, x.avoid, ...x.why.map((w) => w.text)].join(" ")).not.toMatch(/\p{Script=Han}|qimen|palace|\bdoor|\bstem|\bhost|\bguest|undefined|null/iu);
      for (const w of x.why) { expect(w.zh).toHaveLength(1); expect(w.zh[0]).toMatch(/^\p{Script=Han}+( \p{Script=Han}+)*$/u); }
      if (intent === "medical") expect(x.avoid).toBe("Putting off care you need.");
    }
  });
  it("lists counted evidence that matches the signal", () => {
    for (const c of charts) for (const intent of INTENTS) {
      const a = analyseIntent(c.plate, intent, c.pillars.day.index);
      const counted = qimenEvidence(c.plate, a, c.pillars.hour.stem, "reading").filter((r) => r.weight === "reading");
      expect(counted.some((r) => r.effect < 0) ? "red" : "green").toBe(a.signal);
    }
  });
});

describe("palaceDetail", () => {
  it("describes every palace, and every condition on it, for both layouts and chart kinds", () => {
    for (const c of charts) for (const source of ["moment", "birth"] as const) for (let p = 1 as PalaceNumber; p <= 9; p++) {
      const d = palaceDetail(c, p, source), cell = c.plate.palaces[p], marks = d.marks.map((m) => m.english);
      expect([d.title, ...[...d.core, ...d.marks, ...d.extras].flatMap((f) => [f.hanzi, f.english, f.text])].join(" ")).not.toMatch(/undefined|null|NaN|\.\./);
      expect(marks.includes("Void")).toBe(cell.kongWang);
      expect(marks.includes("Travelling Horse")).toBe(cell.yiMa);
      expect(marks.includes("Door oppression")).toBe(cell.menPo);
      expect(marks.includes("Punishment strike")).toBe(cell.jiXing.length > 0);
    }
  });
});
