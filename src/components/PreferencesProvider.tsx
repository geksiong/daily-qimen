"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type UiMode = "advisor" | "practitioner";
export type ChineseLabels = "with_pinyin" | "hanzi_only";
export type Theme = "system" | "light" | "dark";

interface Preferences {
  mode: UiMode;
  chineseLabels: ChineseLabels;
  theme: Theme;
  setMode(m: UiMode): void;
  setChineseLabels(c: ChineseLabels): void;
  setTheme(t: Theme): void;
}

const Ctx = createContext<Preferences | null>(null);

// localStorage is a convenience only (ARCHITECTURE §1): every access is guarded and the app works without it.
// TODO(db): `chinese_labels` moves to the SQLite `settings` table once src/db/sqliteClient.ts exists (DATA_MODEL §2).
function read<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: preference lasts for this session only */
  }
}

function applyTheme(theme: Theme): void {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  // Server render and first client render use defaults; stored values load after mount (no hydration mismatch).
  const [mode, setModeState] = useState<UiMode>("advisor");
  const [chineseLabels, setLabelsState] = useState<ChineseLabels>("with_pinyin");
  const [theme, setThemeState] = useState<Theme>("system");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load of client-only storage
    setModeState(read("ui_mode", ["advisor", "practitioner"] as const, "advisor"));
    setLabelsState(read("chinese_labels", ["with_pinyin", "hanzi_only"] as const, "with_pinyin"));
    setThemeState(read("theme", ["system", "light", "dark"] as const, "system"));
  }, []);

  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const setMode = useCallback((m: UiMode) => { setModeState(m); write("ui_mode", m); }, []);
  const setChineseLabels = useCallback((c: ChineseLabels) => { setLabelsState(c); write("chinese_labels", c); }, []);
  const setTheme = useCallback((t: Theme) => { setThemeState(t); write("theme", t); applyTheme(t); }, []);

  const value = useMemo(
    () => ({ mode, chineseLabels, theme, setMode, setChineseLabels, setTheme }),
    [mode, chineseLabels, theme, setMode, setChineseLabels, setTheme],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePreferences(): Preferences {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePreferences must be used inside <PreferencesProvider>");
  return v;
}
