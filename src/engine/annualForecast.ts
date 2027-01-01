/**
 * Annual forecast (流年, DOMAIN §3.5): the year and its twelve solar months read against the natal chart
 * and the luck pillar in effect. Pure. A BaZi year runs from Li Chun to the next Li Chun.
 */
import { annualSectors } from "./annualSectors";
import { annualStars, type AnnualStars } from "./annualStars";
import {
  branchesClash, branchesHarm, branchesPunish, controllerOf, findInteractions, producerOf, tenGodOf,
  SIX_COMBOS, SLOTS, STEM_COMBOS, type Interaction, type PillarRef, type Slot,
} from "./baziEngine";
import { BRANCH_INFO, PALACE_INFO, STEM_INFO, type Branch, type Element, type Stem, type TenGod } from "./glossary";
import { lifeAreas, type AreaReading } from "./lifeAreas";
import type { Natal } from "./natal";
import { personalStarsAt, type PersonalStarHit } from "./personalStars";
import { beijingWall } from "./solarTime";
import { hiddenStemsOf, pillarFromIndex, solarTermsInYear, type HiddenType, type LuckCycles, type LuckPillar, type Pillar } from "./tymeAdapter";
import { yearAgainstPillars, type PillarReading } from "./yearPillars";

// ── Year boundary and luck timing ───────────────────────────────────────────

/** Instant of 立春 in Gregorian `year` (the third term from 小寒). */
export const liChunOf = (year: number): number => solarTermsInYear(year)[2]!.startEpochMs;

/** The BaZi year containing an instant: the Gregorian year, minus one before Li Chun. */
export function baziYearAt(epochMs: number): number {
  const { year } = beijingWall(epochMs);
  return epochMs >= liChunOf(year) ? year : year - 1;
}

export const yearPillarOf = (baziYear: number): Pillar => pillarFromIndex(baziYear - 4);

/** Start of luck pillar `i`: the first start plus ten calendar years each. */
export function luckStartOf(luck: LuckCycles, i: number): number {
  const d = new Date(luck.startEpochMs);
  d.setUTCFullYear(d.getUTCFullYear() + 10 * i);
  return d.getTime();
}

/** Index of the luck pillar in effect, or -1 before the first or after the last computed one. */
export function luckIndexAt(luck: LuckCycles, epochMs: number): number {
  for (let i = luck.pillars.length - 1; i >= 0; i--) {
    if (epochMs >= luckStartOf(luck, i)) return epochMs < luckStartOf(luck, i + 1) ? i : -1;
  }
  return -1;
}

// ── Tai Sui (太岁) ──────────────────────────────────────────────────────────

/** Six destructions (六破). */
export const SIX_DESTRUCTIONS: readonly [Branch, Branch][] = [
  ["zi", "you"], ["chou", "chen"], ["yin", "hai"], ["mao", "wu_branch"], ["si", "shen"], ["wei", "xu"],
];
const branchesDestroy = (a: Branch, b: Branch) => SIX_DESTRUCTIONS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export const TAI_SUI_RELATIONS = ["zhi", "chong", "xing", "hai", "po"] as const;
export type TaiSuiRelation = (typeof TAI_SUI_RELATIONS)[number];

/** How the year branch meets the birth-year branch: 值 same, 冲 clash, 刑 punishment, 害 harm, 破 destruction. */
export function taiSuiRelations(birthYear: Branch, year: Branch): TaiSuiRelation[] {
  const test: Record<TaiSuiRelation, boolean> = {
    zhi: birthYear === year,
    chong: branchesClash(birthYear, year),
    xing: branchesPunish(birthYear, year),
    hai: branchesHarm(birthYear, year),
    po: branchesDestroy(birthYear, year),
  };
  return TAI_SUI_RELATIONS.filter((r) => test[r]);
}

// ── Pillar repeats and full opposition ──────────────────────────────────────

/** 反吟 (天克地冲): the branches clash and one stem controls the other. */
export function isFanYin(a: Pillar, b: Pillar): boolean {
  const x = STEM_INFO[a.stem].element, y = STEM_INFO[b.stem].element;
  return branchesClash(a.branch, b.branch) && (controllerOf(x) === y || controllerOf(y) === x);
}

export type SpecialEvent =
  | { type: "fu_yin" | "fan_yin"; slot: Slot }
  /** 岁运并临: the year pillar equals the luck pillar. */
  | { type: "sui_yun_bing_lin" };

