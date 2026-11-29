/**
 * Data access over any sql.js Database (browser or Node tests). No IndexedDB or DOM here.
 * docs/DATA_MODEL.md.
 */
import type { Database, SqlJsStatic, SqlValue } from "sql.js";
import { isIntent, type Intent } from "@/engine/intents";
import { parseBirth } from "@/engine/natal";
import { parseSchoolConfig, type SchoolConfig } from "@/engine/schoolConfig";
import { LATEST_VERSION, MIGRATIONS, REQUIRED_TABLES } from "./migrations";

// ── Helpers ─────────────────────────────────────────────────────────────────

type Row = Record<string, SqlValue>;

function all(db: Database, sql: string, params: SqlValue[] = []): Row[] {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows: Row[] = [];
    while (stmt.step()) rows.push(stmt.getAsObject() as Row);
    return rows;
  } finally {
    stmt.free();
  }
}
const one = (db: Database, sql: string, params: SqlValue[] = []): Row | null => all(db, sql, params)[0] ?? null;

export const nowIso = () => new Date().toISOString();

/** UUID v4 that also works on plain-http origins, where crypto.randomUUID is unavailable. */
export function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function userVersion(db: Database): number {
  return Number(one(db, "PRAGMA user_version")?.user_version ?? 0);
}

/** Apply pending migrations, each in its own transaction (DATA_MODEL §3). Returns the new version. */
export function migrate(db: Database): number {
  db.run("PRAGMA foreign_keys = ON");
  let v = userVersion(db);
  if (v > LATEST_VERSION) throw new Error(`Database version ${v} is newer than this app (${LATEST_VERSION}). Update the app.`);
  while (v < LATEST_VERSION) {
    db.run("BEGIN");
    try {
      db.run(MIGRATIONS[v]!);
      db.run(`PRAGMA user_version = ${v + 1}`);
      db.run("COMMIT");
    } catch (e) {
      db.run("ROLLBACK");
      throw e;
    }
    v++;
  }
  return v;
}

/** Validate a backup file before it replaces the current database (DATA_MODEL §4). */
export function validateBackup(SQL: SqlJsStatic, bytes: Uint8Array): { ok: true; version: number } | { ok: false; reason: string } {
  let db: Database | null = null;
  try {
    db = new SQL.Database(bytes);
    const integrity = String(one(db, "PRAGMA integrity_check")?.integrity_check ?? "");
    if (integrity !== "ok") return { ok: false, reason: `Integrity check failed: ${integrity}` };
    const tables = new Set(all(db, "SELECT name FROM sqlite_master WHERE type = 'table'").map((r) => String(r.name)));
    const missing = REQUIRED_TABLES.filter((t) => !tables.has(t));
    if (missing.length) return { ok: false, reason: `Not a Daily Qimen backup (missing ${missing.join(", ")})` };
    const version = userVersion(db);
    if (version > LATEST_VERSION) return { ok: false, reason: `Backup is from a newer app version (${version})` };
    return { ok: true, version };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "Unreadable file" };
  } finally {
    db?.close();
  }
}

// ── Profiles ────────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  name: string;
  birthDate: string;
  birthTime: string | null;
  birthTz: string;
  birthCity: string | null;
  birthLat: number | null;
  birthLng: number | null;
  luckDirectionBasis: "M" | "F";
  schoolConfig: SchoolConfig;
  createdAt: string;
  updatedAt: string;
}

export type ProfileInput = Omit<Profile, "id" | "createdAt" | "updatedAt">;

export function validateProfile(p: ProfileInput): string[] {
  const errors: string[] = [];
  if (!p.name.trim()) errors.push("Name is required.");
  try { parseBirth(p.birthDate, p.birthTime); } catch (e) { errors.push((e as Error).message); }
  try { new Intl.DateTimeFormat("en", { timeZone: p.birthTz }); } catch { errors.push(`Unknown time zone "${p.birthTz}".`); }
  if ((p.birthLat === null) !== (p.birthLng === null)) errors.push("Latitude and longitude must both be set or both be empty.");
  if (p.birthLat !== null && (p.birthLat < -90 || p.birthLat > 90)) errors.push("Latitude must be between −90 and 90.");
  if (p.birthLng !== null && (p.birthLng < -180 || p.birthLng > 180)) errors.push("Longitude must be between −180 and 180.");
  if (p.luckDirectionBasis !== "M" && p.luckDirectionBasis !== "F") errors.push("Choose a luck-cycle direction.");
  return errors;
}

