"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { TAI_SUI_RELATIONS, baziYearAt, liChunOf, pillarEnglish, taiSuiRelations, yearPillarOf } from "@/engine/annualForecast";
import type { YearStar } from "@/engine/annualStars";
import { STAR_COPY, TAI_SUI_COPY } from "@/content/annualForecastCopy";
import { TOPIC_STATUS, ZODIAC_BAND, ZODIAC_TOPIC_INFO } from "@/content/zodiacTopicCopy";
import { starCount, zodiacReading } from "@/lib/zodiacReading";
import { BRANCHES, BRANCH_INFO, type Branch } from "@/engine/glossary";
import { computeNatal } from "@/engine/natal";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { Bilingual } from "../ui/Bilingual";
import { Field, inputClass } from "../ui/form";
import { PageHeader } from "../ui/PageHeader";
import { Zh } from "../ui/Zh";
import { ZhTerms } from "../ui/ZhTerms";
import { ZodiacSeal } from "../ui/ZodiacSeal";
import { BaziTabs } from "./BaziTabs";
import { CARD } from "./ForecastParts";
import { TaiSuiList, YearStars } from "./YearStars";

const ANIMAL_HANZI: Record<Branch, string> = {
  zi: "鼠", chou: "牛", yin: "虎", mao: "兔", chen: "龙", si: "蛇", wu_branch: "马", wei: "羊", shen: "猴", you: "鸡", xu: "狗", hai: "猪",
};
const FIRST_YEAR = 1924, LAST_YEAR = 2103; // three full sixty-year cycles
const OLDEST_BIRTH = 1900;

/** Birth years of an animal, newest first, for people up to about 95. */
const birthYears = (b: Branch, thisYear: number) =>
  Array.from({ length: 96 }, (_, i) => thisYear - i).filter((y) => yearPillarOf(y).branch === b);

const count = (n: number, noun: string) => `${n || "No"} ${noun}${n === 1 ? "" : "s"}`;
const StarNames = ({ stars }: { stars: readonly YearStar[] }) => (
  <>{stars.map((id, i) => <span key={id}>{i > 0 && ", "}<Bilingual hanzi={STAR_COPY[id].hanzi} english={STAR_COPY[id].english} /></span>)}</>
);

/**
 * The general reading of a year by birth-year animal, for anyone (UI_UX §3b). One animal at a time. Works without a profile.
 * Only the reader's own birth-year animal is marked: the text here is written for that, and the other three are read in the annual forecast.
 */
