import Link from "next/link";
import { STAR_COPY, STAR_TONE } from "@/content/annualForecastCopy";
import { BRANCH_INFO, PALACE_INFO, type Branch } from "@/engine/glossary";
import { INTENT_INFO, type Intent } from "@/engine/intents";
import type { TodayModel } from "@/engine/today";
import { DIRECTION_NAME, formatRange, shiChenHanzi } from "@/lib/format";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

/**
 * The year's main star beside today's best time for the chosen focus (UI_UX §3).
 * The two are separate: no source ties a star to an activity or an hour, so the card must not imply one.
 */
export function YearCard({ model, intent, birthBranch, zone }: { model: TodayModel; intent: Intent; birthBranch: Branch; zone: string }) {
  const star = STAR_COPY[model.yearStar];
  const tone = STAR_TONE[star.tone];
  const best = model.bestIndex === null ? null : model.hours[model.bestIndex]!;
  return (
    <section aria-labelledby="year-card" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-6">
      <h2 id="year-card" className="text-xs uppercase tracking-[0.2em] text-ink-faint">Your year, today <Zh>流年</Zh></h2>
      <div className="mt-4 grid gap-5 text-sm md:grid-cols-2">
        <div className="space-y-2">
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-medium"><Bilingual serif hanzi={star.hanzi} english={star.english} /></span>
            <span className={`rounded-full px-2 py-0.5 text-xs ${tone.tone}`}>{tone.label}</span>
          </p>
          <p className="text-xs text-ink-soft">This year&rsquo;s main star for the {BRANCH_INFO[birthBranch].animal}</p>
          <p>{star.suggestion}</p>
          <Link href="/bazi/forecast/" className="inline-block underline underline-offset-2">See your year</Link>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-ink-soft">Best time left today for your focus: {INTENT_INFO[intent].label}</p>
          {best ? (
            <>
              <p className="flex flex-wrap items-baseline gap-2">
                <Zh serif className="text-base">{shiChenHanzi(best.window.branch, best.window.part)}</Zh>
                <span className="tabular-nums">{formatRange(best.window.startEpochMs, best.window.endEpochMs, zone)}</span>
                {model.bestIndex === model.currentIndex && <span className="text-xs text-cinnabar">now</span>}
              </p>
              {best.direction && <p>Face {DIRECTION_NAME[PALACE_INFO[best.direction.facing].direction]!.toLowerCase()} <Zh>{PALACE_INFO[best.direction.facing].directionHanzi}</Zh>.</p>}
              {(model.signals.tongShu === "red" || model.signals.bazi === "red") && <p className="text-ink-soft">The day itself calls for caution, so follow the guidance above first.</p>}
            </>
          ) : <p>No strong window left today.</p>}
        </div>
      </div>
      <p className="mt-4 text-xs text-ink-soft">The star describes the whole year. The time comes only from today&rsquo;s hours and the focus you chose.</p>
    </section>
  );
}