const toProfile = (r: Row): Profile => ({
  id: String(r.id),
  name: String(r.name),
  birthDate: String(r.birth_date),
  birthTime: r.birth_time === null ? null : String(r.birth_time),
  birthTz: String(r.birth_tz),
  birthCity: r.birth_city === null ? null : String(r.birth_city),
  birthLat: r.birth_lat === null ? null : Number(r.birth_lat),
  birthLng: r.birth_lng === null ? null : Number(r.birth_lng),
  luckDirectionBasis: r.luck_direction_basis === "F" ? "F" : "M",
  schoolConfig: parseSchoolConfig(String(r.school_config_json)),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
});

export const listProfiles = (db: Database): Profile[] => all(db, "SELECT * FROM profiles ORDER BY created_at").map(toProfile);

export function getProfile(db: Database, id: string): Profile | null {
  const r = one(db, "SELECT * FROM profiles WHERE id = ?", [id]);
  return r ? toProfile(r) : null;
}

export function createProfile(db: Database, input: ProfileInput): Profile {
  const errors = validateProfile(input);
  if (errors.length) throw new Error(errors.join(" "));
  const id = uuid();
  const t = nowIso();
  db.run(
    `INSERT INTO profiles (id, name, birth_date, birth_time, birth_tz, birth_city, birth_lat, birth_lng,
       luck_direction_basis, school_config_json, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [id, input.name.trim(), input.birthDate, input.birthTime, input.birthTz, input.birthCity, input.birthLat, input.birthLng,
      input.luckDirectionBasis, JSON.stringify(parseSchoolConfig(input.schoolConfig)), t, t],
  );
  return getProfile(db, id)!;
}

export function updateProfile(db: Database, id: string, patch: Partial<ProfileInput>): Profile {
  const current = getProfile(db, id);
  if (!current) throw new Error("Profile not found.");
  const next: ProfileInput = { ...current, ...patch };
  const errors = validateProfile(next);
  if (errors.length) throw new Error(errors.join(" "));
  db.run(
    `UPDATE profiles SET name=?, birth_date=?, birth_time=?, birth_tz=?, birth_city=?, birth_lat=?, birth_lng=?,
       luck_direction_basis=?, school_config_json=?, updated_at=? WHERE id=?`,
    [next.name.trim(), next.birthDate, next.birthTime, next.birthTz, next.birthCity, next.birthLat, next.birthLng,
      next.luckDirectionBasis, JSON.stringify(parseSchoolConfig(next.schoolConfig)), nowIso(), id],
  );
  return getProfile(db, id)!;
}

export function deleteProfile(db: Database, id: string): void {
  db.run("DELETE FROM profiles WHERE id = ?", [id]);
}

// ── Journal ─────────────────────────────────────────────────────────────────

export type JournalKind = "qimen" | "tongshu_date" | "today_banner";
export type Outcome = "accurate" | "partial" | "inaccurate";

export interface JournalEntry {
  id: string;
  profileId: string;
  kind: JournalKind;
  intent: Intent;
  question: string | null;
  eventAtUtc: string;
  location: { city?: string; lat?: number; lng?: number; tz: string };
  chartInputs: unknown;
  chartSnapshot: unknown;
  bannerState: string | null;
  engineVersion: string;
  notes: string | null;
  reviewDate: string | null;
  outcome: Outcome | null;
  outcomeNotes: string | null;
  outcomeLoggedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type JournalInput = Pick<JournalEntry,
  "profileId" | "kind" | "intent" | "question" | "eventAtUtc" | "location" | "chartInputs" | "chartSnapshot" | "bannerState" | "engineVersion" | "notes" | "reviewDate">;

const str = (v: SqlValue) => (v === null ? null : String(v));
const toEntry = (r: Row): JournalEntry => ({
  id: String(r.id),
  profileId: String(r.profile_id),
  kind: String(r.kind) as JournalKind,
  intent: isIntent(r.intent) ? r.intent : "general",
  question: str(r.question),
  eventAtUtc: String(r.event_at_utc),
  location: JSON.parse(String(r.location_json)),
  chartInputs: JSON.parse(String(r.chart_inputs_json)),
  chartSnapshot: JSON.parse(String(r.chart_snapshot_json)),
  bannerState: str(r.banner_state),
  engineVersion: String(r.engine_version),
  notes: str(r.notes),
  reviewDate: str(r.review_date),
  outcome: (str(r.outcome) as Outcome | null),
  outcomeNotes: str(r.outcome_notes),
  outcomeLoggedAt: str(r.outcome_logged_at),
  createdAt: String(r.created_at),
  updatedAt: String(r.updated_at),
});

export function createEntry(db: Database, e: JournalInput): JournalEntry {
  const id = uuid();
  const t = nowIso();
  db.run(
    `INSERT INTO journal_entries (id, profile_id, kind, intent, question, event_at_utc, location_json, chart_inputs_json,
       chart_snapshot_json, banner_state, engine_version, notes, review_date, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [id, e.profileId, e.kind, e.intent, e.question, e.eventAtUtc, JSON.stringify(e.location), JSON.stringify(e.chartInputs),
      JSON.stringify(e.chartSnapshot), e.bannerState, e.engineVersion, e.notes, e.reviewDate, t, t],
  );
  return getEntry(db, id)!;
}

export function getEntry(db: Database, id: string): JournalEntry | null {
  const r = one(db, "SELECT * FROM journal_entries WHERE id = ?", [id]);
  return r ? toEntry(r) : null;
}

export const listEntries = (db: Database, profileId: string): JournalEntry[] =>
  all(db, "SELECT * FROM journal_entries WHERE profile_id = ? ORDER BY created_at DESC", [profileId]).map(toEntry);

/** Entries whose review date has arrived and that have no outcome yet. `today` is "YYYY-MM-DD". */
export const dueForReview = (db: Database, profileId: string, today: string): JournalEntry[] =>
  all(db, "SELECT * FROM journal_entries WHERE profile_id = ? AND outcome IS NULL AND review_date IS NOT NULL AND review_date <= ? ORDER BY review_date",
    [profileId, today]).map(toEntry);

export function updateEntryNotes(db: Database, id: string, notes: string | null, reviewDate: string | null): void {
  db.run("UPDATE journal_entries SET notes = ?, review_date = ?, updated_at = ? WHERE id = ?", [notes, reviewDate, nowIso(), id]);
}

export function setOutcome(db: Database, id: string, outcome: Outcome | null, outcomeNotes: string | null): void {
  const t = nowIso();
  db.run("UPDATE journal_entries SET outcome = ?, outcome_notes = ?, outcome_logged_at = ?, updated_at = ? WHERE id = ?",
    [outcome, outcomeNotes, outcome ? t : null, t, id]);
}

export function deleteEntry(db: Database, id: string): void {
  db.run("DELETE FROM journal_entries WHERE id = ?", [id]);
}

// ── Accuracy stats (DATA_MODEL §6) ──────────────────────────────────────────

export const MIN_SAMPLE = 5;
const OUTCOME_SCORE: Record<Outcome, number> = { accurate: 1, partial: 0.5, inaccurate: 0 };

export interface AccuracyGroup { key: string; n: number; score: number | null }
export interface AccuracyStats {
  overall: AccuracyGroup;
  byIntent: AccuracyGroup[];
  byBannerState: AccuracyGroup[];
  byKind: AccuracyGroup[];
}

export function accuracyStats(db: Database, profileId: string): AccuracyStats {
  const rows = all(db, "SELECT intent, banner_state, kind, outcome FROM journal_entries WHERE profile_id = ? AND outcome IS NOT NULL", [profileId]);
  const group = (key: string, rs: Row[]): AccuracyGroup => ({
    key,
    n: rs.length,
    score: rs.length >= MIN_SAMPLE ? rs.reduce((s, r) => s + OUTCOME_SCORE[r.outcome as Outcome], 0) / rs.length : null,
  });
  const by = (col: string) => {
    const m = new Map<string, Row[]>();
    for (const r of rows) {
      if (r[col] === null) continue;
      const k = String(r[col]);
      m.set(k, [...(m.get(k) ?? []), r]);
    }
    return [...m.entries()].map(([k, rs]) => group(k, rs)).sort((a, b) => b.n - a.n);
  };
  return { overall: group("overall", rows), byIntent: by("intent"), byBannerState: by("banner_state"), byKind: by("kind") };
}

// ── Daily flags & settings ──────────────────────────────────────────────────

export function getFixedDeadline(db: Database, profileId: string, localDate: string): boolean {
  return Number(one(db, "SELECT is_fixed_deadline FROM daily_flags WHERE profile_id = ? AND local_date = ?", [profileId, localDate])?.is_fixed_deadline ?? 0) === 1;
}

export function setFixedDeadline(db: Database, profileId: string, localDate: string, value: boolean): void {
  db.run(
    `INSERT INTO daily_flags (profile_id, local_date, is_fixed_deadline) VALUES (?,?,?)
     ON CONFLICT(profile_id, local_date) DO UPDATE SET is_fixed_deadline = excluded.is_fixed_deadline`,
    [profileId, localDate, value ? 1 : 0],
  );
}

export function getSetting<T>(db: Database, key: string): T | null {
  const r = one(db, "SELECT value_json FROM settings WHERE key = ?", [key]);
  if (!r) return null;
  try { return JSON.parse(String(r.value_json)) as T; } catch { return null; }
}

export function setSetting(db: Database, key: string, value: unknown): void {
  db.run(
    "INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json",
    [key, JSON.stringify(value)],
  );
}
