/**
 * The evidence behind a birth chart, for Practitioner (UI_UX §3.8): what makes the Day Master strong or weak, what each method favours,
 * then contacts and stars. The counted strength rows add up to the support ratio (DOMAIN §3.2, §3.3).
 */
import { INTERACTION_TEXT, POSITIVE_INTERACTIONS, SLOT_LABEL } from "@/content/interactionCopy";
import { LIFE_STAGE_INFO } from "@/content/lifeStageCopy";
import { RELATIVE_INFO } from "@/content/relativesCopy";
import type { Effect } from "@/engine/annualForecast";
import { evaluateTransformations, findInteractions, producerOf, SLOTS, STRENGTH, weightParts, yongShen, type Interaction, type PillarRef, type Slot, type Transformation, type YongShen } from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENTS, ELEMENT_INFO, STEM_INFO, TEN_GOD_INFO, type Element } from "@/engine/glossary";
import { lifeStageOf, sharedLifeStageOf } from "@/engine/lifeStages";
import type { Natal } from "@/engine/natal";
import { relativesOf } from "@/engine/relatives";
import type { SchoolConfig } from "@/engine/schoolConfig";
import type { EvidenceRow, EvidenceWeight } from "./todayEvidence";

export const NATAL_GROUPS = [
  { id: "strength", hanzi: "旺衰", english: "Is the Day Master strong or weak?" },
  { id: "method", hanzi: "取用", english: "What each method favours" },
  { id: "contacts", hanzi: "刑冲合会", english: "Contacts within the chart" },
  { id: "transits", hanzi: "岁运", english: "The decade and year against the chart" },
  { id: "relatives", hanzi: "六亲", english: "Family in the chart" },
  { id: "stars", hanzi: "神煞", english: "Stars" },
] as const;
export type NatalRow = EvidenceRow<(typeof NATAL_GROUPS)[number]["id"]> & { /** Strength rows: weight that supports the Day Master, of the total. */ support?: [number, number] };

export const TRANSFORMATION_NAME: Record<Transformation["type"], string> = { stem_combo: "天干合化", directional: "三会", three_harmony: "三合", six_combo: "六合" };
type Method = SchoolConfig["bazi_yong_shen_method"];
export const METHOD_NAME: Record<Method, [string, string]> = { strength: ["扶抑", "Strength"], tiao_hou: ["调候", "Climate"], ge_ju: ["格局", "Structure"], manual: ["自定", "Set by hand"] };
const COMPARED = ["strength", "tiao_hou", "ge_ju"] as const;
export type BaziConfig = Pick<SchoolConfig, "bazi_yong_shen_method" | "bazi_manual_favourable" | "bazi_transformations">;

const el = (e: Element) => `${ELEMENT_INFO[e].hanzi} ${ELEMENT_INFO[e].english}`;
const slotName = (s: Slot) => SLOT_LABEL[s][0].slice(0, 1);

/** The same chart read by each of the three methods. */
export const byMethod = (natal: Natal, config: BaziConfig): Record<(typeof COMPARED)[number], YongShen> =>
  Object.fromEntries(COMPARED.map((m) => [m, yongShen(natal.pillars, { ...config, bazi_yong_shen_method: m })])) as Record<(typeof COMPARED)[number], YongShen>;

/** Elements that all three methods favour. */
export function agreedElements(natal: Natal, config: BaziConfig): Element[] {
  const all = Object.values(byMethod(natal, config));
  return ELEMENTS.filter((e) => all.every((y) => y.favourable.includes(e)));
}