// ── Verdict ─────────────────────────────────────────────────────────────────

export const OUTLOOKS = ["supportive", "mixed", "challenging"] as const;
export type Outlook = (typeof OUTLOOKS)[number];
/** What a step does to the outlook: improves it, worsens it, or is noted without moving it. */
export type Effect = 1 | 0 | -1;
export type ClashTarget = Slot | "luck";
/** 贪合忘冲: a branch that forms a 六合 with one side of a clash. Noted only; it never changes the effect. */
export interface ClashEase { by: ClashTarget | "transit_year"; pairsWith: "transit" | "target" }

export type OutlookReason =
  /** 天干: the leading influence, unless it has no root (虚浮) or is tied up by another stem (合绊). */
  | { rule: "stem"; element: Element; favourable: boolean; limit: "unrooted" | "bound" | null; boundTo: string[]; effect: Effect }
  /** 地支: `group` is set when the branch completes a full trio and so acts as that element. */
  | { rule: "branch"; element: Element; favourable: boolean; group: "three_harmony" | "directional" | null; effect: Effect }
  /** 冲: judged by what is clashed and whether the clash is strong enough to remove it. */
  | { rule: "clash"; targets: ClashTarget[]; element: Element; favourable: boolean; result: "removes" | "provokes" | "storage"; effect: Effect; easedBy: ClashEase[] }
  /** 战: the luck stem and year stem control one another (岁运相战). Years only. */
  | { rule: "luck_conflict"; controller: "luck" | "year"; controls: Element; by: Element; favoured: "controller" | "controlled" | null; eased: "weak" | "seated" | "mediated" | null; effect: Effect }
  /** 日犯岁君: the Day Master controls the year stem (same polarity). */
  | { rule: "offends_year"; excuse: "not_weak" | "favourable" | "rescued" | "yin" | null; effect: Effect }
  /** 岁伤日干: the year stem controls the Day Master (same polarity). */
  | { rule: "pressed_by_year"; effect: 0 }
  /** 天克地冲 against the day pillar. */
  | { rule: "opposes_day"; effect: Effect }
  /** 岁运并临: the year repeats the luck pillar. */
  | { rule: "year_equals_luck"; harsh: boolean; effect: Effect }
  /** 大运: the decade, judged on its branch first. */
  | { rule: "luck"; branchFavourable: boolean; stemFavourable: boolean; effect: Effect };

export interface Judgement {
  outlook: Outlook;
  /** Direction a mixed outlook leans, if any. */
  lean: "supportive" | "challenging" | null;
  reasons: OutlookReason[];
}

const mainElement = (b: Branch): Element => STEM_INFO[hiddenStemsOf(b)[0]!.stem].element;
const controls = (a: Stem, b: Stem) => controllerOf(STEM_INFO[b].element) === STEM_INFO[a].element;
const samePolarity = (a: Stem, b: Stem) => STEM_INFO[a].polarity === STEM_INFO[b].polarity;
const combines = (a: Stem, b: Stem) => STEM_COMBOS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** A decade on its own: helpful or not only when stem and branch agree (盖头截脚，吉凶减半). */
export function luckEffect(natal: Natal, luck: LuckPillar): { branchFavourable: boolean; stemFavourable: boolean; effect: Effect } {
  const good = (e: Element) => natal.analysis.yongShen.favourable.includes(e);
  const branchFavourable = good(mainElement(luck.pillar.branch)), stemFavourable = good(STEM_INFO[luck.pillar.stem].element);
  return { branchFavourable, stemFavourable, effect: branchFavourable !== stemFavourable ? 0 : branchFavourable ? 1 : -1 };
}

/**
 * Ordered judgement of a year or month (DOMAIN §3.5). VERIFY: V2.9.
 * The principles come from 《滴天髓阐微》 (岁运, 地支) and 《三命通会》 卷二 (论太岁, 总论岁运); how far each one
 * moves the outlook is this app's choice, since the texts do not quantify it.
 */
