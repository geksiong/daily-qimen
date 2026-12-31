/** Plain statement of how a year star reached an animal, for Practitioner mode (DOMAIN §3.6). */
import { YEAR_CYCLE_STARS, extraStarBranches, stemStarBranches, type StarYear, type YearExtraStar, type YearStar, type YearStemStar } from "@/engine/annualStars";
import { THREE_HARMONY } from "@/engine/baziEngine";
import { BRANCHES, BRANCH_INFO, STEM_INFO, type Branch, type Stem } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { personalStarBranches, type PersonalStar } from "@/engine/personalStars";

const zh = (b: Branch) => BRANCH_INFO[b].hanzi;

/** Year stems where the verse and the 食神 rule put 文昌 on different branches (VERIFICATION V2.10). */
const UNSETTLED_WEN_CHANG: readonly Stem[] = ["bing", "ding", "xin"];

export function starRule(star: YearStar, { stem, branch: year }: StarYear): string {
  const step = (YEAR_CYCLE_STARS as readonly string[]).indexOf(star);
  const i = BRANCHES.indexOf(year);
  if (step === 0) return `On the year branch itself, ${zh(year)}. The twelve-star cycle starts here.`;
  if (step > 0) return `${step} ${step === 1 ? "branch" : "branches"} forward from the year branch: ${zh(year)} → ${zh(BRANCHES[(i + step) % 12]!)}.`;

  const at = { ...extraStarBranches(year), ...stemStarBranches(stem) };
  const extra = star as YearExtraStar | YearStemStar;
  const target = zh(at[extra]);
  const stemZh = STEM_INFO[stem].hanzi;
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
    case "tian_ku": return `Starts at 午 in a 子 year and moves back one branch each year: ${zh(year)} year → ${target}.`;
    case "wu_gui": return `Shares the branch of 官符, 4 forward from the year branch: ${zh(year)} → ${target}.`;
    case "ba_zuo": return `Provisional, as sources differ. Shares the branch of 吊客, 10 forward from the year branch: ${zh(year)} → ${target}.`;
    case "lu_xun": return `The 禄 of the year stem: ${stemZh} → ${target}.`;
    case "wen_chang": return `${UNSETTLED_WEN_CHANG.includes(stem) ? "Provisional, as sources differ. " : ""}Set by the year stem: ${stemZh} → ${target}.`;
    case "tian_chu": return `Set by the year stem: ${stemZh} → ${target}.`;
    case "tang_fu": return `Set by the year stem ${stemZh}, 8th counting from its 禄 as 1: ${zh(at.lu_xun)} → ${target}.`;
    case "guo_yin": return `Set by the year stem ${stemZh}, 9th counting from its 禄 as 1: ${zh(at.lu_xun)} → ${target}.`;
    case "fei_ren": return `Provisional, as sources differ. Shares the branch of 唐符, set by the year stem: ${stemZh} → ${target}.`;
  }
}

/** Plain statement of how the natal chart places a personal star (DOMAIN §3.7). */
export function personalStarRule(star: PersonalStar, natal: Pick<Natal, "pillars" | "guiRen">): string {
  const { year, day } = natal.pillars;
  const at = personalStarBranches(natal)[star];
  const to = (b: readonly Branch[] | undefined) => (b ?? []).map(zh).join(", ");
  switch (star) {
    case "gui_ren": return `From the Day Master: ${STEM_INFO[day.stem].hanzi} → ${to(at.day)}.`;
    case "kong_wang": return `The two branches missing from the day pillar's xun: ${day.hanzi} → ${to(at.day)}.`;
    default: return `From the 三合 trio of the year and day branches: year ${zh(year.branch)} → ${to(at.year)}; day ${zh(day.branch)} → ${to(at.day)}.`;
  }
}
