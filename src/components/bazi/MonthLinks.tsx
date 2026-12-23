import type { AnnualForecast } from "@/engine/annualForecast";
import { Zh } from "../ui/Zh";

export interface MonthLinkProps {
  date(ms: number, withYear?: boolean): string;
  /** Selects a month in the month-by-month section. */
  onPick(index: number): void;
}

/** Solar months as links to their reading. Months already over are struck through when `nowMs` is given. */
export function MonthLinks({ forecast: f, months, nowMs, date, onPick }: { forecast: AnnualForecast; months: number[]; nowMs?: number } & MonthLinkProps) {
  return (
    <ul className="flex flex-wrap gap-2">
      {months.map((i) => {
        const m = f.months[i]!;
        const past = nowMs !== undefined && nowMs >= m.endEpochMs;
        return (
          <li key={i}>
            <a href="#month-by-month" onClick={() => onPick(i)} className="inline-block rounded-full border border-hairline px-2.5 py-1 text-xs tabular-nums hover:border-ink-faint">
              <Zh>{m.pillar.hanzi}</Zh> <span className={past ? "text-ink-soft line-through" : ""}>{date(m.startEpochMs)} – {date(m.endEpochMs)}</span>
              {past && <span className="sr-only"> (over)</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
