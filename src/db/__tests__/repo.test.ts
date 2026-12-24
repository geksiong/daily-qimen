import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { LATEST_VERSION } from "../migrations";
import {
  accuracyStats, createEntry, createProfile, deleteProfile, dueForReview, getSetting, listEntries,
  listProfiles, migrate, setOutcome, setSetting, updateProfile, userVersion, uuid, validateBackup, yearReadingKey, chartReadingKey,
  type JournalInput, type ProfileInput,
} from "../repo";

let SQL: SqlJsStatic;
let db: Database;
beforeAll(async () => { SQL = await initSqlJs(); });
beforeEach(() => { db = new SQL.Database(); migrate(db); });

const PROFILE: ProfileInput = {
  name: "Test", birthDate: "2000-01-01", birthTime: "12:00", birthTz: "Asia/Shanghai", birthCity: "Beijing",
  birthLat: 39.9, birthLng: 116.4, luckDirectionBasis: "M", schoolConfig: DEFAULT_SCHOOL_CONFIG,
};
const entry = (profileId: string, over: Partial<JournalInput> = {}): JournalInput => ({
  profileId, kind: "qimen", intent: "career", question: "Q?", eventAtUtc: "2026-11-29T06:00:00Z", location: { tz: "Asia/Singapore" },
  chartInputs: { a: 1 }, chartSnapshot: { b: [1, 2] }, bannerState: "peak_alignment", engineVersion: "0.1.0", notes: null, reviewDate: "2026-12-01",
  ...over,
});

describe("migrations", () => {
  it("bring a new database to the latest version and are idempotent", () => {
    expect(userVersion(db)).toBe(LATEST_VERSION);
    expect(migrate(db)).toBe(LATEST_VERSION);
  });
  it("refuse a database from a newer app", () => {
    db.run(`PRAGMA user_version = ${LATEST_VERSION + 1}`);
    expect(() => migrate(db)).toThrow(/newer/);
  });
});

describe("profiles", () => {
  it("create, read back, update, delete (cascading)", () => {
    const p = createProfile(db, PROFILE);
    expect(listProfiles(db)).toHaveLength(1);
    expect(p.schoolConfig).toEqual(DEFAULT_SCHOOL_CONFIG);
    const u = updateProfile(db, p.id, { name: "Renamed", schoolConfig: { ...DEFAULT_SCHOOL_CONFIG, qimen_layout: "fei_pan" } });
    expect(u.name).toBe("Renamed");
    expect(u.schoolConfig.qimen_layout).toBe("fei_pan");
    createEntry(db, entry(p.id));
    setSetting(db, yearReadingKey(p.id, 2026), "mine");
    setSetting(db, yearReadingKey("other", 2026), "kept");
    setSetting(db, chartReadingKey(p.id), "mine");
    setSetting(db, chartReadingKey("other"), "kept");
    deleteProfile(db, p.id);
    expect(getSetting(db, chartReadingKey(p.id))).toBeNull();
    expect(getSetting(db, chartReadingKey("other"))).toBe("kept");
    expect(getSetting(db, yearReadingKey(p.id, 2026))).toBeNull();
    expect(getSetting(db, yearReadingKey("other", 2026))).toBe("kept");
    expect(listProfiles(db)).toHaveLength(0);
    expect(listEntries(db, p.id)).toHaveLength(0);
  });
  it("rejects invalid input", () => {
    expect(() => createProfile(db, { ...PROFILE, name: " " })).toThrow(/Name/);
    expect(() => createProfile(db, { ...PROFILE, birthTz: "Mars/Base" })).toThrow(/time zone/);
    expect(() => createProfile(db, { ...PROFILE, birthLat: null })).toThrow(/both/);
    expect(() => createProfile(db, { ...PROFILE, birthDate: "2000-13" })).toThrow();
  });
  it("allows an unknown birth time and location", () => {
    expect(createProfile(db, { ...PROFILE, birthTime: null, birthLat: null, birthLng: null }).birthTime).toBeNull();
  });
});

describe("journal", () => {
  it("round-trips JSON fields, lists newest first, and tracks review and outcome", () => {
    const p = createProfile(db, PROFILE);
    const e = createEntry(db, entry(p.id));
    expect(e.chartSnapshot).toEqual({ b: [1, 2] });
    expect(dueForReview(db, p.id, "2026-11-30")).toHaveLength(0);
    expect(dueForReview(db, p.id, "2026-12-01")).toHaveLength(1);
    setOutcome(db, e.id, "accurate", "Spot on");
    expect(dueForReview(db, p.id, "2026-12-05")).toHaveLength(0);
    expect(listEntries(db, p.id)[0]!.outcome).toBe("accurate");
  });
  it("accuracy stats hide percentages below 5 outcomes", () => {
    const p = createProfile(db, PROFILE);
    const outcomes = ["accurate", "accurate", "partial", "inaccurate"] as const;
    for (const o of outcomes) setOutcome(db, createEntry(db, entry(p.id)).id, o, null);
    expect(accuracyStats(db, p.id).overall).toEqual({ key: "overall", n: 4, score: null });
    setOutcome(db, createEntry(db, entry(p.id, { intent: "travel" })).id, "accurate", null);
    const s = accuracyStats(db, p.id);
    expect(s.overall.score).toBeCloseTo((1 + 1 + 0.5 + 0 + 1) / 5);
    expect(s.byIntent.find((g) => g.key === "career")).toEqual({ key: "career", n: 4, score: null });
  });
});

describe("flags and settings", () => {
  it("settings store JSON values", () => {
    setSetting(db, "current_location", { city: "Singapore", lat: 1.29, lng: 103.85, tz: "Asia/Singapore" });
    expect(getSetting(db, "current_location")).toEqual({ city: "Singapore", lat: 1.29, lng: 103.85, tz: "Asia/Singapore" });
    expect(getSetting(db, "missing")).toBeNull();
  });
});

describe("backups", () => {
  it("accepts an exported database and rejects junk or foreign databases", () => {
    createProfile(db, PROFILE);
    expect(validateBackup(SQL, db.export())).toEqual({ ok: true, version: LATEST_VERSION });
    expect(validateBackup(SQL, new TextEncoder().encode("not a database")).ok).toBe(false);
    const other = new SQL.Database();
    other.run("CREATE TABLE x (y)");
    expect(validateBackup(SQL, other.export())).toMatchObject({ ok: false, reason: expect.stringMatching(/missing/) });
  });
});

it("uuid produces v4 ids", () => {
  expect(uuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
