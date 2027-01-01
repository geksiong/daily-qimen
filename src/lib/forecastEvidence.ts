/**
 * The evidence behind a year or one of its months, for Practitioner (UI_UX §3.4): what decides the outlook, then contacts, then stars.
 * Every row says whether the app counted it. The counted rows are exactly the outlook's own reasons (DOMAIN §3.5).
 */
import { DEBATED_COPY, easeNote, PERSONAL_STAR_COPY, SPECIAL_COPY, STAR_COPY, TAI_SUI_COPY } from "@/content/annualForecastCopy";
import { INTERACTION_TEXT, POSITIVE_INTERACTIONS, SLOT_LABEL } from "@/content/interactionCopy";
import { luckIndexAt, type AnnualForecast, type OutlookReason, type TransitReading } from "@/engine/annualForecast";
import { SLOTS } from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import { allStars } from "@/engine/annualStars";
import { AREA_STARS, LIFE_AREAS, type AreaStar, type LifeArea } from "@/engine/lifeAreas";
import type { Natal } from "@/engine/natal";
import { personalStarsAt } from "@/engine/personalStars";
import type { LuckPillar } from "@/engine/tymeAdapter";
import { reasonText, refName } from "./forecastText";
import { personalStarRule, starRule } from "./starRule";
import type { EvidenceRow } from "./todayEvidence";

export const FORECAST_GROUPS = [
  { id: "outlook", hanzi: "断岁", english: "What decides the outlook" },
  { id: "contacts", hanzi: "刑冲合会", english: "Other contacts" },
  { id: "stars", hanzi: "神煞", english: "Stars" },
] as const;
export interface ForecastRow extends EvidenceRow<(typeof FORECAST_GROUPS)[number]["id"]> { areas: LifeArea[] }

const RULE_NAME: Record<OutlookReason["rule"], string> = {
  stem: "Stem", branch: "Branch", clash: "Clash", luck_conflict: "Decade against year", offends_year: "Day Master offends the year",
  pressed_by_year: "Year presses the Day Master", opposes_day: "Opposes the day pillar", year_equals_luck: "Year repeats the luck pillar", luck: "Luck pillar",
};

/** The luck pillar behind the year, or behind one month of it, which can differ in a year when the luck pillar changes. */
export const luckInEffect = (f: AnnualForecast, natal: Natal, month: TransitReading | null): LuckPillar | null =>
  month ? natal.luck.pillars[luckIndexAt(natal.luck, (month.startEpochMs + month.endEpochMs) / 2)] ?? null : f.luck;

