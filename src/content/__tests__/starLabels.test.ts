import { describe, expect, it } from "vitest";
import type { YearStar } from "@/engine/annualStars";
import { PERSONAL_STAR_COPY, STAR_COPY } from "../annualForecastCopy";

describe("annual star labels", () => {
  it("follow the main modern source's good and bad lists for 2024 and 2026, except 太岁", () => {
    // VERIFICATION V6.3. Its 2026 chart colours 太岁 as good; the app keeps "take care".
    const good: YearStar[] = [
      "tai_yang", "tai_yin", "long_de", "fu_de", "hong_luan", "tian_xi", "yi_ma", "jiang_xing", "hua_gai", "sui_he", "tian_de", "yue_de",
      "zi_wei", "ba_zuo", "lu_xun", "wen_chang", "tian_chu", "tang_fu", "guo_yin",
    ];
    for (const [star, { tone }] of Object.entries(STAR_COPY)) expect(tone, star).toBe(good.includes(star as YearStar) ? "helpful" : "care");
  });

  it("are the same for a star from the birth chart", () => {
    for (const star of ["yi_ma", "tao_hua"] as const) expect(PERSONAL_STAR_COPY[star].tone, star).toBe(STAR_COPY[star].tone);
  });
});