export function judge(
  transit: PillarRef, natal: Natal, context: readonly PillarRef[], interactions: readonly Interaction[], luck: LuckPillar | null,
): Judgement {
  const { stem, branch } = transit.pillar;
  const isYear = transit.key === "transit.year";
  const dm = natal.pillars.day.stem;
  const y = natal.analysis.yongShen;
  const good = (e: Element) => y.favourable.includes(e);
  const effectOf = (g: boolean): Effect => (g ? 1 : -1);
  const reasons: OutlookReason[] = [];

  // 1. Stem first (岁以天干为重). It needs a root, and a combination ties it up (合而不化，反为羁绊).
  //    The Day Master's own combination does not tie the stem up.
  const stemEl = STEM_INFO[stem].element;
  const stemGood = good(stemEl);
  const holds = (b: Branch, e: Element) => hiddenStemsOf(b).some((h) => STEM_INFO[h.stem].element === e);
  const isRooted = (e: Element) => [transit, ...context].some((r) => holds(r.pillar.branch, e));
  const rooted = isRooted(stemEl);
  const boundTo = context.filter((r) => r.key !== "natal.day" && combines(r.pillar.stem, stem)).map((r) => r.key);
  const limit = boundTo.length ? "bound" : rooted ? null : "unrooted";
  reasons.push({ rule: "stem", element: stemEl, favourable: stemGood, limit, boundTo, effect: limit ? 0 : effectOf(stemGood) });

  // 2. Branch second (地支不可不究). Completing a full trio turns it to the trio's element.
  const trio = context.some((r) => r.pillar.branch === branch) ? undefined
    : (["directional", "three_harmony"] as const).map((t) => interactions.find((i) => i.type === t && !i.partial)).find((i) => i);
  const branchEl = trio?.element ?? mainElement(branch);
  const branchGood = good(branchEl);
  reasons.push({
    rule: "branch", element: branchEl, favourable: branchGood,
    group: trio ? (trio.type as "directional" | "three_harmony") : null, effect: effectOf(branchGood),
  });

  // Position on a ladder: ±2 when stem and branch agree, ±1 when the leading one stands alone.
  let level = limit ? effectOf(branchGood) : effectOf(stemGood) * (stemGood === branchGood ? 2 : 1);

  // 3. Clash: 冲之者有力，则能去之，去凶神则利，去吉神则不利；冲之者无力，则反激之，激凶神则为祸，激吉神虽不为祸，亦不能获福。
  const hit = context.filter((r) => r.key !== "transit.year" && branchesClash(r.pillar.branch, branch));
  if (hit.length) {
    const own = mainElement(branch), target = mainElement(hit[0]!.pillar.branch);
    const targetGood = good(target);
    const side = (e: Element) => y.weights[e] + y.weights[producerOf(e)]
      + (luck && [e, producerOf(e)].includes(mainElement(luck.pillar.branch)) ? 1 : 0);
    const result = own === target ? "storage" : side(own) >= side(target) ? "removes" : "provokes"; // 辰戌丑未较轻
    const effect: Effect = result === "storage" ? 0 : result === "removes" ? effectOf(!targetGood) : targetGood ? 0 : -1;
    const refTarget = (key: string): ClashEase["by"] => (key.startsWith("natal.") ? (key.slice(6) as Slot) : key === "transit.luck" ? "luck" : "transit_year");
    const pairs = (a: Branch, b: Branch) => SIX_COMBOS.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
    const easedBy = context.flatMap((r): ClashEase[] =>
      pairs(r.pillar.branch, branch) ? [{ by: refTarget(r.key), pairsWith: "transit" }]
      : pairs(r.pillar.branch, hit[0]!.pillar.branch) ? [{ by: refTarget(r.key), pairsWith: "target" }] : []);
    reasons.push({
      rule: "clash", element: target, favourable: targetGood, result, effect, easedBy,
      targets: hit.map((r) => (r.key === "transit.luck" ? "luck" : (r.key.slice(6) as Slot))),
    });
    level += effect;
  }

  // 4. The transit against the Day Master. At most one step, however many of these apply.
  const weak = y.strength === "weak";
  let pressed = false;
  if (isFanYin(natal.pillars.day, transit.pillar)) { // 日主旺相虽凶无碍，日主休囚必罹凶咎
    reasons.push({ rule: "opposes_day", effect: weak ? -1 : 0 });
    pressed ||= weak;
  }
  if (isYear && samePolarity(dm, stem)) {
    if (controls(dm, stem)) { // 日犯岁君，灾殃必重；五行有救，其年反必为财
      const rescued = context.some((r) => r.key !== "natal.day" && (controls(r.pillar.stem, dm) || combines(r.pillar.stem, stem)));
      const excuse = stemGood ? "favourable" : !weak ? "not_weak" : rescued ? "rescued" : STEM_INFO[dm].polarity === "yin" ? "yin" : null;
      reasons.push({ rule: "offends_year", excuse, effect: excuse ? 0 : -1 });
      pressed ||= !excuse;
    } else if (controls(stem, dm)) reasons.push({ rule: "pressed_by_year", effect: 0 }); // 岁伤日干，有祸必轻
  }
  if (pressed) level -= 1;

  // 5. The decade (君臣和悦，其年则吉). Year only: months are read within their year.
  if (isYear && luck) {
    if (luck.pillar.index === transit.pillar.index) { // 独羊刃七杀为凶，财官印绶亦吉
      const blade = STEM_INFO[dm].polarity === "yang" && tenGodOf(dm, hiddenStemsOf(branch)[0]!.stem) === "jie_cai";
      const harsh = blade || tenGodOf(dm, stem) === "qi_sha";
      reasons.push({ rule: "year_equals_luck", harsh, effect: harsh ? -1 : 0 });
      if (harsh) level -= 1;
    }
    const decade = luckEffect(natal, luck), { effect } = decade;
    reasons.push({ rule: "luck", ...decade });
    level += effect;

    // 战: 岁克运，日主喜庚则凶，喜丙则吉. A stem pair that combines is 和, not 战, and is already "bound" in step 1.
    const ls = luck.pillar.stem;
    const byYear = controls(stem, ls);
    if ((byYear || controls(ls, stem)) && !combines(ls, stem)) {
      const [c, t] = byYear ? [transit.pillar, luck.pillar] : [luck.pillar, transit.pillar];
      const by = STEM_INFO[c.stem].element, controlled = STEM_INFO[t.stem].element;
      const favoured = good(by) === good(controlled) ? null : good(by) ? "controller" : "controlled";
      // 局中得戊己泄丙，得壬癸克丙则吉: another natal stem that links the two elements or controls the controller.
      const link = SLOTS.filter((s) => s !== "day").some((s) => {
        const e = natal.pillars[s] && STEM_INFO[natal.pillars[s].stem].element;
        return e && (producerOf(e) === by || controllerOf(by) === e);
      });
      const eased = limit || !isRooted(by) ? "weak"
        : favoured !== "controlled" ? null
        : holds(t.branch, controlled) && !holds(c.branch, by) ? "seated" // 要丙坐子辰，庚坐申辰
        : link ? "mediated" : null;
      const step: Effect = eased || !favoured ? 0 : favoured === "controlled" ? -1 : byYear ? 1 : 0; // 喜丙，则岁不降运
      reasons.push({ rule: "luck_conflict", controller: byYear ? "year" : "luck", controls: controlled, by, favoured, eased, effect: step });
      level += step;
    }
  }

  const outlook: Outlook = level >= 2 ? "supportive" : level <= -2 ? "challenging" : "mixed";
  return { outlook, lean: outlook !== "mixed" || level === 0 ? null : level > 0 ? "supportive" : "challenging", reasons };
}

