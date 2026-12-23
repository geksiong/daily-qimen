/** Plain statement of how a year star reached an animal, for Practitioner mode (DOMAIN §3.6). */
import { YEAR_CYCLE_STARS, extraStarBranches, type YearCycleStar, type YearExtraStar } from "@/engine/annualStars";
import { THREE_HARMONY } from "@/engine/baziEngine";
import { BRANCHES, BRANCH_INFO, type Branch } from "@/engine/glossary";

const zh = (b: Branch) => BRANCH_INFO[b].hanzi;

export function starRule(star: YearCycleStar | YearExtraStar, year: Branch): string {
  const step = (YEAR_CYCLE_STARS as readonly string[]).indexOf(star);
  const i = BRANCHES.indexOf(year);
  if (step === 0) return `On the year branch itself, ${zh(year)}. The twelve-star cycle starts here.`;
  if (step > 0) return `${step} ${step === 1 ? "branch" : "branches"} forward from the year branch: ${zh(year)} → ${zh(BRANCHES[(i + step) % 12]!)}.`;

  const at = extraStarBranches(year);
  const extra = star as YearExtraStar;
  const target = zh(at[extra]);
  const trio = THREE_HARMONY.find((t) => t.slice(0, 3).includes(year))!.slice(0, 3) as Branch[];
  const trioText = trio.map(zh).join("");
  const seasonStart = Math.floor(((i + 10) % 12) / 3) * 3 + 2;
  const season = [0, 1, 2].map((k) => zh(BRANCHES[(seasonStart + k) % 12]!)).join("");
  switch (extra) {
    case "hong_luan": return `Starts at 卯 in a 子 year and moves back one branch each year: ${zh(year)} year → ${target}.`;
    case "tian_xi": return `Opposite 红鸾: ${zh(at.hong_luan)} → ${target}.`;
    case "yi_ma": return `Opposite the first branch of the year's 三合 trio: ${trioText}, ${zh(trio[0]!)} → ${target}.`;
    case "tao_hua": return `Set by the year's 三合 trio: ${trioText} → ${target}.`;
    case "jiang_xing": return `The middle branch of the year's 三合 trio: ${trioText} → ${target}.`;
    case "hua_gai": return `The last (storage) branch of the year's 三合 trio: ${trioText} → ${target}.`;
    case "gu_chen": return `The branch just after the year's season: ${season} → ${target}.`;
    case "gua_su": return `The branch just before the year's season: ${season} → ${target}.`;
    case "sui_he": return `The year branch's 六合 partner: ${zh(year)} → ${target}.`;
    case "tian_de": return `Shares the branch of 福德, 9 forward from the year branch: ${zh(year)} → ${target}.`;
    case "yue_de": return `Shares the branch of 死符, 5 forward from the year branch: ${zh(year)} → ${target}.`;
    case "zi_wei": return `Shares the branch of 龙德, 7 forward from the year branch: ${zh(year)} → ${target}.`;
    case "jie_sha": return `First of the 三煞, 1 branch after the year's 三合 trio ends: ${trioText} → ${target}.`;
    case "zai_sha": return `Second of the 三煞, 2 branches after the year's 三合 trio ends: ${trioText} → ${target}.`;
    case "sui_sha": return `Third of the 三煞, 3 branches after the year's 三合 trio ends: ${trioText} → ${target}.`;
  }
}
