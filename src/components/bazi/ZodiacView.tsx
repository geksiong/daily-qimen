"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { baziYearAt, liChunOf, pillarEnglish, taiSuiRelations, yearPillarOf } from "@/engine/annualForecast";
import { annualStars } from "@/engine/annualStars";
import { SLOTS, type Slot } from "@/engine/baziEngine";
import { PILLAR_AREA } from "@/content/annualForecastCopy";
import { SLOT_LABEL } from "@/content/interactionCopy";
import { BRANCHES, BRANCH_INFO, type Branch } from "@/engine/glossary";
import { computeNatal } from "@/engine/natal";
import { useData } from "../DataProvider";
import { PageHeader } from "../ui/PageHeader";
import { Zh } from "../ui/Zh";
import { ZodiacSeal } from "../ui/ZodiacSeal";
import { BaziTabs } from "./BaziTabs";
import { TaiSuiList, YearStars } from "./YearStars";

const ANIMAL_HANZI: Record<Branch, string> = {
  zi: "鼠", chou: "牛", yin: "虎", mao: "兔", chen: "龙", si: "蛇", wu_branch: "马", wei: "羊", shen: "猴", you: "鸡", xu: "狗", hai: "猪",
};
const FIRST_YEAR = 1924, LAST_YEAR = 2103; // three full sixty-year cycles

/** Birth years of an animal, newest first, for people up to about 95. */
const birthYears = (b: Branch, thisYear: number) =>
  Array.from({ length: 96 }, (_, i) => thisYear - i).filter((y) => yearPillarOf(y).branch === b);

/** The year's Tai Sui relations and stars for all twelve animals. Works without a profile. */
export function ZodiacView() {
  const { activeProfile, location } = useData();
  const requested = useSearchParams().get("year");
  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => { setNowMs(Date.now()); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- client clock

  const mine = useMemo(() => {
    if (!activeProfile) return [];
    try {
      const { pillars } = computeNatal({ date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz, longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis }, activeProfile.schoolConfig);
      return SLOTS.flatMap((slot) => (pillars[slot] ? [{ slot, branch: pillars[slot].branch }] : []));
    } catch { return []; }
  }, [activeProfile]);

  if (nowMs === null) return null;
  const slotsOf = (b: Branch): Slot[] => mine.filter((m) => m.branch === b).map((m) => m.slot);
  const slotNames = (b: Branch) => slotsOf(b).map((s) => SLOT_LABEL[s][1]).join(", ");
  const thisYear = baziYearAt(nowMs);
  const valid = requested !== null && /^\d{4}$/.test(requested) && +requested >= FIRST_YEAR && +requested <= LAST_YEAR;
  const year = valid ? +requested! : thisYear;
  const pillar = yearPillarOf(year);
  const date = (ms: number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: location.tz }).format(ms);
  const yearLink = (target: number, label: string, icon: ReactNode) =>
    target >= FIRST_YEAR && target <= LAST_YEAR
      ? <Link href={`/bazi/zodiac/?year=${target}`} replace scroll={false} aria-label={label} className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-2 text-ink-soft hover:text-ink">{icon}</Link>
      : <span className="p-2 text-ink-faint" aria-hidden>{icon}</span>;

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <div>
        <BaziTabs current="zodiac" />
        <PageHeader hanzi="生肖" english="Zodiac" subtitle="The year’s stars for all twelve animals" />
      </div>

      <div className="space-y-5">
        <nav aria-label="Zodiac year" className="flex flex-wrap items-center gap-3">
          {yearLink(year - 1, `Previous year, ${year - 1}`, <ChevronLeft className="h-4 w-4" />)}
          <span className="min-w-14 text-center text-lg tabular-nums" aria-live="polite">{year}</span>
          {yearLink(year + 1, `Next year, ${year + 1}`, <ChevronRight className="h-4 w-4" />)}
          {year !== thisYear && <Link href={`/bazi/zodiac/?year=${thisYear}`} replace scroll={false} className="text-sm underline underline-offset-2">Back to {thisYear}</Link>}
        </nav>
        <p className="text-sm"><Zh serif className="mr-2 text-xl">{pillar.hanzi}</Zh>{pillarEnglish(pillar)}, {date(liChunOf(year))} – {date(liChunOf(year + 1))}</p>
        <nav aria-label="Animals" className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {BRANCHES.map((b) => (
            <a key={b} href={`#${b}`} className={`rounded-[var(--radius-card)] border bg-paper-raised px-1 py-2 text-center hover:border-ink-faint ${slotsOf(b).length ? "border-ink" : "border-hairline"}`}>
              <ZodiacSeal branch={b} className="mx-auto mb-1" />
              <Zh serif className="block text-lg">{ANIMAL_HANZI[b]}</Zh>
              <span className="text-xs text-ink-soft">{BRANCH_INFO[b].animal}</span>
              {slotsOf(b).length > 0 && <span className="block text-xs font-medium"><span className="sr-only">Yours: </span>{slotNames(b)}</span>}
            </a>
          ))}
        </nav>
        <p className="text-xs text-ink-soft">
          Animal years start at Li Chun (<Zh>立春</Zh>), around 4 February, not at Lunar New Year. If you were born in January or early February, your animal may be the one before.
          {mine.length > 0 && <>{" "}Your chart has an animal in each pillar, marked Year, Month, Day and Hour here. <Link href={`/bazi/forecast/?year=${year}`} className="underline underline-offset-2">See what they mean together in your {year} forecast</Link>.{" "}</>}
          The stars are a general guide shared by everyone born under an animal. Star positions follow classical tables, except Purple Star (<Zh>紫微</Zh>), which follows modern practice; the advice is this app&rsquo;s own.
        </p>
      </div>

      {BRANCHES.map((b) => {
        const relations = taiSuiRelations(b, pillar.branch);
        return (
          <section key={b} id={b} aria-labelledby={`${b}-title`} className="scroll-mt-28 space-y-4 lg:scroll-mt-20">
            <div className="flex items-center gap-4">
              <ZodiacSeal branch={b} size="lg" />
              <div>
                <h2 id={`${b}-title`} className="flex flex-wrap items-baseline gap-2">
                  <Zh serif className="text-2xl">{ANIMAL_HANZI[b]}</Zh>
                  <span className="text-lg">{BRANCH_INFO[b].animal}</span>
                  <Zh className="text-sm text-ink-soft">{BRANCH_INFO[b].hanzi}</Zh>
                  {slotsOf(b).map((s) => <span key={s} className="rounded-full border border-ink px-2 py-0.5 text-xs">Your {SLOT_LABEL[s][1].toLowerCase()} animal: {PILLAR_AREA[s].toLowerCase()}</span>)}
                </h2>
                <p className="mt-1 text-xs tabular-nums text-ink-soft">Born {birthYears(b, thisYear).join(", ")}</p>
              </div>
            </div>
            {relations.length > 0 && <TaiSuiList relations={relations} />}
            <YearStars stars={annualStars(b, pillar)} year={pillar} heading="h3" />
          </section>
        );
      })}
    </div>
  );
}