export function natalEvidence(natal: Natal, config: BaziConfig, transits: readonly PillarRef[]): NatalRow[] {
  const { yongShen: y, pillars: read, dayMaster } = natal.analysis;
  const dm = STEM_INFO[dayMaster].element, supports = (e: Element) => e === dm || e === producerOf(dm);
  const rows: NatalRow[] = [];
  const add = (row: Omit<NatalRow, "palaces">) => rows.push({ palaces: [], ...row });

  // ── 旺衰 ──
  const parts = weightParts(natal.pillars, y.transformations);
  const strengthRow = (id: string, hanzi: string, english: string, own: typeof parts, detail: string) => {
    if (!own.length) return;
    const total = own.reduce((n, p) => n + ELEMENTS.reduce((m, e) => m + p.weights[e], 0), 0);
    const support = own.reduce((n, p) => n + ELEMENTS.reduce((m, e) => m + (supports(e) ? p.weights[e] : 0), 0), 0);
    const effect: Effect = support > total - support ? 1 : support < total - support ? -1 : 0;
    add({ id, group: "strength", hanzi, english, effect, weight: "reading", support: [support, total], pillars: own.map((p) => `natal.${p.slot}`), finding: `${detail} ${support.toFixed(1)} of ${total.toFixed(1)} supports 日主.` });
  };
  const hidden = (s: Slot) => `${BRANCH_INFO[read[s]!.pillar.branch].hanzi} holds ${read[s]!.hidden.map((h) => `${STEM_INFO[h.stem].hanzi}${TEN_GOD_INFO[h.tenGod].hanzi}`).join(" ")}.`;
  strengthRow("month_branch", "月令", "Month branch, weighed double", parts.filter((p) => p.part === "branch" && p.slot === "month"), hidden("month"));
  for (const s of ["day", "hour", "year"] as const) {
    if (read[s]) strengthRow(`${s}_branch`, `${slotName(s)}支`, `${SLOT_LABEL[s][1]} branch`, parts.filter((p) => p.part === "branch" && p.slot === s), hidden(s));
  }
  const stems = parts.filter((p) => p.part === "stem");
  strengthRow("stems", "天干", "Other stems", stems, `${stems.map((p) => `${slotName(p.slot)}${STEM_INFO[read[p.slot]!.pillar.stem].hanzi}${TEN_GOD_INFO[read[p.slot]!.stemTenGod!].hanzi}`).join(" ")}.`);
  const roots = SLOTS.filter((s) => read[s]?.hidden.some((h) => STEM_INFO[h.stem].element === dm));
  add({ id: "roots", group: "strength", hanzi: "通根", english: "Roots", effect: roots.length ? 1 : -1, weight: "reference", pillars: roots.map((s) => `natal.${s}`),
    finding: roots.length ? `日主 has a root in ${roots.map((s) => `${slotName(s)}支${BRANCH_INFO[read[s]!.pillar.branch].hanzi}`).join(", ")}. Already weighed in the branch rows.` : "日主 has no root in any branch. The weights already show it." });
  const present = SLOTS.filter((s) => read[s]), yin = STEM_INFO[dayMaster].polarity === "yin";
  const stages = (of: typeof lifeStageOf) => present.map((s) => `${slotName(s)}${BRANCH_INFO[read[s]!.pillar.branch].hanzi} ${LIFE_STAGE_INFO[of(dayMaster, read[s]!.pillar.branch)].hanzi}`).join(", ");
  add({ id: "life_stages", group: "strength", hanzi: "十二长生", english: "Life stages of the Day Master", effect: 0, weight: "reference", pillars: present.map((s) => `natal.${s}`),
    finding: `${STEM_INFO[dayMaster].hanzi}: ${stages(lifeStageOf)}. Not weighed.${yin ? ` Schools differ for yin stems: read with its yang partner, ${stages(sharedLifeStageOf)}.` : ""}` });
  const on = config.bazi_transformations === "evaluate";
  const changed = on ? y.transformations : evaluateTransformations(natal.pillars);
  for (const [i, t] of changed.entries()) add({
    id: `transformation-${i}`, group: "strength", hanzi: `${TRANSFORMATION_NAME[t.type]}→${ELEMENT_INFO[t.element].hanzi}`, english: `Transforms to ${ELEMENT_INFO[t.element].english}`, effect: 0,
    weight: on ? "reading" : "debated", pillars: t.slots.map((s) => `natal.${s}`),
    finding: on ? "Meets the conditions, so its weight has moved to the new element in the rows above." : "Would meet the conditions, but transformations are off in your settings. Turning them on moves its weight.",
  });
  if (y.specialStructurePossible) add({ id: "special", group: "strength", hanzi: "从格 / 专旺", english: "Special structure possible", effect: 0, weight: "debated", pillars: ["natal.day"],
    finding: `Support is ${Math.round(y.ratio * 100)}%, outside ${STRENGTH.specialBelow * 100}% to ${STRENGTH.specialAbove * 100}%. If you take it as a special structure, 喜 and 忌 reverse.` });

  // ── 取用 ──
  const favours = (x: YongShen) => `用 ${el(x.primary)}. 喜 ${x.favourable.map((e) => ELEMENT_INFO[e].hanzi).join("")}${x.unfavourable.length ? `, 忌 ${x.unfavourable.map((e) => ELEMENT_INFO[e].hanzi).join("")}` : ""}.`;
  const methods = byMethod(natal, config), month = natal.pillars.month.branch;
  const hot = ["si", "wu_branch", "wei"].includes(month), cold = ["hai", "zi", "chou"].includes(month);
  const note: Record<(typeof COMPARED)[number], string> = {
    strength: `日主 is ${y.strength}.`,
    tiao_hou: hot ? "A summer month needs Water." : cold ? "A winter month needs Fire." : "The month is neither hot nor cold, so this matches 扶抑.",
    ge_ju: `${TEN_GOD_INFO[methods.ge_ju.structure!].hanzi}格, from 月令.`,
  };
  const method = (id: Method, x: YongShen, text: string) => add({ id: `method-${id}`, group: "method", hanzi: METHOD_NAME[id][0], english: `${METHOD_NAME[id][1]}${id === y.method ? ", your setting" : ""}`,
    effect: 0, weight: id === y.method ? "reading" : "debated", pillars: id === "strength" || id === "manual" ? ["natal.day"] : ["natal.month"], finding: `${text} ${favours(x)}`.trim() });
  if (y.method === "manual") method("manual", y, "");
  for (const m of COMPARED) method(m, methods[m], `${note[m]}${m === "strength" ? "" : " Simplified here."}`);

  // ── Contacts ──
  const contact = (group: "contacts" | "transits", it: Interaction, i: number) => {
    const t = INTERACTION_TEXT[it.type], weight: EvidenceWeight = "reference";
    const glyph = it.members.map((m) => {
      const pillar = m.key.startsWith("natal.") ? natal.pillars[m.key.slice(6) as Slot]! : transits.find((x) => x.key === m.key)!.pillar;
      const at = m.key.startsWith("natal.") ? slotName(m.key.slice(6) as Slot) : m.key === "transit.luck" ? "运" : "岁";
      return `${at}${m.part === "stem" ? STEM_INFO[pillar.stem].hanzi : BRANCH_INFO[pillar.branch].hanzi}`;
    });
    add({ id: `${group}-${i}`, group, hanzi: `${it.partial && it.type === "three_harmony" ? "半合" : t.hanzi}${it.element ? ELEMENT_INFO[it.element].hanzi : ""}`, english: `${t.english}${it.partial ? ", partial" : ""}`,
      effect: POSITIVE_INTERACTIONS.has(it.type) ? 1 : -1, weight, pillars: [...new Set(it.members.map((m) => m.key))], finding: `${glyph.join(" ")}. ${t.meaning}` });
  };
  natal.analysis.interactions.forEach((it, i) => contact("contacts", it, i));
  const natalRefs: PillarRef[] = SLOTS.filter((s) => natal.pillars[s]).map((s) => ({ key: `natal.${s}`, pillar: natal.pillars[s]! }));
  findInteractions([...natalRefs, ...transits])
    .filter((it) => it.members.some((m) => m.key.startsWith("transit")) && it.members.some((m) => m.key.startsWith("natal")))
    .forEach((it, i) => contact("transits", it, i));

  // ── 六亲 ──
  for (const r of relativesOf(natal)) {
    const gods = r.gods.map((g) => TEN_GOD_INFO[g].hanzi).join("、"), where = [...r.open.map((s) => `${slotName(s)}干`), ...r.hidden.map((s) => `${slotName(s)}支 (hidden)`)];
    const place = natal.pillars[r.palace] ? `${SLOT_LABEL[r.palace][0]}${natal.pillars[r.palace]!.hanzi}` : `${SLOT_LABEL[r.palace][0]}, unknown`;
    add({ id: `relative_${r.relative}`, group: "relatives", hanzi: RELATIVE_INFO[r.relative].hanzi, english: RELATIVE_INFO[r.relative].english, effect: 0, weight: "reference",
      pillars: [...new Set([...r.open, ...r.hidden, ...(natal.pillars[r.palace] ? [r.palace] : [])])].map((s) => `natal.${s}`),
      finding: `${gods}${r.standIn ? " as stand-in" : ""} ${where.length ? `in ${where.join(", ")}` : "is not in the chart"}. ${r.favour ? `${ELEMENT_INFO[r.element].hanzi} is ${r.favour > 0 ? "喜" : "忌"}. ` : ""}宫位: ${place}.` });
  }

  // ── Stars ──
  const at = SLOTS.filter((s) => natal.pillars[s] && natal.guiRen.includes(natal.pillars[s]!.branch));
  add({ id: "gui_ren", group: "stars", hanzi: "天乙贵人", english: "Nobleman", effect: at.length ? 1 : 0, weight: "reference", pillars: at.map((s) => `natal.${s}`),
    finding: `Falls on ${natal.guiRen.map((b) => BRANCH_INFO[b].hanzi).join(" and ")} for ${STEM_INFO[dayMaster].hanzi}. ${at.length ? `Present in ${at.map((s) => `${slotName(s)}支`).join(", ")}.` : "Not in this chart."}` });
  return rows;
}
