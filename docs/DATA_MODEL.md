# Data Model & Persistence

The DDL below is migration 1 in `src/db/migrations.ts` (the single source of truth; there is no separate `schema.sql`). IDs are UUID v4 strings; timestamps are ISO-8601 UTC strings.

## 1. Schema (migration 1)
```sql
PRAGMA foreign_keys = ON;

CREATE TABLE profiles (
  id                    TEXT PRIMARY KEY,
  name                  TEXT NOT NULL,
  birth_date            TEXT NOT NULL,                 -- 'YYYY-MM-DD' local wall date
  birth_time            TEXT,                          -- 'HH:mm' local wall time; NULL = unknown (3-pillar mode)
  birth_tz              TEXT NOT NULL,                 -- IANA zone, e.g. 'Asia/Shanghai'
  birth_city            TEXT,                          -- display label
  birth_lat             REAL,                          -- NULL = unknown → TST disabled
  birth_lng             REAL,
  luck_direction_basis  TEXT NOT NULL CHECK (luck_direction_basis IN ('M','F')),
  school_config_json    TEXT NOT NULL,                 -- see DOMAIN_ENGINE_SPEC §2.1
  created_at            TEXT NOT NULL,
  updated_at            TEXT NOT NULL
);

CREATE TABLE journal_entries (
  id                    TEXT PRIMARY KEY,
  profile_id            TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kind                  TEXT NOT NULL CHECK (kind IN ('qimen','tongshu_date','today_banner')),
  intent                TEXT NOT NULL,                 -- Intent id (GLOSSARY §13)
  question              TEXT,
  event_at_utc          TEXT NOT NULL,                 -- instant the chart was cast for
  location_json         TEXT NOT NULL,                 -- {city, lat, lng, tz}
  chart_inputs_json     TEXT NOT NULL,                 -- everything needed to recompute
  chart_snapshot_json   TEXT NOT NULL,                 -- engine output at save time (source of truth for history)
  banner_state          TEXT,                          -- BannerState at save time, if any
  engine_version        TEXT NOT NULL,                 -- semver of src/engine
  notes                 TEXT,
  review_date           TEXT,                          -- 'YYYY-MM-DD'
  outcome               TEXT CHECK (outcome IN ('accurate','partial','inaccurate')),
  outcome_notes         TEXT,
  outcome_logged_at     TEXT,
  created_at            TEXT NOT NULL,
  updated_at            TEXT NOT NULL
);
CREATE INDEX idx_journal_profile_created ON journal_entries(profile_id, created_at DESC);
CREATE INDEX idx_journal_review ON journal_entries(review_date) WHERE outcome IS NULL;

CREATE TABLE daily_flags (                             -- no longer read or written; kept for older backups
  profile_id            TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  local_date            TEXT NOT NULL,                 -- 'YYYY-MM-DD' at current_location
  is_fixed_deadline     INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_id, local_date)
);

CREATE TABLE settings (
  key                   TEXT PRIMARY KEY,              -- 'current_location' | 'scrubber_day_start' | 'chinese_labels' | 'default_school_config' | 'year_reading:<profile_id>:<year>' (own forecast reading; deleted with the profile)
  value_json            TEXT NOT NULL
);

PRAGMA user_version = 1;
```

## 2. Where state lives
| State | Store |
|---|---|
| Profiles, journal, daily flags, `current_location` | SQLite (above) |
| `ui_mode`, `active_profile_id`, theme, last tab | `localStorage` (convenience only; app must work if it is empty) |

## 3. Migrations
`src/db/migrations/NNN_name.sql`, applied in order when `PRAGMA user_version` < latest, each inside a transaction that also sets the new `user_version`. Never edit a shipped migration.

## 4. Persistence rules (`src/db/sqliteClient.ts`)
- After each committed write, export the DB and save to IndexedDB key `bazi_qimen_sqlite_db`. If IndexedDB is unavailable, the app runs in memory and `client.persistent` is false.
- **Multi-tab safety:** every write runs inside a Web Lock (`daily-qimen-db-write`). A tab that has heard a `changed` message on `BroadcastChannel('daily-qimen-db')` reloads from IndexedDB before writing, so tabs never overwrite each other and all tabs stay writable. Writes persist immediately (no debounce).
- Call `navigator.storage.persist()` after the first profile is created; show a warning in Journal if denied.
- **Import `.sqlite`:** open in a scratch `sql.js` instance → `PRAGMA integrity_check` = `ok` → required tables present → `user_version` ≤ app's latest (then migrate). Auto-download a backup of the current DB before replacing it.
- **Export:** filename `daily-qimen-backup-YYYYMMDD.sqlite`.

## 5. Engine versioning
`src/engine/version.ts` exports `ENGINE_VERSION`. Bump minor when any output may change. Journal history always renders `chart_snapshot_json`. A "Recompute with current engine" action shows a diff and does not overwrite.

## 6. Journal accuracy stats
- Score: accurate = 1, partial = 0.5, inaccurate = 0.
- Show overall, then grouped by `intent`, `banner_state` and `kind`.
- Hide a group's percentage until it has n ≥ 5 logged outcomes ("3 of 5 needed").
- "Due for review" list: `review_date ≤ today AND outcome IS NULL`.
