"use client";

import type { HourEvaluation } from "@/engine/dateFinder";
import { PALACE_INFO } from "@/engine/glossary";
import type { BestWindow } from "@/engine/today";
import { DIRECTION_NAME, formatRange, shiChenHanzi } from "@/lib/format";
import { Zh } from "../ui/Zh";
import { ZhTerms } from "../ui/ZhTerms";

export const GLYPH = { green: "✓", amber: "~", red: "✕" } as const;
const WORD = { green: "Strong", amber: "Mixed", red: "Weak" } as const;

/** The day's Shi Chen as clickable blocks (UI_UX §3, DOMAIN §8). `plain` leads with clock times and adds the hour name after (Advisor). */
export function Scrubber({ hours, zone, currentIndex, selectedIndex, best, onSelect, plain = false }: {
  hours: HourEvaluation[]; zone: string; currentIndex: number; selectedIndex: number; best: BestWindow | null; onSelect(i: number): void; plain?: boolean;
}) {
  const sel = hours[selectedIndex]!;
  return (
    <section aria-labelledby="scrubber-h">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="scrubber-h" className="flex items-baseline gap-2">
          {plain ? <span className="text-lg font-medium">Today&rsquo;s hours <Zh className="text-sm font-normal text-ink-soft">十二时辰</Zh></span> : <>
            <Zh serif className="text-xl">十二时辰</Zh>
            <span className="text-sm text-ink-soft">Today&rsquo;s two-hour windows</span>
          </>}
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
              aria-label={`${shiChenHanzi(h.window.branch, h.window.part)}, ${formatRange(h.window.startEpochMs, h.window.endEpochMs, zone)}, ${WORD[h.colour]}${i === currentIndex ? ", now" : ""}${i === best?.index ? ", best time left" : ""}`}
              onClick={() => onSelect(i)}
              className={`st-${h.colour} relative flex flex-col items-center rounded-[var(--radius-card)] px-1 py-2 text-center outline-offset-2 transition ${
                selected ? "ring-2 ring-ink" : i < currentIndex ? "opacity-50 hover:opacity-100" : "opacity-85 hover:opacity-100"
              }`}
            >
              {!plain && <Zh serif aria-hidden className="text-lg leading-none">{shiChenHanzi(h.window.branch, h.window.part).replace("时", "")}</Zh>}
              <span aria-hidden className={plain ? "text-xs font-medium tabular-nums" : "mt-1 text-[0.65rem] tabular-nums"}>{formatRange(h.window.startEpochMs, h.window.endEpochMs, zone).split("–")[0]}</span>
              {plain && <Zh aria-hidden className="text-[0.7rem]">{shiChenHanzi(h.window.branch, h.window.part)}</Zh>}
              <span aria-hidden className="text-[0.7rem] font-semibold">{GLYPH[h.colour]}{i === best?.index && " Best"}</span>
              {i === currentIndex && <span aria-hidden className="absolute -top-1 right-1 h-2 w-2 rounded-full bg-cinnabar" />}
            </button>
          );
        })}
      </div>
      {plain ? (
        <p className="mt-3 text-sm" aria-live="polite">
          <span className="font-medium tabular-nums">{formatRange(sel.window.startEpochMs, sel.window.endEpochMs, zone)}</span><ZhTerms terms={[shiChenHanzi(sel.window.branch, sel.window.part)]} />: {WORD[sel.colour].toLowerCase()}
          {sel.direction && <>, face {DIRECTION_NAME[PALACE_INFO[sel.direction.facing].direction]!.toLowerCase()}<ZhTerms terms={[PALACE_INFO[sel.direction.facing].directionHanzi]} /></>}.
          <span className="mt-1 block text-xs text-ink-soft">✓ strong · ~ mixed · ✕ weak, for the topic you chose. Faded hours have passed.</span>
        </p>
      ) : <p className="mt-2 text-xs text-ink-soft">✓ Yellow Path, no clash with your day branch and favourable Qimen · ~ two of three · ✕ one or none. Best needs favourable Qimen.</p>}
    </section>
  );
}
