import { EFFECT_MARK, TEN_GOD_THEME } from "@/content/annualForecastCopy";
import { AREA_ADVICE, AREA_INFO, AREA_STATUS, areaStarText, FAMILY_INFO, PACE_ADVICE } from "@/content/lifeAreaCopy";
import type { AnnualForecast } from "@/engine/annualForecast";
import { ELEMENT_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import type { AreaReason } from "@/engine/lifeAreas";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { contactText } from "./YearPillars";

function ReasonText({ r }: { r: AreaReason }) {
  switch (r.type) {
    case "ten_god": {
      if (!r.god) {
        const f = FAMILY_INFO[r.family];
        return <>The year completes a full group of {ELEMENT_INFO[r.element].english}, your <Bilingual hanzi={f.hanzi} english={f.english} /> element, {r.effect > 0 ? "favourable" : "unfavourable"} for you.</>;
      }
      const g = TEN_GOD_INFO[r.god], t = TEN_GOD_THEME[r.god];
      return (
        <>
          <Bilingual hanzi={g.hanzi} english={g.english} /> {r.from === "stem" ? "on the surface" : "underneath"}: {t.theme}{" "}
          <span className="text-ink-soft">{r.effect > 0 ? t.help : r.effect < 0 ? t.watch : "It has little effect this year."}</span>
        </>
      );
    }
    case "contact": {
      const [hanzi, text] = contactText(r.contact);
      return <><Zh className="mr-1 text-ink-soft">{hanzi}</Zh>{r.slot === "month" ? "Month" : "Day"} pillar: <span className="text-ink-soft">{text}</span></>;
    }
    case "star": {
      const s = areaStarText(r.star);
      return <><Bilingual hanzi={s.hanzi} english={s.english} />: <span className="text-ink-soft">{s.note}</span></>;
    }
  }
}

/** The year by area of life (Advisor): a word, what to do, and the reasons on request. */
export function LifeAreas({ forecast: f }: { forecast: AnnualForecast }) {
  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {f.areas.map(({ area, status, reasons }) => {
          const s = AREA_STATUS[status];
          return (
            <li key={area} className="space-y-3 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-medium"><Bilingual hanzi={AREA_INFO[area].hanzi} english={AREA_INFO[area].english} /></h3>
                <span className={`rounded-full px-2 py-0.5 text-xs ${s.tone}`}>{s.label}</span>
              </div>
              <p>{AREA_ADVICE[area][status]}</p>
              {reasons.length > 0 && (
                <details className="border-t border-hairline pt-3">
                <summary className="cursor-pointer text-ink-soft hover:text-ink">Why?</summary>
                <ul className="mt-2 space-y-1.5">
                  {reasons.map((r, i) => {
                    const e = EFFECT_MARK[r.effect];
                    return (
                      <li key={i} className="flex gap-2">
                        <span aria-hidden className={`w-3 shrink-0 text-center ${e.tone}`}>{e.mark}</span>
                        <span><span className="sr-only">{e.label}</span><ReasonText r={r} /></span>
                      </li>
                    );
                  })}
                </ul>
                </details>
              )}
            </li>
          );
        })}
        <li className="space-y-2 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 text-sm md:col-span-2">
          <h3 className="text-base font-medium">Rest and pace</h3>
          <p>{PACE_ADVICE[f.outlook]}</p>
          <p className="text-xs text-ink-soft">General advice for a year like this, not a health reading.</p>
        </li>
      </ul>
      <p className="mt-3 text-xs text-ink-soft">
        &ldquo;Active&rdquo; means more is happening, which is neither good nor bad.
      </p>
    </>
  );
}
