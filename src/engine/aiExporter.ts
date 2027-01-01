/**
 * Copy-for-AI (UI_UX §4): a deterministic JSON payload plus the anti-hallucination prompt. Pure.
 * Privacy: the profile name is redacted and raw birth data omitted unless the user opts in.
 */
import type { NatalAnalysis } from "./baziEngine";
import { BRANCH_INFO, STEM_INFO, type Element } from "./glossary";
import type { Intent } from "./intents";
import { lifeStageOf } from "./lifeStages";
import type { Natal } from "./natal";
import { relativesOf } from "./relatives";
import type { SchoolConfig } from "./schoolConfig";
import type { Pillar } from "./tymeAdapter";
import { ENGINE_VERSION } from "./version";

export type ExportScreen = "today" | "bazi" | "annual_forecast" | "qimen" | "date_finder" | "journal_entry";

export interface ExportOptions {
  redactName: boolean;
  includeBirthData: boolean;
}

export interface ExportContext {
  screen: ExportScreen;
  intent: Intent;
  generatedAtUtc: string;
  config: SchoolConfig;
  location: { city?: string | null; tz: string; tstOffsetMinutes?: number };
  profile: {
    name: string;
    birth: { date: string; time: string | null; tz: string; lat: number | null; lng: number | null };
    natal: Natal;
  };
  /** Screen-specific data (already plain JSON). */
  extra: Record<string, unknown>;
}

const pillarJson = (p: Pillar | null) =>
  p ? { hanzi: p.hanzi, stem: p.stem, branch: p.branch, stem_element: STEM_INFO[p.stem].element, branch_animal: BRANCH_INFO[p.branch].animal } : null;

function dayMasterJson(a: NatalAnalysis) {
  const y = a.yongShen;
  return {
    stem: a.dayMaster,
    element: STEM_INFO[a.dayMaster].element as Element,
    strength: y.strength,
    support_ratio: Math.round(y.ratio * 1000) / 1000,
    method: y.method,
    primary_favourable: y.primary,
    favourable: y.favourable,
    unfavourable: y.unfavourable,
    ...(y.structure ? { structure: y.structure } : {}),
    special_structure_possible: y.specialStructurePossible,
  };
}

/** Replace Pillar objects anywhere in screen data with compact JSON (keeps the payload readable). */
function compact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(compact);
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    if (typeof o.hanzi === "string" && typeof o.stem === "string" && typeof o.branch === "string" && typeof o.index === "number") {
      return pillarJson(o as unknown as Pillar);
    }
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, compact(v)]));
  }
  return value;
}

export function buildPayload(ctx: ExportContext, opts: ExportOptions) {
  const n = ctx.profile.natal;
  return {
    app: "daily-qimen",
    engine_version: ENGINE_VERSION,
    generated_at_utc: ctx.generatedAtUtc,
    school_config: ctx.config,
    screen: ctx.screen,
    intent: ctx.intent,
    location: { ...(ctx.location.city ? { city: ctx.location.city } : {}), tz: ctx.location.tz, ...(ctx.location.tstOffsetMinutes !== undefined ? { tst_offset_min: Math.round(ctx.location.tstOffsetMinutes) } : {}) },
    profile: {
      label: opts.redactName ? "Profile A" : ctx.profile.name,
      ...(opts.includeBirthData ? { birth: ctx.profile.birth } : {}),
      birth_time_known: n.timeKnown,
      pillars: { year: pillarJson(n.pillars.year), month: pillarJson(n.pillars.month), day: pillarJson(n.pillars.day), hour: pillarJson(n.pillars.hour) },
      day_master: dayMasterJson(n.analysis),
      day_master_life_stages: Object.fromEntries((["year", "month", "day", "hour"] as const).map((s) => [s, n.pillars[s] ? lifeStageOf(n.pillars.day.stem, n.pillars[s].branch) : null])),
      six_relations: relativesOf(n).map((r) => ({ relative: r.relative, ten_gods: r.gods, stand_in: r.standIn, on_stems: r.open, hidden_in: r.hidden, palace: r.palace, favour: r.favour })),
      luck_pillars: n.luck.pillars.map((l) => ({ pillar: l.pillar.hanzi, life_stage: lifeStageOf(n.pillars.day.stem, l.pillar.branch), start_year: l.startYear, end_year: l.endYear })),
    },
    ...(compact(ctx.extra) as Record<string, unknown>),
  };
}

export function buildPrompt(question: string, payload: unknown): string {
  return [
    "You are an expert classical Chinese metaphysics advisor. Analyze the deterministic chart data below.",
    "STRICT RULE: Do NOT recalculate dates, solar terms, stems, branches, or Qimen Ju numbers. Rely exclusively on the pre-computed JSON data and active school parameters provided below.",
    "",
    "### User Context & Question:",
    question.trim() || "Please interpret this chart for me.",
    "",
    "### Deterministic Metaphysics Payload (JSON):",
    "```json",
    JSON.stringify(payload, null, 2),
    "```",
  ].join("\n");
}
