"use client";

import type { ReactNode } from "react";
import { usePreferences } from "../PreferencesProvider";

/** Working behind an answer (UI_UX §0.7): always open in Practitioner mode, one tap away in Advisor mode. */
export function Technical({ summary, children }: { summary: string; children: ReactNode }) {
  const { mode } = usePreferences();
  if (mode === "practitioner") return <>{children}</>;
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-ink-soft hover:text-ink">{summary}</summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
