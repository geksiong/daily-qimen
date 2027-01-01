import Link from "next/link";
import { MEDICAL_NOTE } from "@/content/dateActions";
import { PALACE_INFO } from "@/engine/glossary";
import type { DirectionAdvice } from "@/engine/direction";
import type { Intent } from "@/engine/intents";
import type { DayAnswer, ReasonMark, TimeStrength } from "@/lib/dayAnswer";
import { DIRECTION_NAME } from "@/lib/format";
import { ZhTerms } from "../ui/ZhTerms";
import { inputClass } from "../ui/form";

export const MARK: Record<ReasonMark, { glyph: string; label: string; tone: string }> = {
  yes: { glyph: "✓", label: "In favour: ", tone: "text-[var(--ok-fg)]" },
  partly: { glyph: "~", label: "Partly: ", tone: "text-[var(--warn-fg)]" },
  no: { glyph: "✕", label: "Against: ", tone: "text-[var(--bad-fg)]" },
};
const SOURCE = { almanac: "The day", chart: "You", time: "The time" } as const;
export const EDGE = { green: "border-l-[var(--ok-fg)]", amber: "border-l-[var(--warn-fg)]", red: "border-l-[var(--bad-fg)]" } as const;

const STRENGTH: Record<TimeStrength, { label: string; tone: string }> = {
  strong: { label: "Strong", tone: "st-green" }, usable: { label: "Usable, not strong", tone: "st-amber" },
  mixed: { label: "Mixed", tone: "st-amber" }, weak: { label: "Weak", tone: "st-red" },
};

/** Advisor's one answer (UI_UX §3.1): the time and three plain reasons from the charts, then suggestions in the app's own words. */
export function AnswerCard({ answer: a, intent, direction, times, onFix }: {
  answer: DayAnswer; intent: Intent; direction: DirectionAdvice | null;
  /** Today's windows that have not ended, for someone whose time is fixed. */
  times: { index: number; range: string }[]; onFix(index: number | null): void;
}) {
  const open = a.kind === "good" || a.kind === "release";
  return (
    <section id="answer" aria-labelledby="answer-h" className={`ink-settle scroll-mt-20 rounded-[var(--radius-card)] border border-l-4 border-hairline bg-paper-raised p-5 sm:p-7 ${EDGE[a.tone]}`}>
      <div aria-live="polite">
        <h2 id="answer-h" className="text-2xl font-semibold leading-snug sm:text-3xl">{a.headline}</h2>
        <p className="mt-4 text-sm text-ink-soft">{a.isFixed ? "Your time" : open ? "Best time left today" : "If it cannot wait, the best time left today"}</p>
        {a.time ? (
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-xl font-semibold tabular-nums">{a.time.range}</span>
            {a.time.now && <span className="text-sm text-cinnabar">now</span>}
            <span className={`rounded-full px-2.5 py-0.5 text-xs ${STRENGTH[a.time.strength].tone}`}>{STRENGTH[a.time.strength].label}</span>
            {direction && <span className="text-sm">Face {DIRECTION_NAME[PALACE_INFO[direction.facing].direction]!.toLowerCase()}<ZhTerms terms={[PALACE_INFO[direction.facing].directionHanzi]} /></span>}
          </p>
        ) : <p className="mt-1">None. <Link href="/date-finder/" className="underline underline-offset-2">Find a better day</Link></p>}

        <h3 className="mt-5 text-sm font-medium">What the charts say</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {a.why.map((w) => (
            <li key={w.source} className="grid grid-cols-[1rem_4rem_1fr] gap-x-2">
              <span aria-hidden className={`text-center font-semibold ${MARK[w.mark].tone}`}>{MARK[w.mark].glyph}</span>
              <span className="text-ink-soft">{SOURCE[w.source]}</span>
              <span><span className="sr-only">{MARK[w.mark].label}</span>{w.text}<ZhTerms terms={w.zh} /></span>
            </li>
          ))}
          <li className="grid grid-cols-[1rem_4rem_1fr] gap-x-2">
            <span aria-hidden className="text-center text-ink-faint">·</span>
            <span className="text-ink-soft">Theme</span>
            <span>{a.theme}<ZhTerms terms={[a.themeZh]} /> <span className="text-ink-soft">Background only; it does not change the answer.</span></span>
          </li>
        </ul>

        <div className="mt-5 border-t border-hairline pt-4">
          <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium">Practical suggestions <span className="font-normal text-ink-soft">in this app&rsquo;s own words</span></h3>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 leading-relaxed">
            <dt className="font-medium">Do</dt><dd>{a.do}</dd>
            <dt className="font-medium">Avoid</dt><dd>{a.avoid}</dd>
          </dl>
        </div>
      </div>

      {intent === "medical" ? <p className="mt-5 border-t border-hairline pt-4 text-sm">{MEDICAL_NOTE}</p> : (
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-hairline pt-4 text-sm">
          <label htmlFor="fixed-time">Is your time already fixed?</label>
          <select id="fixed-time" className={`${inputClass} !w-auto tabular-nums`} value={a.isFixed && a.time ? a.time.index : ""} onChange={(e) => onFix(e.target.value === "" ? null : Number(e.target.value))}>
            <option value="">No, I can choose</option>
            {times.map((t) => <option key={t.index} value={t.index}>Yes, it starts in {t.range}</option>)}
          </select>
        </div>
      )}
    </section>
  );
}
