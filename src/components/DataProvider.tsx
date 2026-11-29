"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Database } from "sql.js";
import { getSetting, listProfiles, setSetting, type Profile } from "@/db/repo";
import { getDbClient, type DbClient } from "@/db/sqliteClient";

/** Where "now" is evaluated (D9). Stored in settings.current_location. */
export interface AppLocation {
  label: string | null;
  lat: number | null;
  lng: number | null;
  tz: string;
}

const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

interface DataContext {
  status: "loading" | "ready" | "error";
  error: string | null;
  client: DbClient | null;
  /** Increments after every write in any tab; use it as a dependency to re-query. */
  version: number;
  profiles: Profile[];
  activeProfile: Profile | null;
  setActiveProfileId(id: string): void;
  location: AppLocation;
  locationIsSet: boolean;
  saveLocation(loc: AppLocation): Promise<void>;
  write: <T>(fn: (db: Database) => T) => Promise<T>;
}

const Ctx = createContext<DataContext | null>(null);
const ACTIVE_KEY = "active_profile_id";

function readActiveId(): string | null {
  try { return localStorage.getItem(ACTIVE_KEY); } catch { return null; }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<DbClient | null>(null);
  const [status, setStatus] = useState<DataContext["status"]>("loading");
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only storage read
    setActiveId(readActiveId());
    getDbClient()
      .then((c) => {
        setClient(c);
        setStatus("ready");
        unsub = c.subscribe(() => setVersion((v) => v + 1));
      })
      .catch((e: unknown) => {
        setStatus("error");
        setError(e instanceof Error ? e.message : String(e));
      });
    return () => unsub?.();
  }, []);

  const profiles = useMemo(() => (client ? client.read(listProfiles) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `version` signals that the database changed
    [client, version]);

  const storedLocation = useMemo(() => (client ? client.read((db) => getSetting<AppLocation>(db, "current_location")) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `version` signals that the database changed
    [client, version]);

  const activeProfile = profiles.find((p) => p.id === activeId) ?? profiles[0] ?? null;

  const setActiveProfileId = useCallback((id: string) => {
    setActiveId(id);
    try { localStorage.setItem(ACTIVE_KEY, id); } catch { /* session only */ }
  }, []);

  const write = useCallback(<T,>(fn: (db: Database) => T): Promise<T> => {
    if (!client) return Promise.reject(new Error("Database not ready"));
    return client.write(fn);
  }, [client]);

  const saveLocation = useCallback(async (loc: AppLocation) => { await write((db) => setSetting(db, "current_location", loc)); }, [write]);

  const value: DataContext = {
    status, error, client, version, profiles, activeProfile, setActiveProfileId,
    location: storedLocation ?? { label: null, lat: null, lng: null, tz: deviceZone() },
    locationIsSet: storedLocation !== null,
    saveLocation,
    write,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData(): DataContext {
  const v = useContext(Ctx);
  if (!v) throw new Error("useData must be used inside <DataProvider>");
  return v;
}
