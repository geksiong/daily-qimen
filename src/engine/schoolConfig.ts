/**
 * School configuration (docs/DOMAIN_ENGINE_SPEC.md §2.1, docs/DECISIONS.md).
 * Stored per profile as JSON. Parsing is forward-compatible: unknown keys are dropped,
 * missing or invalid values fall back to the default.
 */
import { ELEMENTS, type Element } from "./glossary";

const OPTIONS = {
  bazi_zi_hour: ["split", "unified"],
  bazi_methodology: ["ziping"],
  bazi_yong_shen_method: ["strength", "tiao_hou", "ge_ju", "manual"],
  bazi_transformations: ["display_only", "evaluate"],
  qimen_layout: ["zhuan_pan", "fei_pan"],
  qimen_ju_method: ["zhi_run", "chai_bu"],
  qimen_center_borrow: ["kun_2", "gen_8", "by_dun"],
  /**
   * Slots 4–5 of the Zhuan Pan deities: which Dun, if any, uses 勾陈 朱雀 instead of 白虎 玄武.
   * The old default, `bai_hu_xuan_wu`, is no longer an option, so stored profiles that hold it move to the new default.
   */
  qimen_deity_pair: ["yang_gou_chen_zhu_que", "always_bai_hu_xuan_wu", "yin_gou_chen_zhu_que"],
  qimen_fei_pan_direction: ["follow_dun", "always_forward"],
  /**
   * `by_chart`: the day pillar for birth charts, the hour pillar for moment charts, as in the sample charts.
   * The old default, `day`, is no longer an option, so stored profiles that hold it move to `by_chart`.
   */
  qimen_void_basis: ["by_chart", "always_day", "hour"],
  qimen_horse_basis: ["by_chart", "always_day", "hour"],
  tong_shu_day_signal: ["officer_verse", "twelve_god", "both"],
  five_yellow_basis: ["annual", "annual_monthly", "daily"],
  san_sha_basis: ["day", "year", "year_and_day"],
} as const;

type EnumKeys = keyof typeof OPTIONS;

export type SchoolConfig = { [K in EnumKeys]: (typeof OPTIONS)[K][number] } & {
  use_true_solar_time: boolean;
  bazi_manual_favourable: Element[];
};

/** Defaults: the first option of each list. True Solar Time is off because the sample charts use clock time. */
export const DEFAULT_SCHOOL_CONFIG: Readonly<SchoolConfig> = Object.freeze({
  use_true_solar_time: false,
  bazi_manual_favourable: [],
  ...(Object.fromEntries(Object.entries(OPTIONS).map(([k, v]) => [k, v[0]])) as { [K in EnumKeys]: (typeof OPTIONS)[K][0] }),
});

export const SCHOOL_CONFIG_OPTIONS = OPTIONS;

const CONFIG_KEYS = Object.keys(DEFAULT_SCHOOL_CONFIG) as (keyof SchoolConfig)[];

/** Settings that differ from the defaults, among `keys` (default: all). The manual elements count only through their method. */
export const changedSettings = (c: SchoolConfig, keys: readonly (keyof SchoolConfig)[] = CONFIG_KEYS): (keyof SchoolConfig)[] =>
  keys.filter((k) => k !== "bazi_manual_favourable" && c[k] !== DEFAULT_SCHOOL_CONFIG[k]);

/** Put `keys` (default: all) back to their defaults. Resetting the favourable-element method clears the manual elements too. */
export function resetSettings(c: SchoolConfig, keys: readonly (keyof SchoolConfig)[] = CONFIG_KEYS): SchoolConfig {
  const reset = Object.fromEntries(keys.map((k) => [k, DEFAULT_SCHOOL_CONFIG[k]]));
  return parseSchoolConfig({ ...c, ...reset, ...(keys.includes("bazi_yong_shen_method") ? { bazi_manual_favourable: [] } : {}) });
}

export function parseSchoolConfig(input: unknown): SchoolConfig {
  let raw: Record<string, unknown> = {};
  if (typeof input === "string") {
    try { raw = JSON.parse(input) ?? {}; } catch { raw = {}; }
  } else if (input && typeof input === "object") {
    raw = input as Record<string, unknown>;
  }

  // Before 0.4.0 this setting was `qimen_yin_dun_deities`, and 勾陈 朱雀 could only apply to Yin Dun.
  if (raw.qimen_deity_pair === undefined && raw.qimen_yin_dun_deities === "gou_chen_zhu_que") {
    raw = { ...raw, qimen_deity_pair: "yin_gou_chen_zhu_que" };
  }

  const out: SchoolConfig = { ...DEFAULT_SCHOOL_CONFIG, bazi_manual_favourable: [] };
  for (const key of Object.keys(OPTIONS) as EnumKeys[]) {
    const v = raw[key];
    if (typeof v === "string" && (OPTIONS[key] as readonly string[]).includes(v)) {
      (out as Record<string, unknown>)[key] = v;
    }
  }
  if (typeof raw.use_true_solar_time === "boolean") out.use_true_solar_time = raw.use_true_solar_time;
  if (Array.isArray(raw.bazi_manual_favourable)) {
    out.bazi_manual_favourable = [...new Set(raw.bazi_manual_favourable)].filter(
      (e): e is Element => (ELEMENTS as readonly unknown[]).includes(e),
    );
  }
  // A manual method with nothing chosen is unusable: fall back to the default method.
  if (out.bazi_yong_shen_method === "manual" && out.bazi_manual_favourable.length === 0) {
    out.bazi_yong_shen_method = DEFAULT_SCHOOL_CONFIG.bazi_yong_shen_method;
  }
  return out;
}

/** Compact chip for chart headers, e.g. "转盘 · 拆补 · 寄坤" (UI_UX §3b). */
export function configChip(c: SchoolConfig): string {
  const layout = c.qimen_layout === "zhuan_pan" ? "转盘" : "飞盘";
  const ju = c.qimen_ju_method === "chai_bu" ? "拆补" : "置闰";
  const borrow = { kun_2: "寄坤", gen_8: "寄艮", by_dun: "阴阳寄" }[c.qimen_center_borrow];
  return [layout, ju, borrow, { by_chart: null, always_day: "日空", hour: "时空" }[c.qimen_void_basis], { by_chart: null, always_day: "日马", hour: "时马" }[c.qimen_horse_basis]]
    .filter(Boolean).join(" · ");
}
