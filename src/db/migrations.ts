/**
 * Schema migrations (docs/DATA_MODEL.md §1, §3). Index i holds migration i + 1.
 * Never edit a shipped migration: append a new one.
 */
export const MIGRATIONS: readonly string[] = [
  /* 1 */ `
CREATE TABLE profiles (
  id                    TEXT PRIMARY KEY,
  name                  TEXT NOT NULL,
  birth_date            TEXT NOT NULL,
  birth_time            TEXT,
  birth_tz              TEXT NOT NULL,
  birth_city            TEXT,
  birth_lat             REAL,
  birth_lng             REAL,
  luck_direction_basis  TEXT NOT NULL CHECK (luck_direction_basis IN ('M','F')),
  school_config_json    TEXT NOT NULL,
  created_at            TEXT NOT NULL,
  updated_at            TEXT NOT NULL
);

CREATE TABLE journal_entries (
  id                    TEXT PRIMARY KEY,
  profile_id            TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kind                  TEXT NOT NULL CHECK (kind IN ('qimen','tongshu_date','today_banner')),
  intent                TEXT NOT NULL,
  question              TEXT,
  event_at_utc          TEXT NOT NULL,
  location_json         TEXT NOT NULL,
  chart_inputs_json     TEXT NOT NULL,
  chart_snapshot_json   TEXT NOT NULL,
  banner_state          TEXT,
  engine_version        TEXT NOT NULL,
  notes                 TEXT,
  review_date           TEXT,
  outcome               TEXT CHECK (outcome IN ('accurate','partial','inaccurate')),
  outcome_notes         TEXT,
  outcome_logged_at     TEXT,
  created_at            TEXT NOT NULL,
  updated_at            TEXT NOT NULL
);
CREATE INDEX idx_journal_profile_created ON journal_entries(profile_id, created_at DESC);
CREATE INDEX idx_journal_review ON journal_entries(review_date) WHERE outcome IS NULL;

CREATE TABLE daily_flags (
  profile_id            TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  local_date            TEXT NOT NULL,
  is_fixed_deadline     INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_id, local_date)
);

CREATE TABLE settings (
  key                   TEXT PRIMARY KEY,
  value_json            TEXT NOT NULL
);
`,
];

export const LATEST_VERSION = MIGRATIONS.length;
export const REQUIRED_TABLES = ["profiles", "journal_entries", "daily_flags", "settings"] as const;
