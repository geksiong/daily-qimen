import Link from "next/link";
import { QIMEN_MEDICAL_NOTE } from "@/content/qimenAnswerCopy";
import type { DirectionAdvice } from "@/engine/direction";
import { PALACE_INFO, type Stem } from "@/engine/glossary";
import type { QimenIntentAnalysis } from "@/engine/qimenEngine";
import { DIRECTION_NAME } from "@/lib/format";
import { qimenAnswer } from "@/lib/qimenAnswer";
import { ZhTerms } from "../ui/ZhTerms";
import { EDGE, MARK } from "../today/AnswerCard";

/** Advisor's answer for the chosen moment (UI_UX §3.5). */
export function QimenAnswerCard({ analysis, hourStem, direction, question }: { analysis: QimenIntentAnalysis; hourStem: Stem; direction: DirectionAdvice | null; question: string }) {
  const a = qimenAnswer(analysis, hourStem);
  return (
    <section aria-labelledby="answer-h" className={`rounded-[var(--radius-card)] border border-l-4 border-hairline bg-paper-raised p-5 sm:p-7 ${EDGE[a.good ? "green" : "amber"]}`} aria-live="polite">
      {question.trim() && <p className="mb-1 text-sm text-ink-soft">{question.trim()}</p>}
      <h2 id="answer-h" className="text-2xl font-semibold leading-snug sm:text-3xl">{a.headline}</h2>
      {direction && <p className="mt-3">Face <span className="font-semibold">{DIRECTION_NAME[PALACE_INFO[direction.facing].direction]!.toLowerCase()}</span><ZhTerms terms={[PALACE_INFO[direction.facing].directionHanzi]} /> if you can.</p>}
      <h3 className="mt-5 text-sm font-medium">What the chart says</h3>
      <ul className="mt-2 space-y-1.5 text-sm">
        {a.why.map((w) => (
          <li key={w.text} className="grid grid-cols-[1rem_1fr] gap-x-2">
            <span aria-hidden className={`text-center font-semibold ${w.mark === "partly" ? "text-ink-soft" : MARK[w.mark].tone}`}>{w.mark === "partly" ? "·" : MARK[w.mark].glyph}</span>
            <span><span className="sr-only">{w.mark === "partly" ? "Noted: " : MARK[w.mark].label}</span>{w.text}<ZhTerms terms={w.zh} /></span>
          </li>
        ))}
      </ul>
      <div className="mt-5 border-t border-hairline pt-4">
        <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium">Practical suggestions <span className="font-normal text-ink-soft">in this app&rsquo;s own words</span></h3>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 leading-relaxed">
          <dt className="font-medium">Do</dt><dd>{a.do}</dd>
          <dt className="font-medium">Avoid</dt><dd>{a.avoid}</dd>
        </dl>
      </div>
      {analysis.intent === "medical" && <p className="mt-4 text-sm">{QIMEN_MEDICAL_NOTE}</p>}
      <p className="mt-5 border-t border-hairline pt-4 text-sm text-ink-soft">This looks at the moment alone. <Link href="/" className="underline underline-offset-2">Today</Link> also weighs the day and your birth chart, so the two can differ.</p>
    </section>
  );
}
