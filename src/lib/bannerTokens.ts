/**
 * Tokens for the banner copy (UI_UX §2). Each phrase states the reason the engine actually found,
 * so the banner never names a clash, officer or door that did not decide the signal.
 */
import { branchesHarm, branchesPunish } from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENT_INFO, QIMEN_DOOR_INFO, STEM_INFO, TWELVE_GOD_INFO } from "@/engine/glossary";
import type { Intent } from "@/engine/intents";
import type { Natal } from "@/engine/natal";
import type { SchoolConfig } from "@/engine/schoolConfig";
import type { TodayModel } from "@/engine/today";
import { officerGreen } from "@/engine/tongShuEngine";
import { FORMATION_LABEL, formatRange, shiChenHanzi, tok } from "./format";

const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** What made the almanac signal green or red, under the profile's `tong_shu_day_signal` setting. */
function almanacReason({ almanac: a, signals }: TodayModel, intent: Intent, basis: SchoolConfig["tong_shu_day_signal"]): string {
  const god = TWELVE_GOD_INFO[a.twelveGod];
  const checks = [
    ...(basis === "twelve_god" ? [] : [{ ok: officerGreen(a.officer, intent), text: `${tok.officer(a.officer)} officer` }]),
    ...(basis === "officer_verse" ? [] : [{ ok: a.huangDao, text: `${god.hanzi} ${god.pinyin}, ${a.huangDao ? "黄道 Yellow Path" : "黑道 Black Path"}` }]),
  ];
  if (signals.tongShu === "green") return list(checks.map((c) => c.text));
  return list([
    ...(a.siJue ? ["四绝 Four Extinctions"] : []),
    ...(a.siLi ? ["四离 Four Separations"] : []),
    ...checks.filter((c) => !c.ok).map((c) => c.text),
  ]);
}

/** Why today's pillar is or is not a problem for the natal chart. */
function natalReason({ almanac, signals }: TodayModel, natal: Natal): string {
  const { stem, branch, hanzi } = almanac.dayPillar;
  const day = natal.pillars.day.branch;
  const today = tok.branch(branch);
  if (signals.bazi === "red") {
    return list(signals.baziReasons.map((r) => {
      if (r === "clash_day_branch") return `${today} clashes with your day branch ${tok.branch(day)} (日冲)`;
      if (r === "clash_year_branch") return `${today} clashes with your year branch ${tok.branch(natal.pillars.year.branch)}`;
      const how = [...(branchesPunish(branch, day) ? ["punishes (刑)"] : []), ...(branchesHarm(branch, day) ? ["harms (害)"] : [])].join(" and ");
      return `${today} ${how} your day branch ${tok.branch(day)} under an unfavourable ${STEM_INFO[stem].hanzi} stem`;
    }));
  }
  const favourable = natal.analysis.yongShen.favourable;
  const elements = [...new Set([STEM_INFO[stem].element, BRANCH_INFO[branch].element])].filter((e) => favourable.includes(e));
  const support = [
    ...(elements.length ? [`${hanzi} brings favourable ${list(elements.map((e) => ELEMENT_INFO[e].english))}`] : []),
    ...(natal.guiRen.includes(branch) ? [`${today} is your 贵人 Nobleman`] : []),
  ];
  return support.length ? list(support) : `${hanzi} brings no clash, though no particular support`;
}

/** What made the selected hour's Qimen signal green or red. */
function hourReason({ selected, chart }: TodayModel): string {
  const q = selected.qimen;
  const door = chart.plate.palaces[q.matterPalace].door;
  const where = `matter palace ${tok.palace(q.matterPalace)}`;
  if (q.signal === "green") return `${tok.door(door)}, one of the 三吉门, in ${where}`;
  return `${where}: ${list(q.reasons.map((r) =>
    r === "no_door" ? "no door"
    : r === "not_san_ji_men" ? `${door ? QIMEN_DOOR_INFO[door].hanzi : "the door"} is not one of the 三吉门`
    : `${FORMATION_LABEL[r].hanzi} ${FORMATION_LABEL[r].english}`))}`;
}

export function bannerTokens(model: TodayModel, natal: Natal, intent: Intent, config: Pick<SchoolConfig, "tong_shu_day_signal">, zone: string): Record<string, string> {
  const range = (w: { startEpochMs: number; endEpochMs: number }) => formatRange(w.startEpochMs, w.endEpochMs, zone);
  const now = model.selected.window;
  const best = model.best && model.hours[model.best.index]!.window;
  const qualifiers = [...(model.best?.strength === "usable" ? ["usable, not strong"] : []), ...(model.best?.outside ? [`${model.best.outside}; no good daytime window is left`] : [])];
  return {
    almanac: almanacReason(model, intent, config.tong_shu_day_signal),
    natal: natalReason(model, natal),
    hour: hourReason(model),
    officer: tok.officer(model.almanac.officer),
    shiChen: `${shiChenHanzi(now.branch, now.part)} ${range(now)}`,
    bestWindow: best ? `${shiChenHanzi(best.branch, best.part)} ${range(best)}${qualifiers.length ? ` (${qualifiers.join("; ")})` : ""}` : "none",
  };
}
