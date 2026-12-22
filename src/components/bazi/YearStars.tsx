import { STAR_COPY, STAR_TONE, TAI_SUI_COPY } from "@/content/annualForecastCopy";
import type { TaiSuiRelation } from "@/engine/annualForecast";
import type { AnnualStars } from "@/engine/annualStars";
import { Zh } from "../ui/Zh";

/** How the year meets a birth-year animal. */
export function TaiSuiList({ relations }: { relations: TaiSuiRelation[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {relations.map((r) => (
        <li key={r}><span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Zh>{TAI_SUI_COPY[r].hanzi}</Zh> {TAI_SUI_COPY[r].english}</span><span className="text-ink-soft">{TAI_SUI_COPY[r].meaning}</span></li>
      ))}
    </ul>
  );
}

/** The year's stars on a birth-year animal: the cycle star first, then any others. */
export function YearStars({ stars, heading: H = "h4" }: { stars: AnnualStars; heading?: "h3" | "h4" }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {[stars.cycle, ...stars.extras].map((id, i) => {
        const c = STAR_COPY[id];
        const t = STAR_TONE[c.tone];
        return (
          <li key={id} className="space-y-2 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <H className="text-base"><Zh serif>{c.hanzi}</Zh> {c.english}{i === 0 && <>{" "}<span className="ml-2 text-xs text-ink-soft">main star</span></>}</H>
              <span className={`rounded-full px-2 py-0.5 text-xs ${t.tone}`}>{t.label}</span>
            </div>
            <p>{c.meaning}</p>
            <p className="text-ink-soft">{c.suggestion}</p>
          </li>
        );
      })}
    </ul>
  );
}