// ── Forecast ────────────────────────────────────────────────────────────────

export interface TransitReading extends Judgement {
  pillar: Pillar;
  startEpochMs: number;
  /** Exclusive. */
  endEpochMs: number;
  stemTenGod: TenGod;
  hidden: { stem: Stem; type: HiddenType; tenGod: TenGod }[];
  /** Only interactions this pillar takes part in. Keys: natal.<slot>, transit.luck, transit.year, transit.month. */
  interactions: Interaction[];
  special: SpecialEvent[];
  /** Stars the natal chart places on this branch (§3.7). Shown only; they do not move the outlook. */
  personal: PersonalStarHit[];
}

export interface AnnualForecast extends TransitReading {
  year: number;
  taiSui: TaiSuiRelation[];
  /** Stars the year places on the birth-year animal. Shown only; they do not move the outlook. */
  stars: AnnualStars;
  /** The year against each of the four natal animals (§3.8): the outlook's reasons by pillar, and the year's stars on each. */
  pillars: PillarReading[];
  /** The same findings by area of life (§3.9). Judges nothing new. */
  areas: AreaReading[];
  /** Luck pillar in effect for most of the year; null before the first one starts. */
  luck: LuckPillar | null;
  /** 同支: the year repeats the luck pillar's branch but not its stem (a full match is 岁运并临). Shown only. */
  repeatsLuckBranch: boolean;
  /** Set when a new luck pillar begins within the year. */
  luckChange: { atEpochMs: number; from: LuckPillar | null; to: LuckPillar } | null;
  /** Twelve months from 寅, each starting at its jie term. */
  months: TransitReading[];
}

