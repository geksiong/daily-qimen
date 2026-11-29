/**
 * Browser database client (docs/DATA_MODEL.md §4).
 * sql.js in memory, persisted to IndexedDB after every write.
 *
 * Multi-tab safety: every write runs inside a Web Lock. If another tab has written since we last
 * loaded, we reload from IndexedDB first, so no tab overwrites another's changes. Tabs announce
 * writes over a BroadcastChannel, and listeners re-query.
 */
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { get as idbGet, set as idbSet } from "idb-keyval";
import { migrate, validateBackup } from "./repo";

const IDB_KEY = "bazi_qimen_sqlite_db";
const LOCK_NAME = "daily-qimen-db-write";
const CHANNEL = "daily-qimen-db";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export interface DbClient {
  /** Synchronous read against the in-memory database. */
  read<T>(fn: (db: Database) => T): T;
  /** Runs `fn` in a transaction under the cross-tab write lock, then persists. */
  write<T>(fn: (db: Database) => T): Promise<T>;
  exportBytes(): Uint8Array;
  /** Validates, then replaces the database. Returns the previous bytes so the UI can offer them as a download. */
  importBytes(bytes: Uint8Array): Promise<{ ok: true; previous: Uint8Array } | { ok: false; reason: string }>;
  subscribe(listener: () => void): () => void;
  /** False when IndexedDB is unavailable (e.g. some private windows): data lasts for this tab only. */
  readonly persistent: boolean;
  /** Ask the browser not to evict our storage. Resolves to whether it agreed. */
  requestPersistence(): Promise<boolean>;
}

let clientPromise: Promise<DbClient> | null = null;

export function getDbClient(): Promise<DbClient> {
  if (typeof window === "undefined") return Promise.reject(new Error("The database is browser-only."));
  clientPromise ??= createClient().catch((e) => {
    clientPromise = null; // allow a retry
    throw e;
  });
  return clientPromise;
}

async function loadBytes(): Promise<{ bytes: Uint8Array | undefined; persistent: boolean }> {
  try {
    return { bytes: await idbGet<Uint8Array>(IDB_KEY), persistent: true };
  } catch {
    return { bytes: undefined, persistent: false };
  }
}

function open(SQL: SqlJsStatic, bytes?: Uint8Array): Database {
  const db = new SQL.Database(bytes);
  migrate(db); // also enables foreign keys
  return db;
}

async function withLock<T>(fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) return navigator.locks.request(LOCK_NAME, fn);
  return fn();
}

async function createClient(): Promise<DbClient> {
  const SQL = await initSqlJs({ locateFile: (file) => `${BASE_PATH}/wasm/${file}` });
  const loaded = await loadBytes();
  const persistent = loaded.persistent;
  let db = open(SQL, loaded.bytes);
  let staleFromOtherTab = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());

  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL) : null;

  const persist = async () => {
    const bytes = db.export();
    db.run("PRAGMA foreign_keys = ON"); // export() can reset connection pragmas
    if (persistent) await idbSet(IDB_KEY, bytes);
  };

  const reload = async () => {
    const { bytes } = await loadBytes();
    if (!bytes) return;
    const next = open(SQL, bytes);
    db.close();
    db = next;
    staleFromOtherTab = false;
  };

  if (!loaded.bytes) await persist(); // first run: store the freshly migrated schema

  channel?.addEventListener("message", (e) => {
    if (e.data !== "changed") return;
    staleFromOtherTab = true;
    void reload().then(notify);
  });

  return {
    persistent,
    read: (fn) => fn(db),
    write: (fn) =>
      withLock(async () => {
        if (staleFromOtherTab) await reload();
        db.run("BEGIN");
        let result;
        try {
          result = fn(db);
          db.run("COMMIT");
        } catch (e) {
          db.run("ROLLBACK");
          throw e;
        }
        await persist();
        channel?.postMessage("changed");
        notify();
        return result;
      }),
    exportBytes: () => {
      const bytes = db.export();
      db.run("PRAGMA foreign_keys = ON");
      return bytes;
    },
    importBytes: (bytes) =>
      withLock(async () => {
        const check = validateBackup(SQL, bytes);
        if (!check.ok) return check;
        const previous = db.export();
        const next = open(SQL, bytes);
        db.close();
        db = next;
        await persist();
        channel?.postMessage("changed");
        notify();
        return { ok: true as const, previous };
      }),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    requestPersistence: async () => {
      try {
        return (await navigator.storage?.persist?.()) ?? false;
      } catch {
        return false;
      }
    },
  };
}
