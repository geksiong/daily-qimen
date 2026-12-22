/** The practitioner banner must only state reasons the engine found. */
import { describe, expect, it } from "vitest";
import { bannerCopy, fillTokens } from "@/content/bannerCopy";
import { BANNER_STATES } from "@/engine/conflictResolver";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { wallToInstant } from "@/engine/solarTime";
import { buildToday } from "@/engine/today";
import { bannerTokens } from "../bannerTokens";

const BASES = ["officer_verse", "twelve_god", "both"] as const;
const zone = "Asia/Singapore";
const natal = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: 116.4, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);

describe("bannerTokens", () => {
  // One test per basis keeps each well inside the time limit on slow CI machines.
  it.each(BASES)("fills every token and names a clash, punishment or harm only when it was found (%s)", (basis) => {
    const seen = new Set<string>();
    for (const intent of ["general", "contract", "release"] as const) for (let day = 1; day <= 60; day++) {
      const config = { ...DEFAULT_SCHOOL_CONFIG, tong_shu_day_signal: basis };
      const epochMs = wallToInstant({ year: 2026, month: 11, day: 1, hour: 14, minute: 30, second: 0 }, zone).epochMs + (day - 1) * 86_400_000;
      const m = buildToday({ epochMs, natal, config, zone, longitude: 103.85, intent, isFixedDeadline: false, dayStart: "zi_2300" });
      const t = bannerTokens(m, natal, intent, config, zone);
      for (const v of Object.values(t)) expect(v).toMatch(/\S/);
      expect(t.almanac).not.toBe("");
      const r = m.signals.baziReasons;
      r.forEach((x) => seen.add(x));
      expect(t.natal!.includes("日冲")).toBe(r.includes("clash_day_branch"));
      expect(t.natal!.includes("your year branch")).toBe(r.includes("clash_year_branch"));
      expect(/刑|害/.test(t.natal!)).toBe(r.includes("punish_or_harm_with_unfavourable_stem"));
      expect(t.hour!.includes("one of the 三吉门, in")).toBe(m.signals.qimen === "green");
      for (const mode of ["advisor", "practitioner"] as const) expect(fillTokens(bannerCopy(m.resolution.state)[mode].body, t)).not.toMatch(/[{}]/);
    }
    expect(seen.size).toBe(3);
  });
  it("leaves fixed claims about the reasons out of the practitioner copy", () => {
    for (const s of BANNER_STATES) {
      const c = bannerCopy(s).practitioner;
      expect(`${c.title} ${c.body}`).not.toMatch(/Ri Chong|Yong Shen|Gui Ren/);
    }
  });
});
