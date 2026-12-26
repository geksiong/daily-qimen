import Link from "next/link";
import { easeNote, EFFECT_MARK, SLOT_AREA, SPECIAL_COPY } from "@/content/annualForecastCopy";
import { INTERACTION_TEXT, POSITIVE_INTERACTIONS, SLOT_LABEL } from "@/content/interactionCopy";
import { pillarEnglish, type AnnualForecast, type TransitReading } from "@/engine/annualForecast";
import { SLOTS, type Interaction } from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENT_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { reasonText, refName } from "@/lib/forecastText";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";
import { ZodiacSeal } from "../ui/ZodiacSeal";
import { Heading, OutlookChip, PillarGlyph, type FormatDate } from "./ForecastParts";
import { PersonalStars } from "./PersonalStars";
import { YearPillars } from "./YearPillars";
import { YearSectors } from "./YearSectors";
import { TaiSuiList, YearStars } from "./YearStars";

export function Reasons({ reading, unit }: { reading: TransitReading; unit: "year" | "month" }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {reading.reasons.map((r) => {
        const e = EFFECT_MARK[r.effect];
        const [hanzi, text] = reasonText(r, unit);
        return (
          <li key={r.rule} className="flex gap-2">
            <span aria-hidden className={`w-3 shrink-0 text-center ${e.tone}`}>{e.mark}</span>
            <span><span className="sr-only">{e.label}</span><Zh className="mr-1.5 text-ink-soft">{hanzi}</Zh>{text}
              {r.rule === "clash" && r.easedBy.length > 0 && <span className="block text-ink-soft"><Zh>贪合忘冲</Zh> {easeNote(r.easedBy, unit)}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function InteractionRow({ it, self }: { it: Interaction; self: string }) {
  const t = INTERACTION_TEXT[it.type];
  const others = [...new Set(it.members.map((m) => m.key))].filter((k) => k !== self);
  const slots = SLOTS.filter((s) => others.includes(`natal.${s}`));
  return (
    <li className="space-y-0.5">
      <p className="flex flex-wrap items-baseline gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs ${POSITIVE_INTERACTIONS.has(it.type) ? "st-green" : "st-red"}`}>
          <Bilingual hanzi={t.hanzi} english={t.english} />{it.partial ? " (partial)" : ""}{it.element ? ` → ${ELEMENT_INFO[it.element].english}` : ""}
        </span>
        <span>with {others.map(refName).join(" + ")}</span>
      </p>
      <p className="text-ink-soft">{t.meaning}{slots.length > 0 && ` Touches ${slots.map((s) => SLOT_AREA[s]).join("; ")}.`}</p>
    </li>
  );
}

function Specials({ reading }: { reading: TransitReading }) {
  return reading.special.map((s, i) => {
    const c = SPECIAL_COPY[s.type];
    return (
      <li key={i}>
        <span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Bilingual hanzi={c.hanzi} english={c.english} /></span>
        {"slot" in s && <span>{SLOT_LABEL[s.slot][1]} pillar. </span>}
        <span className="text-ink-soft">{c.meaning}</span>
      </li>
    );
  });
}

/** Everything behind Advisor's yearly answer, in technical terms (UI_UX §3.3). */
export function ForecastBasis({ forecast: f, natal, date, onPick }: { forecast: AnnualForecast; natal: Natal; date: FormatDate; onPick(i: number): void }) {
  const y = natal.analysis.yongShen;
  return (
    <div className="space-y-12">
      <section aria-labelledby="year-basis">
        <Heading id="year-basis" hanzi="流年">The year pillar and its outlook</Heading>
        <p className="mb-4 flex flex-wrap items-center gap-3 text-sm"><PillarGlyph pillar={f.pillar} size="text-3xl" /><span>{pillarEnglish(f.pillar)}</span><OutlookChip outlook={f.outlook} />{f.lean && <span className="text-ink-soft">leaning {f.lean}</span>}</p>
        <Reasons reading={f} unit="year" />
        <p className="mt-3 text-xs text-ink-soft">
          Based on your favourable elements ({y.favourable.map((e) => ELEMENT_INFO[e].english).join(", ")}), found with the {y.method.replace("_", " ")} method. The principles are classical; how they are ranked here is this app&rsquo;s simplification.
        </p>
      </section>

      <section aria-labelledby="luck">
        <Heading id="luck" hanzi="大运">The decade behind it</Heading>
        <div className="space-y-2 text-sm">
          {f.luck
            ? <p><Zh serif className="mr-2 text-xl">{f.luck.pillar.hanzi}</Zh>{pillarEnglish(f.luck.pillar)} luck pillar, {f.luck.startYear}–{f.luck.endYear}</p>
            : <p>No luck pillar is in effect for most of this year.</p>}
          {f.repeatsLuckBranch && (
            <p>
              <span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Bilingual hanzi="同支" english="Same animal" /></span>
              The year repeats your luck pillar&apos;s animal, the {BRANCH_INFO[f.pillar.branch].animal}, so the decade&apos;s themes stand out more. Take stock of the decade so far, and choose one thing to build on. This does not change the outlook.
            </p>
          )}
          {f.luckChange && (
            <p>
              <span className="st-amber mr-2 rounded-full px-2 py-0.5 text-xs"><Zh>交运</Zh> Luck pillar change</span>
              {f.luckChange.from ? <><Zh>{f.luckChange.from.pillar.hanzi}</Zh> gives way to </> : "Your first luck pillar begins: "}
              <Zh>{f.luckChange.to.pillar.hanzi}</Zh> around {date(f.luckChange.atEpochMs, true)}. Expect a gradual shift in direction.
              {!natal.timeKnown && " The date is approximate because the birth time is unknown."}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="tai-sui">
        <Heading id="tai-sui" hanzi="太岁">Tai Sui and your birth year ({BRANCH_INFO[natal.pillars.year.branch].animal})</Heading>
        {f.taiSui.length === 0 ? <p className="text-sm text-ink-soft">Your birth-year animal has no conflict with Tai Sui this year.</p> : (
          <TaiSuiList relations={f.taiSui} />
        )}
        <h3 className="mb-3 mt-6 flex items-center gap-2"><ZodiacSeal branch={natal.pillars.year.branch} /><Zh serif className="text-lg">流年神煞</Zh><span className="text-sm text-ink-soft">Stars of the year for the {BRANCH_INFO[natal.pillars.year.branch].animal}</span></h3>
        <YearStars stars={f.stars} year={f.pillar} />
        <p className="mt-3 text-xs text-ink-soft">
          Everyone born in the year of the {BRANCH_INFO[natal.pillars.year.branch].animal} shares these stars, and they do not change the outlook above. The animal year starts at Li Chun, so January and February birthdays may differ from Lunar New Year lists. Star positions follow classical tables, except Purple Star (<Zh>紫微</Zh>), which follows modern practice; the advice is this app&rsquo;s own.{" "}
          <Link href={`/bazi/zodiac/?year=${f.year}`} className="underline underline-offset-2">See all twelve animals</Link>
        </p>
      </section>

      <section aria-labelledby="sectors">
        <Heading id="sectors" hanzi="流年方位">Sectors to leave undisturbed this year</Heading>
        <YearSectors year={f.year} />
      </section>

      <section aria-labelledby="personal-stars">
        <Heading id="personal-stars" hanzi="命中神煞">Your own stars this year</Heading>
        <PersonalStars forecast={f} natal={natal} date={date} onPick={onPick} />
      </section>

      <section aria-labelledby="interactions">
        <Heading id="interactions" hanzi="岁运">The year against your pillars</Heading>
        <YearPillars readings={f.pillars} />
        <p className="mb-6 mt-3 text-xs text-ink-soft">
          The areas of life are classical readings of the birth chart; applying them to a passing year is common modern practice. Clashes and full groups marked + or − already count towards the outlook above.{" "}
          <Link href="/learn/bazi/#annual-forecast" className="underline underline-offset-2">How this is read</Link>
        </p>
        {f.interactions.length + f.special.length === 0
          ? <p className="text-sm text-ink-soft">The year forms no combinations or clashes with your chart or luck pillar.</p>
          : (
            <div>
              <ul className="space-y-4 text-sm">
                <Specials reading={f} />
                {f.interactions.map((it, i) => <InteractionRow key={i} it={it} self="transit.year" />)}
              </ul>
            </div>
          )}
        {!natal.timeKnown && <p className="mt-3 text-xs text-ink-soft">The birth time is unknown, so the hour pillar is left out.</p>}
      </section>
    </div>
  );
}
