/** Plain statement of how a year star reached an animal, for Practitioner mode (DOMAIN §3.6). */
import { YEAR_ADDED_STARS, YEAR_CYCLE_STARS, YEAR_FURTHER_STARS, addedStarBranches, extraStarBranches, furtherStarBranches, stemStarBranches, type StarYear, type YearAddedStar, type YearExtraStar, type YearFurtherStar, type YearStar, type YearStemStar } from "@/engine/annualStars";
import { THREE_HARMONY } from "@/engine/baziEngine";
import { BRANCHES, BRANCH_INFO, STEM_INFO, type Branch, type Stem } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { personalStarBranches, type PersonalStar } from "@/engine/personalStars";

const zh = (b: Branch) => BRANCH_INFO[b].hanzi;

/** Year stems where the verse and the 食神 rule put 文昌 on different branches (VERIFICATION V2.10). */
const UNSETTLED_WEN_CHANG: readonly Stem[] = ["bing", "ding", "xin"];

/** How each further star is placed. Those set by the year stem are in `BY_STEM`. */
const FURTHER_RULE: Record<YearFurtherStar, string> = {
  jian_feng: "On the year branch itself, with 太岁",
  san_xing: "The branch the year branch punishes (刑)",
  tian_kong: "Share the branch of 太阳, 1 forward from the year branch",
  di_ci: "Share the branch of 丧门, 2 forward from the year branch",
  guan_suo: "Share the branch of 太阴, 3 forward from the year branch",
  san_tai: "Shares the branch of 官符, 4 forward from the year branch",
  bao_bai: "Share the branch of 龙德, 7 forward from the year branch",
  tian_xiong: "Shares the branch of 白虎, 8 forward from the year branch",
  juan_she: "Share the branch of 福德, 9 forward from the year branch",
  mo_yue: "Shares the branch of 病符, 11 forward from the year branch",
  xue_ren: "Start at 戌 in a 子 year and move back one branch each year",
  tian_jie: "Starts at 戌 in a 子 year and moves back one branch each year",
  di_jie: "One branch for each pair of years: 子丑 未, 寅卯 申, 辰巳 酉, 午未 戌, 申酉 亥, 戌亥 午",
  pi_tou: "Starts at 辰 in a 子 year and moves back one branch each year",
  da_sha: "From the 大煞 (飞廉) table by year branch",
  po_sui: "巳 in 子午卯酉 years, 酉 in 寅申巳亥 years, 丑 in 辰戌丑未 years",
  huang_fan: "From the table in 卷568, by year branch",
  yue_sha: "Opposite the storage branch of the year's 三合 trio",
  pan_an: "1 branch after the middle of the year's 三合 trio",
  zhi_bei: "The first branch of the year's 三合 trio",
  wang_shen: "1 branch before the middle of the year's 三合 trio",
  jin_kui: "With 将星, the middle branch of the year's 三合 trio",
  yang_ren: "Provisional, as sources differ. 1 branch after the 禄 of the year stem",
  tian_yi: "The day 贵人 (昼贵) of the year stem",
  yu_tang: "Provisional, as sources differ. The night 贵人 (夜贵) of the year stem",
};
const BY_STEM: readonly YearFurtherStar[] = ["yang_ren", "tian_yi", "yu_tang"];

const ADDED_RULE: Record<YearAddedStar, string> = {
  jin_yu: "2 branches after the 禄 of the year stem",
  yue_kong: "Shares the branch of 岁破, opposite the year branch",
  tai_ji: "Set by the year stem",
  liu_xia: "Set by the year stem",
};

export function starRule(star: YearStar, { stem, branch: year }: StarYear): string {
  const step = (YEAR_CYCLE_STARS as readonly string[]).indexOf(star);
  const i = BRANCHES.indexOf(year);
  if (step === 0) return `On the year branch itself, ${zh(year)}. The twelve-star cycle starts here.`;
  if (step > 0) return `${step} ${step === 1 ? "branch" : "branches"} forward from the year branch: ${zh(year)} → ${zh(BRANCHES[(i + step) % 12]!)}.`;

  if ((YEAR_FURTHER_STARS as readonly string[]).includes(star)) {
    const s = star as YearFurtherStar;
    return `${FURTHER_RULE[s]}: ${BY_STEM.includes(s) ? STEM_INFO[stem].hanzi : zh(year)} → ${zh(furtherStarBranches({ stem, branch: year })[s])}.`;
  }
  if ((YEAR_ADDED_STARS as readonly string[]).includes(star)) {
    const s = star as YearAddedStar, to = addedStarBranches({ stem, branch: year })[s].map(zh).join(", ");
    return `${s === "liu_xia" && stem === "xin" ? "Provisional, as texts differ. " : ""}${ADDED_RULE[s]}: ${s === "yue_kong" ? zh(year) : STEM_INFO[stem].hanzi} → ${to}.`;
  }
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
