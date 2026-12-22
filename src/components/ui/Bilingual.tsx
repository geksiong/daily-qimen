"use client";

import { usePreferences } from "../PreferencesProvider";
import { Zh } from "./Zh";

/** A bilingual label that is not a glossary term: same order rule as <Term> (UI_UX §0.6), without pinyin or a tooltip. */
export function Bilingual({ hanzi, english, serif = false }: { hanzi: string; english: string; serif?: boolean }) {
  const { mode } = usePreferences();
  const zh = <Zh serif={serif}>{hanzi}</Zh>;
  return mode === "practitioner" ? <>{zh} {english}</> : <>{english} {zh}</>;
}
