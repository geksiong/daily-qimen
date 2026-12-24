import { describe, expect, it } from "vitest";
import { DEFAULT_SCHOOL_CONFIG, parseSchoolConfig } from "@/engine/schoolConfig";
import { configChip, formatOffsetBadge } from "../format";

describe("format", () => {
  it("formats the offset badge", () => {
    expect(formatOffsetBadge(-18.4)).toBe("−18 min");
    expect(formatOffsetBadge(0.2)).toBe("±0 min");
    expect(formatOffsetBadge(7.6)).toBe("+8 min");
  });
  it("renders the config chip", () => {
    expect(configChip(DEFAULT_SCHOOL_CONFIG)).toBe("转盘 · 置闰 · 寄坤");
    expect(configChip(parseSchoolConfig({ qimen_void_basis: "hour", qimen_horse_basis: "hour" }))).toBe("转盘 · 置闰 · 寄坤 · 时空 · 时马");
  });
});
