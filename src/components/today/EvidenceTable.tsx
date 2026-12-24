import { EFFECT_MARK } from "@/content/annualForecastCopy";
import type { ReactNode } from "react";
import type { EvidenceRow, EvidenceWeight } from "@/lib/todayEvidence";
import { Zh } from "../ui/Zh";

export const WEIGHT: Record<EvidenceWeight, { label: string; tone: string }> = {
  reading: { label: "Counted", tone: "font-medium text-ink" },
  hour: { label: "Hour mark only", tone: "text-ink" },
  reference: { label: "Reference", tone: "text-ink-soft" },
  debated: { label: "Schools differ", tone: "text-ink-soft italic" },
};

const ROW = "grid w-full grid-cols-[1rem_1fr_auto] gap-x-2 px-1 py-2 text-left text-sm";
function RowContent({ row: r }: { row: EvidenceRow }) {
  const e = EFFECT_MARK[r.effect];
  return (
    <>
      <span aria-hidden className={`text-center font-semibold ${e.tone}`}>{e.mark}</span>
      <span><span className="sr-only">{e.label}</span><Zh className="font-medium">{r.hanzi}</Zh> <span className="text-ink-soft">{r.english}</span></span>
      <span className={`whitespace-nowrap text-xs leading-5 ${WEIGHT[r.weight].tone}`}>{WEIGHT[r.weight].label}</span>
      <span className="col-start-2 col-end-4 text-ink-soft">{r.finding}</span>
    </>
  );
}

/** The same rows to read only, inside a sheet. */
export function EvidenceList({ rows }: { rows: readonly EvidenceRow[] }) {
  return <ul className="divide-y divide-hairline border-t border-hairline">{rows.map((r) => <li key={r.id} className={ROW}><RowContent row={r} /></li>)}</ul>;
}

/**
 * One row per factor: what was found, which way it leans, and whether the app counted it. Selecting a row marks its pillars and palaces.
 * `renderDetail` shows them inside the selected row instead, for layouts where the chart may be off screen.
 */
export function EvidenceTable({ groups, rows, selected, onSelect, renderDetail }: { groups: readonly { id: string; hanzi: string; english: string }[]; rows: EvidenceRow[]; selected: string | null; onSelect(id: string): void; renderDetail?(row: EvidenceRow): ReactNode }) {
  return (
    <div className="space-y-5">
      {groups.map((g) => {
        const own = rows.filter((r) => r.group === g.id);
        if (!own.length) return null;
        return (
          <section key={g.id} aria-labelledby={`ev-${g.id}`}>
            <h3 id={`ev-${g.id}`} className="mb-1 flex items-baseline gap-2 text-sm"><Zh serif className="text-base">{g.hanzi}</Zh><span className="text-ink-soft">{g.english}</span></h3>
            <ul className="divide-y divide-hairline border-y border-hairline">
              {own.map((r) => {
                return (
                  <li key={r.id}>
                    <button type="button" onClick={() => onSelect(r.id)} {...(renderDetail ? { "aria-expanded": selected === r.id } : { "aria-pressed": selected === r.id })}
                      className={`${ROW} hover:bg-paper-raised ${selected === r.id ? "bg-paper-raised ring-1 ring-inset ring-ink" : ""}`}>
                      <RowContent row={r} />
                    </button>
                    {selected === r.id && renderDetail && <div className="bg-paper-raised pt-2">{renderDetail(r)}</div>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
