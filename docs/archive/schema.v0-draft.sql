CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  birth_iso TEXT NOT NULL,
  birth_time_known INTEGER DEFAULT 1,
  city_name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  timezone_offset REAL NOT NULL,
  gender TEXT CHECK(gender IN ('M', 'F')) NOT NULL,
  school_config_json TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  system_type TEXT CHECK(system_type IN ('qimen', 'tongshu', 'bazi')) NOT NULL,
  target_datetime_iso TEXT NOT NULL,
  category TEXT NOT NULL,
  question_or_title TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  user_notes TEXT,
  outcome_rating TEXT CHECK(outcome_rating IN ('pending', 'accurate', 'partial', 'inaccurate')) DEFAULT 'pending',
  outcome_reflection TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);