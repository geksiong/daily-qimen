import Link from "next/link";
import { PILLAR_AREA, PILLAR_TOPIC, STAR_COPY } from "@/content/annualForecastCopy";
import { SLOT_LABEL } from "@/content/interactionCopy";
import { AREA_STATUS } from "@/content/lifeAreaCopy";
import { starTheme } from "@/content/starAreaCopy";
import { areaStrategy, starStrategy } from "@/content/starStrategyCopy";
import type { AnnualForecast } from "@/engine/annualForecast";
import type { YearStar } from "@/engine/annualStars";
import type { Slot } from "@/engine/baziEngine";
import { BRANCH_INFO, STEM_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { animalAnswers } from "@/lib/animalReadings";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { ZhTerms } from "../ui/ZhTerms";
import { ZodiacSeal } from "../ui/ZodiacSeal";
import { CARD, PillarGlyph } from "./ForecastParts";
import { PillarContacts } from "./YearPillars";
import { TaiSuiList, YearStars } from "./YearStars";

const topicId = (slot: Slot) => `topic-${slot}`;
const SLOT_ORDER: Slot[] = ["year", "month", "day", "hour"];
const GROUPS = [
  { key: "helpful", hanzi: "吉星", english: "Auspicious stars", use: "Activate it:", tone: "text-[var(--ok-fg)]" },
  { key: "care", hanzi: "凶星", english: "Challenging stars", use: "Handle it:", tone: "text-[var(--warn-fg)]" },
] as const;

/** The birth chart at the top of the forecast. Each pillar names its topic and leads to it. */
export function ForecastPillars({ natal }: { natal: Natal }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {SLOT_ORDER.map((s) => {
        const p = natal.pillars[s];
        return (
          <li key={s} className={`${CARD} p-4 text-center text-sm ${p ? "" : "border-dashed"}`}>
            <p className="text-xs text-ink-soft">{SLOT_LABEL[s][1]} <Zh>{SLOT_LABEL[s][0]}</Zh></p>
            {p ? <>
              <PillarGlyph pillar={p} size="text-3xl" />
              <p className="text-xs text-ink-soft">{STEM_INFO[p.stem].english} {BRANCH_INFO[p.branch].animal}</p>
              <a href={`#${topicId(s)}`} className="mt-2 inline-block underline underline-offset-2">{PILLAR_TOPIC[s].english}</a>
            </> : <p className="mt-2 text-ink-soft">Add your birth time to see this pillar.</p>}
          </li>
        );
      })}
    </ul>
  );
}

/** Every star the year places on the chart, by tone and topic. Names only: the topics below explain them. */
export function OutlookStars({ forecast }: { forecast: AnnualForecast }) {
  const answers = animalAnswers(forecast);
  return (
    <div className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
      {GROUPS.map((g) => {
        const rows = answers.filter((a) => a[g.key].length > 0);
        return (
          <div key={g.key}>
            <h3 className={`font-medium ${g.tone}`}><Bilingual hanzi={g.hanzi} english={g.english} /></h3>
            {rows.length === 0 ? <p className="mt-1 text-ink-soft">None this year.</p> : (
              <dl className="mt-1 space-y-2">
                {rows.map((a) => (
                  <div key={a.reading.slot}>
                    <dt className="text-ink-soft">{PILLAR_TOPIC[a.reading.slot].english}</dt>
                    <dd>{a[g.key].map((s, i) => <span key={s}>{i > 0 && ", "}<Bilingual hanzi={STAR_COPY[s].hanzi} english={STAR_COPY[s].english} /></span>)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** A star in one topic: what it is about, how to use or handle it, and what that means here. `shown` is advice already given above. */
function StarAdvice({ star, area, use, shown }: { star: YearStar; area: Slot; use: string; shown: string }) {
  const { meaning, strategy } = starStrategy(star), here = areaStrategy(star, area);
  const advice = [strategy, here !== shown || !strategy ? here : null].filter(Boolean).join(" ");
  return (
    <li className="space-y-1">
      <h5 className="font-medium"><Bilingual hanzi={STAR_COPY[star].hanzi} english={STAR_COPY[star].english} /> <span className="font-normal text-ink-soft">· {starTheme(star, area)}</span></h5>
      <p>{meaning}</p>
      <p><span className="text-ink-soft">{use}</span> {advice}</p>
    </li>
  );
}

/** The year by topic, one for each natal pillar (UI_UX §3.3): how the year meets its animal, then its stars and what to do with them. */
export function PillarTopics({ forecast: f, timeKnown }: { forecast: AnnualForecast; timeKnown: boolean }) {
  return (
    <>
      <ul className="space-y-4">
        {animalAnswers(f).map((answer) => {
          const { reading: r, status, meets, meetsZh, advice } = answer;
          const s = AREA_STATUS[status], { animal, hanzi } = BRANCH_INFO[r.branch];
          return (
            <li key={r.slot} id={topicId(r.slot)} className={`${CARD} scroll-mt-28 space-y-4 p-5 text-sm lg:scroll-mt-20`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-medium"><Bilingual hanzi={PILLAR_TOPIC[r.slot].hanzi} english={PILLAR_TOPIC[r.slot].english} /></h3>
                {/* Only a counted effect gets a label, because stars never change the outlook. */}
                {(status === "helped" || status === "care" || status === "mixed") && <span className={`rounded-full px-2 py-0.5 text-xs ${s.tone}`}>{s.label}</span>}
              </div>
              <div className="flex items-center gap-3">
                <ZodiacSeal branch={r.branch} size="lg" />
                <div>
                  <p>{animal} <Zh>{hanzi}</Zh>, your birth {SLOT_LABEL[r.slot][1].toLowerCase()} animal <Zh className="text-ink-soft">{SLOT_LABEL[r.slot][0]}</Zh></p>
                  <p className="text-ink-soft">{PILLAR_AREA[r.slot]}</p>
                </div>
              </div>
              <p>{meets}<ZhTerms terms={meetsZh} /></p>
              <p><span className="text-ink-soft">What to do:</span> {advice}<ZhTerms terms={[STAR_COPY[r.stars.cycle].hanzi]} /></p>
              {GROUPS.map((g) => answer[g.key].length > 0 && (
                <div key={g.key} className="border-t border-hairline pt-4">
                  <h4 className={`font-medium ${g.tone}`}><Bilingual hanzi={g.hanzi} english={g.english} /></h4>
                  <ul className="mt-3 space-y-4">{answer[g.key].map((star) => <StarAdvice key={star} star={star} area={r.slot} use={g.use} shown={advice} />)}</ul>
                </div>
              ))}
              <details className="border-t border-hairline pt-3">
                <summary className="cursor-pointer text-ink-soft hover:text-ink">How the year meets this pillar, and the traditional star meanings</summary>
                <div className="mt-3 space-y-4">
                  <PillarContacts reading={r} />
                  {r.slot === "year" && f.taiSui.length > 0 && <TaiSuiList relations={f.taiSui} />}
                  <YearStars stars={r.stars} year={f.pillar} />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">
        {!timeKnown && "The birth time is unknown, so the hour pillar is left out. "}
        A topic has a label only when the year helps or strains its animal enough to count towards the outlook. Stars add colour and never change either. Star positions and labels follow this app&rsquo;s own method; the meanings and strategies draw on modern practice, in this app&rsquo;s own words. Most published forecasts read the birth-year animal only; reading all four is modern practice.{" "}
        <Link href={`/bazi/zodiac/?year=${f.year}`} className="underline underline-offset-2">See all twelve animals</Link>
      </p>
    </>
  );
}
