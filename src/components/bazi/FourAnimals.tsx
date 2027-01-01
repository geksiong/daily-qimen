import Link from "next/link";
import { PILLAR_AREA } from "@/content/annualForecastCopy";
import { SLOT_LABEL } from "@/content/interactionCopy";
import { AREA_STATUS } from "@/content/lifeAreaCopy";
import { starTheme } from "@/content/starAreaCopy";
import type { AnnualForecast } from "@/engine/annualForecast";
import type { YearStar } from "@/engine/annualStars";
import type { Slot } from "@/engine/baziEngine";
import { BRANCH_INFO } from "@/engine/glossary";
import { animalAnswers } from "@/lib/animalReadings";
import { Zh } from "../ui/Zh";
import { ZodiacSeal } from "../ui/ZodiacSeal";
import { CARD } from "./ForecastParts";
import { PillarContacts } from "./YearPillars";
import { TaiSuiList, YearStars } from "./YearStars";

/** Themes listed on a card before the rest are left to the details. */
const SHOWN = 4;
const themes = (xs: YearStar[], area: Slot) => { const t = xs.slice(0, SHOWN).map((s) => starTheme(s, area)).join(", ") + (xs.length > SHOWN ? `, and ${xs.length - SHOWN} more below` : ""); return t[0]!.toUpperCase() + t.slice(1); };

/** The year read against each natal animal and the area of life it stands for (UI_UX §3.3). Technique and full star text on request. */
export function FourAnimals({ forecast: f, timeKnown }: { forecast: AnnualForecast; timeKnown: boolean }) {
  return (
    <>
      <ul className="space-y-4">
        {animalAnswers(f).map(({ reading: r, status, meets, advice, helpful, care }) => {
          const s = AREA_STATUS[status], { animal, hanzi, element } = BRANCH_INFO[r.branch];
          return (
            <li key={r.slot} className={`${CARD} p-5 text-sm`}>
              <div className="flex items-start gap-4">
                <ZodiacSeal branch={r.branch} size="lg" />
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-base font-medium">{PILLAR_AREA[r.slot]}</h3>
                      <p className="text-ink-soft">{animal}, your birth {SLOT_LABEL[r.slot][1].toLowerCase()} animal</p>
                    </div>
                    {/* Only a counted effect gets a label: "Quiet" here would seem to contradict the topics below, which also weigh the Ten Gods. */}
                    {(status === "helped" || status === "care" || status === "mixed") && <span className={`rounded-full px-2 py-0.5 text-xs ${s.tone}`}>{s.label}</span>}
                  </div>
                  <p>{meets}</p>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                    {helpful.length > 0 && <><dt className="text-[var(--ok-fg)]">Stars that help</dt><dd>{themes(helpful, r.slot)}</dd></>}
                    {care.length > 0 && <><dt className="text-[var(--warn-fg)]">Take care with</dt><dd>{themes(care, r.slot)}</dd></>}
                  </dl>
                  <p><span className="text-ink-soft">What to do:</span> {advice}</p>
                </div>
              </div>
              <details className="mt-4 border-t border-hairline pt-3">
                <summary className="cursor-pointer text-ink-soft hover:text-ink">Why, and what each star means</summary>
                <div className="mt-3 space-y-4">
                  <p><Zh serif className={`mr-2 text-xl el-${element}`}>{hanzi}</Zh><Zh>{SLOT_LABEL[r.slot][0]}</Zh> {SLOT_LABEL[r.slot][1]} pillar</p>
                  <PillarContacts reading={r} />
                  {r.slot === "year" && f.taiSui.length > 0 && <TaiSuiList relations={f.taiSui} />}
                  <YearStars stars={r.stars} year={f.pillar} area={r.slot} />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">
        {!timeKnown && "The birth time is unknown, so the hour animal is left out. "}
        A card has a label only when the year helps or strains that animal enough to count towards the answer above. Stars add colour and never change either. Most published forecasts read the birth-year animal only; reading all four is modern practice.{" "}
        <Link href={`/bazi/zodiac/?year=${f.year}`} className="underline underline-offset-2">See all twelve animals</Link>
      </p>
    </>
  );
}
