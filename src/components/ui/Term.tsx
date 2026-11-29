"use client";

import { term } from "@/engine/glossary";
import { usePreferences } from "../PreferencesProvider";
import { Zh } from "./Zh";

interface TermProps {
  id: string;
  /** Force an order regardless of mode (e.g. nav labels are always hanzi-first). */
  order?: "auto" | "hanzi_first" | "english_first";
  className?: string;
}

/**
 * Bilingual term (UI §0.6).
 * Advisor: "Open Door 开门". Practitioner: "开门 Kāi · Open" (pinyin hidden when chinese_labels = hanzi_only).
 */
export function Term({ id, order = "auto", className = "" }: TermProps) {
  const { mode, chineseLabels } = usePreferences();
  const t = term(id);
  const hanziFirst = order === "hanzi_first" || (order === "auto" && mode === "practitioner");
  const aria = `${t.english}, ${t.pinyin}`;
  const tip = [`${t.hanzi} · ${t.pinyin} · ${t.english}`, t.meaning].filter(Boolean).join("\n");

  return (
    <span aria-label={aria} title={tip} className={`inline-flex items-baseline gap-1.5 ${className}`}>
      {hanziFirst ? (
        <>
          <Zh aria-hidden className="font-medium">{t.hanzi}</Zh>
          <small aria-hidden className="text-[0.8em] text-ink-soft">
            {chineseLabels === "with_pinyin" ? <><i>{t.pinyin}</i> · </> : null}
            {t.english}
          </small>
        </>
      ) : (
        <>
          <span aria-hidden>{t.english}</span>
          <Zh aria-hidden className="text-[0.85em] text-ink-soft">{t.hanzi}</Zh>
        </>
      )}
    </span>
  );
}
