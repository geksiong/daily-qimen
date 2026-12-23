"use client";

import type { HourEvaluation } from "@/engine/dateFinder";
import { formatRange, shiChenHanzi } from "@/lib/format";
import { Zh } from "../ui/Zh";

export const GLYPH = { green: "✓", amber: "~", red: "✕" } as const;
const WORD = { green: "favourable", amber: "mixed", red: "unfavourable" } as const;

/** Tier 4: the day's Shi Chen as clickable blocks (UI_UX §3, DOMAIN §8). */
export function Scrubber({ hours, zone, currentIndex, selectedIndex, onSelect }: {
  hours: HourEvaluation[]; zone: string; currentIndex: number; selectedIndex: number; onSelect(i: number): void;
}) {
  return (
    <section aria-labelledby="scrubber-h">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="scrubber-h" className="flex items-baseline gap-2">
          <Zh serif className="text-xl">十二时辰</Zh>
          <span className="text-sm text-ink-soft">Today&rsquo;s two-hour windows</span>
        </h2>
        {selectedIndex !== currentIndex && (
          <button type="button" onClick={() => onSelect(currentIndex)} className="rounded-full border border-hairline px-3 py-0.5 text-xs hover:border-ink-faint">
            Now
          </button>
        )}
      </div>
      <div role="listbox" aria-label="Two-hour windows" className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12">
        {hours.map((h, i) => {
          const selected = i === selectedIndex;
          return (
            <button
              key={`${h.window.branch}-${h.window.part ?? ""}`}
              type="button"
              role="option"
              aria-selected={selected}
              aria-label={`${shiChenHanzi(h.window.branch, h.window.part)}, ${formatRange(h.window.startEpochMs, h.window.endEpochMs, zone)}, ${WORD[h.colour]}${i === currentIndex ? ", now" : ""}`}
              onClick={() => onSelect(i)}
              className={`st-${h.colour} relative flex flex-col items-center rounded-[var(--radius-card)] px-1 py-2 text-center outline-offset-2 transition ${
                selected ? "ring-2 ring-ink" : "opacity-85 hover:opacity-100"
              }`}
            >
              <Zh serif aria-hidden className="text-lg leading-none">{shiChenHanzi(h.window.branch, h.window.part).replace("时", "")}</Zh>
              <span aria-hidden className="mt-1 text-[0.6rem] tabular-nums opacity-80">{formatRange(h.window.startEpochMs, h.window.endEpochMs, zone).split("–")[0]}</span>
              <span aria-hidden className="text-[0.7rem] font-semibold">{GLYPH[h.colour]}</span>
              {i === currentIndex && <span aria-hidden className="absolute -top-1 right-1 h-2 w-2 rounded-full bg-cinnabar" />}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-ink-faint">✓ Yellow Path, no personal clash and a good Qimen door · ~ two of three · ✕ one or none</p>
    </section>
  );
}
