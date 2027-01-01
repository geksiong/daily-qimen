import { describe, expect, it } from "vitest";
import { dateAction } from "@/content/dateActions";
import { EXCLUSION_PLAIN } from "@/content/dateAnswerCopy";
import { findDates, SCORES } from "@/engine/dateFinder";
import { INTENTS } from "@/engine/intents";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { dateAnswer } from "../dateAnswer";

describe("dateAnswer", () => {
  it("is plain and rates the day and its time separately", () => {
    for (const intent of INTENTS) {
      const r = findDates({
        start: { year: 2026, month: 12, day: 24 }, days: 30, intent, daytimeOnly: true,
        natal: { dayBranch: "wu_branch", yearBranch: "mao", favourable: ["wood", "metal", "water"], guiRen: ["chou", "wei"] },
        place: { zone: "Asia/Singapore", longitude: 103.85, config: DEFAULT_SCHOOL_CONFIG, dayStart: "zi_2300" },
      });
      for (const d of [...r.top, ...r.others]) {
        const a = dateAnswer(d, intent);
        expect(a.goodDay).toBe(d.dayScore > 0);
        expect(a.strongTime).toBe(d.windows[0]!.score >= SCORES.windowHuangDaoAndQimen);
        expect(a.why).toHaveLength(d.reasons.length + 1);
        for (const w of a.why) { expect(w.zh.length, w.text).toBeGreaterThan(0); for (const t of w.zh) expect(t).toMatch(/^\p{Script=Han}+( \p{Script=Han}+)*$/u); }
        const text = [a.headline, dateAction(d.officer, intent) ?? "", ...a.why.map((w) => w.text), ...Object.values(EXCLUSION_PLAIN)].join(" ");
        expect(text).not.toMatch(/\p{Script=Han}|qimen|palace|yellow path|officer|nobleman|undefined|null/iu);
      }
    }
  });
});
