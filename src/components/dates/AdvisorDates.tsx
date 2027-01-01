import { dateAction, MEDICAL_NOTE } from "@/content/dateActions";
import { EXCLUSION_HANZI, EXCLUSION_PLAIN } from "@/content/dateAnswerCopy";
import { INTENT_PLAN } from "@/content/dayAnswerCopy";
import { TOPIC_PLAIN } from "@/content/qimenAnswerCopy";
import type { FindDatesResult, ScoredDay } from "@/engine/dateFinder";
import { PALACE_INFO } from "@/engine/glossary";
import type { Intent } from "@/engine/intents";
import { dateAnswer, isStrongTime } from "@/lib/dateAnswer";
import { DIRECTION_NAME, formatRange } from "@/lib/format";
import { EDGE, MARK } from "../today/AnswerCard";
import { Button } from "../ui/form";
import { ZhTerms } from "../ui/ZhTerms";
import { DateWorking } from "./DateWorking";
import { dateKey, fmtDate, type SaveDate } from "./dates";

const CARD = "rounded-[var(--radius-card)] border border-hairline bg-paper-raised";
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const facing = (d: ScoredDay) => { const f = d.windows[0]!.direction?.facing; return f ? <>{DIRECTION_NAME[PALACE_INFO[f].direction]!.toLowerCase()}<ZhTerms terms={[PALACE_INFO[f].directionHanzi]} /></> : null; };

/** Advisor's results (UI_UX §3.9): one best date with a time and how to use it, a few alternatives, then the rest on request. */
export function AdvisorDates({ result, intent, zone, saved, onSave }: { result: FindDatesResult; intent: Intent; zone: string; saved: ReadonlySet<string>; onSave: SaveDate }) {
  const [best, ...rest] = result.top;
  return (
    <>
      {best ? <Best d={best} intent={intent} zone={zone} saved={saved} onSave={onSave} />
        : <p className="text-sm">No date qualifies. Try 90 days, any hour, or another topic.</p>}
      {rest.length > 0 && (
        <section aria-labelledby="other-dates">
          <h2 id="other-dates" className="mb-3 text-lg font-medium">If that does not suit</h2>
          <Rows days={rest.slice(0, 3)} intent={intent} zone={zone} saved={saved} onSave={onSave} />
          {rest.length > 3 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-medium">{rest.length - 3} more dates</summary>
              <div className="mt-3"><Rows days={rest.slice(3)} intent={intent} zone={zone} saved={saved} onSave={onSave} /></div>
            </details>
          )}
        </section>
      )}
      {result.excluded.length > 0 && (
        <details className="border-t border-hairline pt-6 text-sm">
          <summary className="cursor-pointer font-medium">Days left out, and why ({result.excluded.length})</summary>
          <ul className="mt-3 space-y-1">
            {result.excluded.map((e) => <li key={dateKey(e.date)}><span className="inline-block w-24 text-ink-soft">{fmtDate(e.date)}</span> {cap(e.reasons.map((r) => EXCLUSION_PLAIN[r]).join("; "))}<ZhTerms terms={e.reasons.map((r) => EXCLUSION_HANZI[r])} /></li>)}
          </ul>
        </details>
      )}
    </>
  );
}

type Props = { intent: Intent; zone: string; saved: ReadonlySet<string>; onSave: SaveDate };

