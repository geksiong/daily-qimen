import { EFFECT_MARK } from "@/content/annualForecastCopy";
import { EVIDENCE_GROUPS, type EvidenceGroup, type EvidenceRow, type EvidenceWeight } from "@/lib/todayEvidence";
import { Zh } from "../ui/Zh";

const GROUP: Record<EvidenceGroup, [string, string]> = {
  almanac: ["通书", "Almanac"], chart: ["八字", "The day against your chart"], hour: ["时辰", "The hour"], qimen: ["奇门", "Qimen this hour"],
};
export const WEIGHT: Record<EvidenceWeight, { label: string; tone: string }> = {
  reading: { label: "Counted", tone: "font-medium text-ink" },
  hour: { label: "Hour mark only", tone: "text-ink" },
  reference: { label: "Reference", tone: "text-ink-soft" },
  debated: { label: "Schools differ", tone: "text-ink-soft italic" },
};

/** One row per factor: what was found, which way it leans, and whether the app counted it. Selecting a row marks its pillars and palaces. */
export function EvidenceTable({ rows, selected, onSelect }: { rows: EvidenceRow[]; selected: string | null; onSelect(id: string): void }) {
  return (
    <div className="space-y-5">
      {EVIDENCE_GROUPS.map((g) => {
        const own = rows.filter((r) => r.group === g);
        if (!own.length) return null;
        return (
          <section key={g} aria-labelledby={`ev-${g}`}>
            <h3 id={`ev-${g}`} className="mb-1 flex items-baseline gap-2 text-sm"><Zh serif className="text-base">{GROUP[g][0]}</Zh><span className="text-ink-soft">{GROUP[g][1]}</span></h3>
            <ul className="divide-y divide-hairline border-y border-hairline">
              {own.map((r) => {
                const e = EFFECT_MARK[r.effect];
                return (
                  <li key={r.id}>
                    <button type="button" onClick={() => onSelect(r.id)} aria-pressed={selected === r.id}
                      className={`grid w-full grid-cols-[1rem_1fr_auto] gap-x-2 px-1 py-2 text-left text-sm hover:bg-paper-raised ${selected === r.id ? "bg-paper-raised ring-1 ring-inset ring-ink" : ""}`}>
                      <span aria-hidden className={`text-center font-semibold ${e.tone}`}>{e.mark}</span>
                      <span><span className="sr-only">{e.label}</span><Zh className="font-medium">{r.hanzi}</Zh> <span className="text-ink-soft">{r.english}</span></span>
                      <span className={`whitespace-nowrap text-xs leading-5 ${WEIGHT[r.weight].tone}`}>{WEIGHT[r.weight].label}</span>
                      <span className="col-start-2 col-end-4 text-ink-soft">{r.finding}</span>
                    </button>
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