function read(
  key: "transit.year" | "transit.month", pillar: Pillar, startEpochMs: number, endEpochMs: number,
  natal: Natal, luck: LuckPillar | null, year: Pillar | null,
): TransitReading {
  const dm = natal.pillars.day.stem;
  const context: PillarRef[] = SLOTS.filter((s) => natal.pillars[s]).map((s) => ({ key: `natal.${s}`, pillar: natal.pillars[s]! }));
  if (luck) context.push({ key: "transit.luck", pillar: luck.pillar });
  if (year) context.push({ key: "transit.year", pillar: year });
  const self: PillarRef = { key, pillar };
  const interactions = findInteractions([...context, self]).filter((i) => i.members.some((m) => m.key === key));

  const special: SpecialEvent[] = [];
  for (const slot of SLOTS) {
    const p = natal.pillars[slot];
    if (!p) continue;
    if (p.index === pillar.index) special.push({ type: "fu_yin", slot });
    else if (isFanYin(p, pillar)) special.push({ type: "fan_yin", slot });
  }
  if (key === "transit.year" && luck?.pillar.index === pillar.index) special.push({ type: "sui_yun_bing_lin" });

  return {
    pillar, startEpochMs, endEpochMs,
    stemTenGod: tenGodOf(dm, pillar.stem),
    hidden: hiddenStemsOf(pillar.branch).map((h) => ({ ...h, tenGod: tenGodOf(dm, h.stem) })),
    ...judge(self, natal, context, interactions, luck),
    interactions, special,
    personal: personalStarsAt(natal, pillar.branch),
  };
}

export function annualForecast(natal: Natal, year: number): AnnualForecast {
  const terms = [...solarTermsInYear(year), ...solarTermsInYear(year + 1).slice(0, 3)];
  // Jie terms: 立春 (2), 惊蛰 (4) … 大雪 (22), 小寒 (24), then the next 立春 (26).
  const starts = Array.from({ length: 13 }, (_, k) => terms[2 + 2 * k]!.startEpochMs);
  const start = starts[0]!, end = starts[12]!;
  const luckAt = (ms: number): LuckPillar | null => natal.luck.pillars[luckIndexAt(natal.luck, ms)] ?? null;

  const pillar = yearPillarOf(year);
  const luck = luckAt((start + end) / 2);
  const changeIndex = natal.luck.pillars.findIndex((_, i) => {
    const at = luckStartOf(natal.luck, i);
    return at >= start && at < end;
  });

  const reading = read("transit.year", pillar, start, end, natal, luck, null);
  const pillars = yearAgainstPillars(natal, pillar, reading.interactions, reading.reasons);
  const stars = annualStars(natal.pillars.year.branch, pillar);
  return {
    year,
    ...reading,
    pillars,
    areas: lifeAreas(natal.pillars.day.stem, { stem: reading.stemTenGod, branch: reading.hidden[0]!.tenGod }, reading.reasons, pillars, stars, reading.personal),
    taiSui: taiSuiRelations(natal.pillars.year.branch, pillar.branch),
    stars,
    luck,
    repeatsLuckBranch: luck !== null && luck.pillar.branch === pillar.branch && luck.pillar.index !== pillar.index,
    luckChange: changeIndex < 0 ? null : {
      atEpochMs: luckStartOf(natal.luck, changeIndex),
      from: natal.luck.pillars[changeIndex - 1] ?? null,
      to: natal.luck.pillars[changeIndex]!,
    },
    months: Array.from({ length: 12 }, (_, k) => {
      const from = starts[k]!, to = starts[k + 1]!;
      // Five Tigers (五虎遁): a 甲子 year opens with 丙寅 (2), and months run on through the sixty-cycle.
      return read("transit.month", pillarFromIndex(pillar.index * 12 + 2 + k), from, to, natal, luckAt((from + to) / 2), pillar);
    }),
  };
}