function Best({ d, intent, zone, saved, onSave }: Props & { d: ScoredDay }) {
  const a = dateAnswer(d, intent), w = d.windows[0]!, face = facing(d), action = dateAction(d.officer, intent), isSaved = saved.has(dateKey(d.date));
  return (
    <section aria-labelledby="answer-h" className={`${CARD} border-l-4 p-5 sm:p-7 ${EDGE[a.goodDay && a.strongTime ? "green" : "amber"]}`}>
      <p className="text-sm text-ink-soft">{a.goodDay ? `Best date for ${TOPIC_PLAIN[intent]}` : `No date stands out for ${TOPIC_PLAIN[intent]}. The best available is`}</p>
      <h2 id="answer-h" className="mt-1 text-2xl font-semibold leading-snug sm:text-3xl">{fmtDate(d.date, true)}<span className="text-lg font-normal"><ZhTerms terms={[`${d.dayPillar.hanzi}日`]} /></span></h2>
      <p className="mt-2 text-lg tabular-nums">{formatRange(w.startEpochMs, w.endEpochMs, zone)}{face && <span className="text-base text-ink-soft">, facing {face} if you can</span>}</p>
      <h3 className="mt-5 text-sm font-medium">Why this date</h3>
      <ul className="mt-2 space-y-1.5 text-sm">
        {a.why.map((x) => <li key={x.text} className="grid grid-cols-[1rem_1fr] gap-x-2"><span aria-hidden className={`text-center font-semibold ${MARK[x.mark].tone}`}>{MARK[x.mark].glyph}</span><span><span className="sr-only">{MARK[x.mark].label}</span>{x.text}<ZhTerms terms={x.zh} /></span></li>)}
      </ul>
      <div className="mt-5 border-t border-hairline pt-4">
        <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium">Practical suggestions <span className="font-normal text-ink-soft">in this app&rsquo;s own words</span></h3>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 leading-relaxed">
          <dt className="font-medium">Before</dt><dd>{cap(INTENT_PLAN[intent].prepare)}.</dd>
          <dt className="font-medium">On the day</dt><dd>{action ?? `${cap(INTENT_PLAN[intent].act)}.`}</dd>
        </dl>
      </div>
      {intent === "medical" && <p className="mt-4 text-sm">{MEDICAL_NOTE}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button disabled={isSaved} onClick={() => onSave(d, { headline: a.headline })}>{isSaved ? "Saved to journal" : "Save to journal"}</Button>
      </div>
      <details className="mt-4 text-sm"><summary className="cursor-pointer text-ink-soft hover:text-ink">See how it was scored</summary><div className="mt-3"><DateWorking day={d} zone={zone} /></div></details>
    </section>
  );
}

function Rows({ days, intent, zone, saved, onSave }: Props & { days: readonly ScoredDay[] }) {
  return (
    <ul className={`${CARD} divide-y divide-hairline`}>
      {days.map((d) => {
        const a = dateAnswer(d, intent), w = d.windows[0]!, face = facing(d), isSaved = saved.has(dateKey(d.date)), action = dateAction(d.officer, intent);
        return (
          <li key={dateKey(d.date)} className="p-4 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-base font-medium">{fmtDate(d.date, true)}<ZhTerms terms={[`${d.dayPillar.hanzi}日`]} /></h3>
              <span className={`rounded-full px-3 py-1 text-xs ${a.strongTime ? "st-green" : "st-amber"}`}>{a.strongTime ? "Strong time" : "Fair time"}</span>
            </div>
            <p className="tabular-nums">{formatRange(w.startEpochMs, w.endEpochMs, zone)}{face && <>, facing {face}</>}</p>
            <details className="mt-2">
              <summary className="cursor-pointer text-ink-soft hover:text-ink">Why, and how to use it</summary>
              <div className="mt-2 space-y-3">
                <p>{a.why.map((x) => <span key={x.text}>{x.text}<ZhTerms terms={x.zh} /> </span>)}</p>
                {action && <p>{action}</p>}
                {d.windows.length > 1 && <p className="tabular-nums text-ink-soft">Other times: {d.windows.slice(1).map((x) => `${formatRange(x.startEpochMs, x.endEpochMs, zone)}${isStrongTime(x) ? " (strong)" : ""}`).join(", ")}</p>}
                <DateWorking day={d} zone={zone} />
              </div>
            </details>
            <button type="button" disabled={isSaved} onClick={() => onSave(d, { headline: a.headline })} className="mt-2 underline underline-offset-2 disabled:no-underline disabled:opacity-60">{isSaved ? "Saved to journal" : "Save to journal"}</button>
          </li>
        );
      })}
    </ul>
  );
}