/** `month` null reads the year itself. Areas of life are read for the year only (DOMAIN §3.9). */
export function forecastEvidence(f: AnnualForecast, natal: Natal, month: TransitReading | null): ForecastRow[] {
  const r: TransitReading = month ?? f;
  const unit = month ? "month" : "year", self = `transit.${unit}`;
  const rows: ForecastRow[] = [];
  const add = (row: Omit<ForecastRow, "palaces" | "areas"> & { areas?: LifeArea[] }) => rows.push({ palaces: [], ...row, areas: month ? [] : row.areas ?? [] });
  const slotAreas = (keys: readonly string[]): LifeArea[] => [...(keys.includes("natal.month") ? ["work" as const] : []), ...(keys.includes("natal.day") ? ["relationships" as const] : [])];
  const godAreas = (from: "stem" | "branch") => f.areas.filter((a) => a.reasons.some((x) => x.type === "ten_god" && x.from === from)).map((a) => a.area);

  // ── Outlook ──
  const lead = r.reasons.find((x) => x.rule === "branch")!;
  const group = r.interactions.find((i) => i.type === lead.group && !i.partial);
  for (const reason of r.reasons) {
    const [hanzi, text] = reasonText(reason, unit);
    const god = reason.rule === "stem" ? TEN_GOD_INFO[r.stemTenGod] : reason.rule === "branch" ? TEN_GOD_INFO[r.hidden[0]!.tenGod] : null;
    const glyph = reason.rule === "stem" ? STEM_INFO[r.pillar.stem].hanzi : BRANCH_INFO[r.pillar.branch].hanzi;
    const pillars = ((): string[] => {
      switch (reason.rule) {
        case "stem": return [self, ...reason.boundTo];
        case "branch": return group ? group.members.map((m) => m.key) : [self];
        case "clash": return [self, ...reason.targets.map((t) => (t === "luck" ? "transit.luck" : `natal.${t}`))];
        case "luck": return ["transit.luck"];
        case "luck_conflict": case "year_equals_luck": return ["transit.luck", self];
        default: return [self, "natal.day"];
      }
    })();
    add({
      id: reason.rule, group: "outlook", hanzi, english: RULE_NAME[reason.rule], finding: god ? `${glyph} is your ${god.hanzi} ${god.english}. ${text}` : text,
      effect: reason.effect, weight: "reading", pillars: [...new Set(pillars)],
      areas: reason.rule === "stem" || reason.rule === "branch" ? godAreas(reason.rule) : reason.rule === "clash" ? slotAreas(pillars) : [],
    });
    if (reason.rule === "clash" && reason.easedBy.length) {
      add({ id: "clash_eased", group: "outlook", hanzi: "贪合忘冲", english: "Combination eases the clash", finding: easeNote(reason.easedBy, unit), effect: 0, weight: "debated", pillars: [...new Set([...pillars, ...reason.easedBy.map((e) => (e.by === "luck" ? "transit.luck" : e.by === "transit_year" ? "transit.year" : `natal.${e.by}`))])], areas: slotAreas(pillars) });
    }
  }
  if (!month && f.luckChange) add({
    id: "luck_change", group: "outlook", hanzi: "交运", english: "Luck pillar change", effect: 0, weight: "reference", pillars: ["transit.luck"],
    finding: `${f.luckChange.from ? `${f.luckChange.from.pillar.hanzi} gives way to` : "The first luck pillar begins:"} ${f.luckChange.to.pillar.hanzi} during the year. The outlook uses the one in effect for most of it.`,
  });

  // ── Contacts the outlook did not use ──
  r.interactions.forEach((it, i) => {
    const others = [...new Set(it.members.map((m) => m.key))].filter((k) => k !== self);
    if (it.type === "six_clash" && !others.includes("transit.year")) return; // Counted above. A month against its own year is not.
    if (it === group || (it.type === lead.group && !it.partial)) return;
    const t = INTERACTION_TEXT[it.type];
    const debated = it.type === "six_harm" ? DEBATED_COPY.harm : it.punishment ? DEBATED_COPY[it.punishment] : null;
    add({
      id: `${it.type}_${i}`, group: "contacts", hanzi: debated?.hanzi ?? (it.type === "three_harmony" && it.partial ? "半合" : t.hanzi), english: `${debated?.english ?? t.english}${it.partial ? " (partial)" : ""}`,
      finding: `With ${others.map(refName).join(" and ")}${it.element ? `, towards ${ELEMENT_INFO[it.element].english}` : ""}: ${debated?.meaning ?? t.meaning[0]!.toLowerCase() + t.meaning.slice(1)}`,
      effect: POSITIVE_INTERACTIONS.has(it.type) ? 0 : -1, weight: debated ? "debated" : "reference", pillars: [self, ...others], areas: slotAreas(others),
    });
  });
  for (const s of SLOTS) {
    if (natal.pillars[s]?.branch !== r.pillar.branch || natal.pillars[s]!.index === r.pillar.index) continue;
    add({ id: `same_${s}`, group: "contacts", hanzi: "同支", english: "Same branch", finding: `The ${unit} repeats the branch of ${refName(`natal.${s}`)}, so its themes stand out more.`, effect: 0, weight: "reference", pillars: [self, `natal.${s}`], areas: slotAreas([`natal.${s}`]) });
  }
  if (!month && f.repeatsLuckBranch) add({ id: "same_luck", group: "contacts", hanzi: "同支", english: "Same branch as the decade", finding: "The year repeats the luck pillar's branch, so the decade's themes stand out more.", effect: 0, weight: "reference", pillars: [self, "transit.luck"] });
  for (const s of r.special) {
    if (!("slot" in s) || (s.type === "fan_yin" && s.slot === "day")) continue; // 岁运并临 and 天克地冲 are counted above.
    const c = SPECIAL_COPY[s.type];
    add({ id: `${s.type}_${s.slot}`, group: "contacts", hanzi: c.hanzi, english: c.english, finding: `With ${refName(`natal.${s.slot}`)}. ${c.meaning}`, effect: 0, weight: "reference", pillars: [self, `natal.${s.slot}`], areas: slotAreas([`natal.${s.slot}`]) });
  }

  // ── Stars ──
  const starAreas = (s: AreaStar) => LIFE_AREAS.filter((a) => AREA_STARS[a].includes(s));
  if (!month) {
    for (const t of f.taiSui) add({ id: `tai_sui_${t}`, group: "stars", hanzi: TAI_SUI_COPY[t].hanzi, english: `Tai Sui: ${TAI_SUI_COPY[t].english}`, finding: `Year ${BRANCH_INFO[f.pillar.branch].hanzi} against your birth-year ${BRANCH_INFO[natal.pillars.year.branch].hanzi}.`, effect: 0, weight: "reference", pillars: [self, "natal.year"] });
    // All four animals (§3.8). Pillars that share an animal share its stars, so they share the row. Off the year pillar, the pillar gives the area.
    for (const p of f.pillars) {
      const same = f.pillars.filter((q) => q.branch === p.branch);
      if (same[0] !== p) continue;
      const keys = same.map((q) => `natal.${q.slot}`), { hanzi, animal } = BRANCH_INFO[p.branch];
      for (const s of allStars(p.stars)) add({
        id: `star_${p.slot}_${s}`, group: "stars", hanzi: STAR_COPY[s].hanzi, english: `${STAR_COPY[s].english}, on your ${same.map((q) => SLOT_LABEL[q.slot][1].toLowerCase()).join(" and ")} animal`,
        finding: `On ${hanzi} ${animal}. ${STAR_COPY[s].meaning} 起例: ${starRule(s, f.pillar)}`, effect: 0, weight: "reference", pillars: [self, ...keys],
        areas: [...new Set([...(p.slot === "year" ? starAreas(s) : []), ...slotAreas(keys)])],
      });
    }
  }
  for (const h of r.personal) add({
    id: `personal_${h.star}`, group: "stars", hanzi: PERSONAL_STAR_COPY[h.star].hanzi, english: `${PERSONAL_STAR_COPY[h.star].english}, from your chart`, finding: `${PERSONAL_STAR_COPY[h.star].meaning} 起例: ${personalStarRule(h.star, natal)}`,
    effect: 0, weight: "reference", pillars: [self, ...h.from.map((p) => `natal.${p}`)], areas: starAreas(h.star),
  });
  // The decade reaches them too (大小运行年至此, V2.11). The year's own stars (§3.6) are read on the natal animals only.
  const luck = luckInEffect(f, natal, month);
  for (const h of luck ? personalStarsAt(natal, luck.pillar.branch) : []) add({
    id: `luck_${h.star}`, group: "stars", hanzi: PERSONAL_STAR_COPY[h.star].hanzi, english: `${PERSONAL_STAR_COPY[h.star].english}, on your luck pillar`,
    finding: `On ${BRANCH_INFO[luck!.pillar.branch].hanzi} of ${luck!.pillar.hanzi}大运, a background for the whole ten years. ${PERSONAL_STAR_COPY[h.star].meaning} 起例: ${personalStarRule(h.star, natal)}`,
    effect: 0, weight: "reference", pillars: ["transit.luck", ...h.from.map((p) => `natal.${p}`)],
  });
  return rows;
}
