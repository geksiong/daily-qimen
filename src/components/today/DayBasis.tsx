import Link from "next/link";
import { STAR_COPY } from "@/content/annualForecastCopy";
import { BRANCH_INFO, ELEMENT_INFO, OFFICER_INFO, PALACE_INFO, QIMEN_DOOR_INFO, STEM_INFO, TEN_GOD_INFO, TWELVE_GOD_INFO, type PalaceNumber } from "@/engine/glossary";
import { INTENT_INFO, type Intent } from "@/engine/intents";
import type { Natal } from "@/engine/natal";
import type { TodayModel } from "@/engine/today";
import { DIRECTION_NAME, formatRange, shiChenHanzi, tok } from "@/lib/format";
import { AdvisorQimenPlate } from "../qimen/AdvisorQimenPlate";
import { CompassRing } from "../qimen/CompassRing";
import { Bilingual } from "../ui/Bilingual";
import { Term } from "../ui/Term";
import { Zh } from "../ui/Zh";

const RELATION_WORD = { supports: "Supports", nourishes: "Nourishes", drains: "Draws on", pressures: "Pressures", rewards: "Rewards" } as const;
const CARD = "rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5";

/** What stands behind Advisor's three reasons, in the same order: the day, you, the time (UI_UX §3.1). */
export function DayBasis({ model: m, natal, intent, zone }: { model: TodayModel; natal: Natal; intent: Intent; zone: string }) {
  const officer = OFFICER_INFO[m.almanac.officer], god = TWELVE_GOD_INFO[m.almanac.twelveGod];
  const dm = STEM_INFO[natal.pillars.day.stem], today = m.transit.today, sel = m.selected;
  const door = m.chart.plate.palaces[sel.qimen.matterPalace].door;
  const star = STAR_COPY[m.yearStar];
  const labels: Partial<Record<PalaceNumber, string>> = {};
  for (const p of m.almanac.excludedPalaces) labels[p] = m.almanac.sanSha.includes(p) ? "煞" : "五黄";
  return (
    <div className="space-y-5 text-sm">
      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby="basis-day" className={CARD}>
          <h3 id="basis-day" className="font-medium">The day <Zh className="text-ink-soft">通书</Zh></h3>
          <div className="mt-3 flex items-center gap-4">
            <Zh serif aria-hidden className="text-5xl font-semibold leading-none">{officer.hanzi}</Zh>
            <p><Term id={officer.id} className="font-medium" /> day. <span className="text-ink-soft">{officer.meaning}</span></p>
          </div>
          <p className="mt-3 text-ink-soft"><Term id={god.id} />, a {god.path === "huang_dao" ? "lucky (黄道)" : "less lucky (黑道)"} day in the almanac.</p>
          {m.almanac.siJue && <p className="mt-2">Four Extinctions <Zh>四绝</Zh>: the eve of a new season.</p>}
          {m.almanac.siLi && <p className="mt-2">Four Separations <Zh>四离</Zh>: the eve of a solstice or equinox.</p>}
        </section>

        <section aria-labelledby="basis-you" className={CARD}>
          <h3 id="basis-you" className="font-medium">You <Zh className="text-ink-soft">八字</Zh></h3>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
            <div>
              <Zh serif className={`el-${STEM_INFO[today.stem].element} block text-3xl font-semibold`}>{today.hanzi}</Zh>
              <span className="text-xs text-ink-soft">Today: {ELEMENT_INFO[STEM_INFO[today.stem].element].english} {BRANCH_INFO[today.branch].animal}</span>
            </div>
            <span>{RELATION_WORD[m.transit.relation]} <span aria-hidden className="text-ink-faint">→</span></span>
            <div>
              <Zh serif className={`el-${dm.element} block text-3xl font-semibold`}>{dm.hanzi}</Zh>
              <span className="text-xs text-ink-soft">You: {dm.english}</span>
            </div>
          </div>
          <p className="mt-3 text-ink-soft">Today is your <Term id={m.transit.tenGod} className="text-ink" />: {TEN_GOD_INFO[m.transit.tenGod].meaning?.toLowerCase()}</p>
          <p className="mt-3"><Link href="/bazi/" className="underline underline-offset-2">See your chart</Link></p>
        </section>
      </div>

      <section aria-labelledby="basis-time" className={CARD}>
        <h3 id="basis-time" className="font-medium">The time <Zh className="text-ink-soft">奇门</Zh></h3>
        <p className="mt-1 text-ink-soft"><span className="tabular-nums">{formatRange(sel.window.startEpochMs, sel.window.endEpochMs, zone)}</span> <Zh>{shiChenHanzi(sel.window.branch, sel.window.part)}</Zh>. Choose another hour on the timeline above.</p>
        <ul className="mt-3 space-y-1.5">
          <li>{sel.qimen.signal === "green" ? "✓" : "✕"} {door ? <><Term id={door} className="font-medium" /> governs {INTENT_INFO[intent].label.toLowerCase()} this hour. <span className="text-ink-soft">{QIMEN_DOOR_INFO[door].meaning}</span></> : `No door governs ${INTENT_INFO[intent].label.toLowerCase()} this hour.`}
            {sel.qimen.formations.length > 0 && <span className="text-ink-soft"> Weakened by {sel.qimen.formations.map((f) => tok.formation(f)).join(", ")}.</span>}</li>
          <li>{sel.huangDao ? "✓ A lucky" : "✕ A less lucky"} hour in the almanac <Zh className="text-ink-soft">{sel.huangDao ? "黄道" : "黑道"}</Zh></li>
          <li>{sel.clashesNatalDay ? "✕ The hour clashes" : "✓ The hour does not clash"} with your birth day</li>
        </ul>
        <div className="mt-5"><CompassRing plate={m.chart.plate} facing={sel.direction?.facing ?? null} excluded={m.almanac.excludedPalaces} excludedLabels={labels} /></div>
        {sel.direction && <p className="mt-2 text-center text-ink-soft">Back to the {DIRECTION_NAME[PALACE_INFO[sel.direction.backing].direction]!.toLowerCase()}.</p>}
        <details className="mt-4">
          <summary className="cursor-pointer text-ink-soft hover:text-ink">Show the Qimen plate</summary>
          <div className="mt-3"><AdvisorQimenPlate plate={m.chart.plate} selfPalace={sel.qimen.selfPalace} matterPalace={sel.qimen.matterPalace} /></div>
          <p className="mt-2 text-xs text-ink-soft">The plate has south at the top; the compass has north at the top.</p>
        </details>
      </section>

      <p className="text-ink-soft">
        In the background, this year&rsquo;s main star for the {BRANCH_INFO[natal.pillars.year.branch].animal} is <span className="text-ink"><Bilingual hanzi={star.hanzi} english={star.english} /></span>. It does not affect today&rsquo;s answer.
      </p>
    </div>
  );
}