export function ZodiacView() {
  const { activeProfile, location } = useData();
  const { mode } = usePreferences();
  const params = useSearchParams(), router = useRouter();
  const requested = params.get("year"), requestedAnimal = params.get("animal");
  const [born, setBorn] = useState("");
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => { setNowMs(Date.now()); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- client clock

  const mine = useMemo(() => {
    if (!activeProfile) return null;
    try {
      return computeNatal({ date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz, longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis }, activeProfile.schoolConfig).pillars.year.branch;
    } catch { return null; }
  }, [activeProfile]);

  if (nowMs === null) return null;
  const thisYear = baziYearAt(nowMs);
  const valid = requested !== null && /^\d{4}$/.test(requested) && +requested >= FIRST_YEAR && +requested <= LAST_YEAR;
  const year = valid ? +requested! : thisYear;
  const pillar = yearPillarOf(year);
  const animal = BRANCHES.find((b) => b === requestedAnimal) ?? mine ?? pillar.branch;
  const date = (ms: number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: location.tz }).format(ms);
  const href = (y: number, a: Branch) => `/bazi/zodiac/?year=${y}&animal=${a}`;
  const yearLink = (target: number, label: string, icon: ReactNode) =>
    target >= FIRST_YEAR && target <= LAST_YEAR
      ? <Link href={href(target, animal)} replace scroll={false} aria-label={label} className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-2 text-ink-soft hover:text-ink">{icon}</Link>
      : <span className="p-2 text-ink-faint" aria-hidden>{icon}</span>;

  const bornYear = /^\d{4}$/.test(born) && +born >= OLDEST_BIRTH && +born <= thisYear + 1 ? +born : null;
  const typeBorn = (v: string) => {
    setBorn(v);
    if (/^\d{4}$/.test(v) && +v >= OLDEST_BIRTH && +v <= thisYear + 1) router.replace(href(year, yearPillarOf(+v).branch), { scroll: false });
  };
  const before = bornYear ? yearPillarOf(bornYear - 1).branch : null;

  const relations = taiSuiRelations(animal, pillar.branch), reading = zodiacReading(animal, pillar);
  const { helpful, care } = reading, band = ZODIAC_BAND[reading.band];
  const name = BRANCH_INFO[animal].animal;

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <div>
        <BaziTabs current="zodiac" />
        <PageHeader hanzi="生肖" english="Zodiac" subtitle="The year ahead by birth year, for family, friends or anyone" />
      </div>

      <div className="space-y-5">
        <nav aria-label="Zodiac year" className="flex flex-wrap items-center gap-3">
          {yearLink(year - 1, `Previous year, ${year - 1}`, <ChevronLeft className="h-4 w-4" />)}
          <span className="min-w-14 text-center text-lg tabular-nums" aria-live="polite">{year}</span>
          {yearLink(year + 1, `Next year, ${year + 1}`, <ChevronRight className="h-4 w-4" />)}
          {year !== thisYear && <Link href={href(thisYear, animal)} replace scroll={false} className="text-sm underline underline-offset-2">Back to {thisYear}</Link>}
        </nav>
        <p className="text-sm"><Zh serif className="mr-2 text-xl">{pillar.hanzi}</Zh>{pillarEnglish(pillar)}, {date(liChunOf(year))} – {date(liChunOf(year + 1))}</p>

        <div className="max-w-xs">
          <Field label="Birth year" hanzi="出生年" htmlFor="born-year">
            <input id="born-year" className={inputClass} inputMode="numeric" maxLength={4} autoComplete="off" placeholder="e.g. 1968" value={born} onChange={(e) => typeBorn(e.target.value.trim())} />
          </Field>
        </div>
        <p className="text-sm text-ink-soft empty:hidden" aria-live="polite">
          {bornYear && before && <>
            {bornYear} is a {BRANCH_INFO[yearPillarOf(bornYear).branch].animal} year from {date(liChunOf(bornYear))}. Born before that?{" "}
            <Link href={href(year, before)} replace scroll={false} className="text-ink underline underline-offset-2">Choose {BRANCH_INFO[before].animal}</Link>
          </>}
          {born.length === 4 && !bornYear && <>Enter a year from {OLDEST_BIRTH} to {thisYear + 1}.</>}
        </p>

        <nav aria-label="Choose an animal" className="grid grid-cols-6 gap-1.5 sm:gap-2 lg:grid-cols-12">
          {BRANCHES.map((b) => {
            const met = taiSuiRelations(b, pillar.branch);
            return (
              <Link key={b} href={href(year, b)} replace scroll={false} onClick={() => setBorn("")} aria-current={b === animal ? "true" : undefined}
                className={`flex flex-col items-center rounded-[var(--radius-card)] border bg-paper-raised px-0.5 py-2 text-center ${b === animal ? "border-ink ring-1 ring-ink" : "border-hairline hover:border-ink-faint"}`}>
                <ZodiacSeal branch={b} className="mb-1" />
                <Zh serif className="block text-lg">{ANIMAL_HANZI[b]}</Zh>
                <span className="text-xs text-ink-soft">{BRANCH_INFO[b].animal}</span>
                {met.length > 0 && <span className="st-amber mt-1 rounded-full px-1.5 text-xs"><span className="sr-only">Meets Tai Sui: </span><Zh>{met.map((r) => TAI_SUI_COPY[r].hanzi.slice(0, 1)).join("")}</Zh></span>}
                {b === mine && <span className="mt-1 text-xs font-medium">You</span>}
              </Link>
            );
          })}
        </nav>
        <p className="text-xs text-ink-soft">
          <span className="st-amber mr-1 rounded-full px-1.5">Marked</span> animals meet Tai Sui (<Zh>太岁</Zh>) this year:{" "}
          {TAI_SUI_RELATIONS.filter((r) => BRANCHES.some((b) => taiSuiRelations(b, pillar.branch).includes(r))).map((r, i) => <span key={r}>{i > 0 && ", "}<Zh>{TAI_SUI_COPY[r].hanzi.slice(0, 1)}</Zh> {TAI_SUI_COPY[r].english.toLowerCase()}</span>)}.
        </p>
      </div>

      <section aria-labelledby="animal-title" className="space-y-5">
        <div className="flex items-center gap-4">
          <ZodiacSeal branch={animal} size="lg" />
          <div>
            <h2 id="animal-title" aria-live="polite" className="flex flex-wrap items-baseline gap-2">
              <Zh serif className="text-2xl">{ANIMAL_HANZI[animal]}</Zh>
              <span className="text-lg">{name} in {year}</span>
              <Zh className="text-sm text-ink-soft">{BRANCH_INFO[animal].hanzi}</Zh>
            </h2>
            <p className="mt-1 text-xs tabular-nums text-ink-soft">Born {birthYears(animal, thisYear).join(", ")}</p>
          </div>
        </div>
        {animal === mine && (
          <p className="text-sm">
            This is the general reading for everyone born in {/^[AEIOU]/.test(name) ? "an" : "a"} {name} year. Your own forecast reads all four of your animals.{" "}
            <Link href={`/bazi/forecast/?year=${year}`} className="underline underline-offset-2">See your {year} forecast</Link>
          </p>
        )}
        <div className={`${CARD} space-y-4 p-5`}>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className={`rounded-full px-3 py-1 text-sm ${band.tone}`}><Bilingual hanzi={band.hanzi} english={band.english} /></span>
            <span className="text-sm text-ink-soft">{count(starCount(helpful), "helpful star")}, {starCount(care) || "none"} to take care with{reading.loweredBy && <>; one step lower for <Zh>{TAI_SUI_COPY[reading.loweredBy].hanzi}</Zh></>}</span>
          </div>
          <p className="text-xl font-medium">{reading.headline}<ZhTerms terms={[STAR_COPY[reading.stars.cycle].hanzi]} /></p>
          <p className="text-sm"><span className="text-ink-soft">What to do:</span> {reading.advice}</p>
          {relations.length > 0 && <div className="border-t border-hairline pt-4"><TaiSuiList relations={relations} /></div>}
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {reading.topics.map((t) => (
            <li key={t.topic} className={`${CARD} space-y-2 p-4 text-sm`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-medium">{ZODIAC_TOPIC_INFO[t.topic].english} <Zh className="text-sm font-normal text-ink-soft">{ZODIAC_TOPIC_INFO[t.topic].hanzi}</Zh></h3>
                <span className={`rounded-full px-2 py-0.5 text-xs ${TOPIC_STATUS[t.status].tone}`}>{TOPIC_STATUS[t.status].label}</span>
              </div>
              {t.advice.map((a) => <p key={a}>{a}</p>)}
              {t.stars.length > 0 && <p className="text-xs text-ink-soft">From <StarNames stars={t.stars} /></p>}
            </li>
          ))}
        </ul>
        <details key={mode} open={mode === "practitioner"} className="border-t border-hairline pt-4">
          <summary className="cursor-pointer text-sm text-ink-soft hover:text-ink">Why, and what each star means</summary>
          <div className="mt-4"><YearStars stars={reading.stars} year={pillar} heading="h3" /></div>
        </details>
      </section>

      <p className="text-xs text-ink-soft">
        A general guide shared by everyone born under an animal. The overall label is this app&rsquo;s own method: three or more helpful stars is <Zh>大吉</Zh>, two is <Zh>吉</Zh>, and one or none is <Zh>平</Zh>, one step lower on the year&rsquo;s own animal (<Zh>值太岁</Zh>) or its opposite (<Zh>冲太岁</Zh>). Cards marked &ldquo;added star&rdquo; are classical stars outside that count. It does not affect your own forecast. Animal years start at Li Chun (<Zh>立春</Zh>), around 4 February, not at Lunar New Year.
        Star positions follow classical tables, except Purple Star (<Zh>紫微</Zh>), which follows modern practice; the advice is this app&rsquo;s own.{" "}
        <Link href="/learn/bazi/#tai-sui" className="underline underline-offset-2">How Tai Sui and the stars are read</Link>
      </p>
    </div>
  );
}
