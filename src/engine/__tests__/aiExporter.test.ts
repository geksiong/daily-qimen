import { describe, expect, it } from "vitest";
import { buildPayload, buildPrompt } from "../aiExporter";
import { computeNatal } from "../natal";
import { DEFAULT_SCHOOL_CONFIG } from "../schoolConfig";
import { castQimen } from "../qimenEngine";

const natal = computeNatal({ date: "2000-01-01", time: "12:00", zone: "Asia/Shanghai", longitude: 116.4, luckDirectionBasis: "M" }, DEFAULT_SCHOOL_CONFIG);
const ctx = {
  screen: "qimen" as const, intent: "career" as const, generatedAtUtc: "2026-11-29T00:00:00Z", config: DEFAULT_SCHOOL_CONFIG,
  location: { city: "Singapore", tz: "Asia/Singapore", tstOffsetMinutes: -53.4 },
  profile: { name: "Real Name", birth: { date: "2000-01-01", time: "12:00", tz: "Asia/Shanghai", lat: 39.9, lng: 116.4 }, natal },
  extra: { qimen: { chart: castQimen({ epochMs: Date.UTC(2026, 10, 29, 6), zone: "Asia/Singapore", longitude: 103.85, config: DEFAULT_SCHOOL_CONFIG }) } },
};

describe("Copy for AI", () => {
  it("redacts the name and omits raw birth data by default", () => {
    const p = buildPayload(ctx, { redactName: true, includeBirthData: false });
    const s = JSON.stringify(p);
    expect(s).not.toContain("Real Name");
    expect(s).not.toContain("39.9");
    expect(p.profile.label).toBe("Profile A");
    expect(p.profile.pillars.day?.hanzi).toBe("戊午");
    expect(p.profile.day_master).toMatchObject({ stem: "wu", strength: "strong" });
  });
  it("includes them when asked", () => {
    const p = buildPayload(ctx, { redactName: false, includeBirthData: true });
    expect(p.profile.label).toBe("Real Name");
    expect(p.profile).toHaveProperty("birth.lat", 39.9);
  });
  it("compacts pillars inside screen data and wraps the payload in the strict prompt", () => {
    const p = buildPayload(ctx, { redactName: true, includeBirthData: false }) as unknown as { qimen: { chart: { pillars: { hour: unknown } } } };
    expect(p.qimen.chart.pillars.hour).toEqual(expect.objectContaining({ hanzi: expect.any(String), stem_element: expect.any(String) }));
    const prompt = buildPrompt("Will it work?", p);
    expect(prompt).toContain("Do NOT recalculate");
    expect(prompt).toContain("Will it work?");
    expect(prompt).toContain('"engine_version"');
  });
});
