import { describe, expect, it } from "vitest";
import { YEAR_ADDED_STARS, type YearStar } from "@/engine/annualStars";
import { PERSONAL_STAR_COPY, STAR_COPY } from "../annualForecastCopy";

describe("annual star labels", () => {
  it("follow the main modern source's good and bad lists for 2024 to 2026, except 太岁", () => {
    // Source: VERIFICATION V6.3. Its 2026 chart colours 太岁 as good; the app keeps "take care".
    // 八座 is listed as bad (凶星) in the Chinese 2024 list and the 2025 and 2026 books, though the English 2024 list and the 2026 chart have it as good.
    const good: YearStar[] = [
      "tai_yang", "tai_yin", "long_de", "fu_de", "hong_luan", "tian_xi", "yi_ma", "jiang_xing", "hua_gai", "sui_he", "tian_de", "yue_de",
      "zi_wei", "lu_xun", "wen_chang", "tian_chu", "tang_fu", "guo_yin",
      "san_tai", "tian_jie", "di_jie", "jin_kui", "tian_yi", "yu_tang",
    ];
    for (const [star, { tone }] of Object.entries(STAR_COPY)) if (!(YEAR_ADDED_STARS as readonly string[]).includes(star)) expect(tone, star).toBe(good.includes(star as YearStar) ? "helpful" : "care");
  });

  it("read the added stars as the classical texts do", () => {
    expect(YEAR_ADDED_STARS.map((s) => STAR_COPY[s].tone)).toEqual(["helpful", "helpful", "helpful", "care"]);
  });

  it("are the same for a star from the birth chart", () => {
    for (const star of ["yi_ma", "tao_hua"] as const) expect(PERSONAL_STAR_COPY[star].tone, star).toBe(STAR_COPY[star].tone);
  });
});
