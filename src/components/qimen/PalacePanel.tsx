import { EFFECT_MARK } from "@/content/annualForecastCopy";
import type { PalaceNumber } from "@/engine/glossary";
import type { QimenChart } from "@/engine/qimenEngine";
import type { QimenYearChart } from "@/engine/qimenYear";
import { palaceDetail, type PalaceFact } from "@/lib/palaceDetail";
import type { EvidenceRow } from "@/lib/todayEvidence";
import { Zh } from "../ui/Zh";

const Facts = ({ facts }: { facts: PalaceFact[] }) => (
  <dl className="divide-y divide-hairline">
    {facts.map((f) => (
      <div key={f.hanzi + f.text} className="grid grid-cols-[7.5rem_1fr] gap-x-3 py-1.5">
        <dt><Zh className="font-medium">{f.hanzi}</Zh> <span className="block text-xs text-ink-soft">{f.english}</span></dt>
        <dd>{f.text}</dd>
      </div>
    ))}
  </dl>
);

/** The chosen palace in words. Works by tap, click or keyboard, where the plate's hover text did not. */
export function PalacePanel({ chart, palace, source, evidence = [], bare = false }: {
  chart: QimenChart | QimenYearChart; palace: PalaceNumber; source: "birth" | "moment" | "year";
  /** Factors that rest on this palace. */
  evidence?: readonly EvidenceRow[];
  /** Without its own card, inside a sheet. */
  bare?: boolean;
}) {
  const d = palaceDetail(chart, palace, source);
  return (
    <section aria-labelledby="palace-h" aria-live="polite" className={bare ? "text-sm" : "rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 text-sm"}>
      <h2 id="palace-h" className="mb-1 flex flex-wrap items-baseline gap-x-2"><Zh serif className="text-xl">{d.title}</Zh>{d.branches && <Zh className="text-ink-soft">{d.branches}</Zh>}</h2>
      {evidence.length > 0 && <p className="mb-1 flex flex-wrap gap-x-3 border-b border-hairline pb-2"><span className="text-ink-soft"><Zh>参断</Zh> Evidence here</span>{evidence.map((r) => <span key={r.id}><span className={`font-semibold ${EFFECT_MARK[r.effect].tone}`}><span className="sr-only">{EFFECT_MARK[r.effect].label}</span><span aria-hidden>{EFFECT_MARK[r.effect].mark}</span></span> <Zh>{r.hanzi}</Zh></span>)}</p>}
      <Facts facts={d.core} />
      <h3 className="mt-3 text-xs text-ink-soft"><Zh>宫内标记</Zh> Conditions here</h3>
      {d.marks.length ? <Facts facts={d.marks} /> : <p className="py-1.5">None.</p>}
      {d.extras.length > 0 && <details className="mt-3" open={source === "birth"}>
        <summary className="cursor-pointer text-xs text-ink-soft"><Zh>附注</Zh> Smaller annotations</summary>
        <Facts facts={d.extras} />
      </details>}
    </section>
  );
}
