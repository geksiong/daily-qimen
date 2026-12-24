/** Rows marked as counted must explain the app's reading exactly. */
import { describe, expect, it } from "vitest";
import { INTENTS } from "@/engine/intents";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { buildToday } from "@/engine/today";
import { todayEvidence } from "../todayEvidence";

const natal = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: 116.4, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
const start = Date.UTC(2026, 10, 1, 6, 30);

describe("todayEvidence", () => {
  it.each(["officer_verse", "twelve_god", "both"] as const)("explains every signal and the hour mark (%s)", (basis) => {
    const config = { ...DEFAULT_SCHOOL_CONFIG, tong_shu_day_signal: basis };
    const seen = new Set<string>();
    for (const intent of INTENTS) for (let d = 0; d < 30; d++) {
      const m = buildToday({ epochMs: start + d * 86_400_000, natal, config, zone: "Asia/Singapore", longitude: 103.85, intent, isFixedDeadline: false, dayStart: "zi_2300" });
      const rows = todayEvidence(m, natal, intent, config);
      expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
      for (const r of rows) { expect(r.finding).not.toMatch(/undefined|null/); seen.add(r.weight); }
      const signal = (group: string, weights: string[]) => {
        const counted = rows.filter((r) => r.group === group && weights.includes(r.weight));
        return counted.length === 0 ? null : counted.some((r) => r.effect < 0) ? "red" : "green";
      };
      expect(signal("qimen", ["reading", "hour"])).toBe(m.signals.qimen);
      const hourPoints = rows.filter((r) => r.group === "hour" && r.weight === "hour" && r.effect > 0).length + Number(m.signals.qimen === "green");
      expect(m.selected.colour).toBe(hourPoints === 3 ? "green" : hourPoints === 2 ? "amber" : "red");
      if (m.resolution.state === "constructive_release") {
        expect(rows.filter((r) => r.weight === "reading").map((r) => r.id)).toEqual(["officer"]);
      } else {
        expect(signal("almanac", ["reading"])).toBe(m.signals.tongShu);
        expect(signal("chart", ["reading"])).toBe(m.signals.bazi);
      }
    }
    expect([...seen].sort()).toEqual(["debated", "hour", "reading", "reference"]);
  });
});