/** The year in brief: its leading theme and the months that stand out. Restates the forecast; judges nothing new. */
export interface YearSummary {
  /** Ten God of the stem, or of the branch when the stem has little effect. */
  theme: { god: TenGod; favourable: boolean };
  /** Month indexes. `leaning` is set when no month reaches the full outlook and mixed months leaning that way are listed instead. */
  strong: { months: number[]; leaning: boolean };
  careful: { months: number[]; leaning: boolean };
}

/** The leading Ten God of a year or month: the stem's, or the branch's when the stem has little effect. */
export function leadingTheme(r: TransitReading): YearSummary["theme"] {
  const stem = r.reasons.find((x) => x.rule === "stem")!, branch = r.reasons.find((x) => x.rule === "branch")!;
  return stem.limit ? { god: r.hidden[0]!.tenGod, favourable: branch.favourable } : { god: r.stemTenGod, favourable: stem.favourable };
}

export function yearSummary(f: AnnualForecast): YearSummary {
  const pick = (outlook: "supportive" | "challenging") => {
    const where = (test: (m: TransitReading) => boolean) => f.months.flatMap((m, i) => (test(m) ? [i] : []));
    const full = where((m) => m.outlook === outlook);
    return full.length ? { months: full, leaning: false } : { months: where((m) => m.lean === outlook), leaning: true };
  };
  return {
    theme: leadingTheme(f),
    strong: pick("supportive"),
    careful: pick("challenging"),
  };
}

/** Animal of a branch, for plain-English labels such as "Fire Goat". */
export const pillarEnglish = (p: Pillar): string => `${STEM_INFO[p.stem].english} ${BRANCH_INFO[p.branch].animal}`;

/** Compact plain JSON for Copy-for-AI: ISO instants, hanzi pillars and "type: members" interactions. */
export function forecastExport(f: AnnualForecast) {
  const iso = (ms: number) => new Date(ms).toISOString();
  const reading = (r: TransitReading) => ({
    pillar: r.pillar.hanzi,
    start_utc: iso(r.startEpochMs),
    end_utc: iso(r.endEpochMs),
    stem_ten_god: r.stemTenGod,
    hidden_ten_gods: r.hidden.map((h) => h.tenGod),
    outlook: r.outlook,
    leaning: r.lean,
    reasons: r.reasons,
    interactions: r.interactions.map((i) =>
      `${i.partial ? "partial " : ""}${i.type}${i.punishment ? ` (${i.punishment})` : ""}${i.element ? ` -> ${i.element}` : ""}: ${i.members.map((m) => m.key).join(" + ")}`),
    special: r.special.map((x) => ("slot" in x ? `${x.type}: natal.${x.slot}` : x.type)),
    personal_stars: r.personal.map((h) => `${h.star}: from ${h.from.map((p) => `natal.${p}`).join(" + ")}`),
  });
  return {
    year: f.year,
    ...reading(f),
    tai_sui: f.taiSui,
    annual_stars: { main: f.stars.cycle, others: f.stars.extras, added: f.stars.added },
    against_pillars: f.pillars.map((p) => ({ pillar: `natal.${p.slot}`, ten_god: p.tenGod, contacts: p.contacts, schools_differ: p.debated, annual_stars: { main: p.stars.cycle, others: p.stars.extras, added: p.stars.added } })),
    life_areas: f.areas.map((a) => ({
      area: a.area, status: a.status,
      reasons: a.reasons.map((x) => ({ effect: x.effect, reason: x.type === "ten_god" ? `${x.from}: ${x.god ?? `${x.family} group`}` : x.type === "contact" ? `natal.${x.slot}: ${x.contact.type}` : `star: ${x.star}` })),
    })),
    year_sectors: annualSectors(f.year).map((s) => ({ id: s.id, direction: s.palace === null ? "C" : PALACE_INFO[s.palace].direction, bearing: s.bearing })),
    luck_pillar: f.luck?.pillar.hanzi ?? null,
    repeats_luck_branch: f.repeatsLuckBranch,
    luck_change: f.luckChange && { at_utc: iso(f.luckChange.atEpochMs), from: f.luckChange.from?.pillar.hanzi ?? null, to: f.luckChange.to.pillar.hanzi },
    months: f.months.map(reading),
  };
}
