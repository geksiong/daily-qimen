"use client";

import Link from "next/link";
import { OFFICER_INFO, PALACE_INFO } from "@/engine/glossary";
import { INTENT_INFO, type Intent } from "@/engine/intents";
import type { Signal } from "@/engine/conflictResolver";
import type { TopicGroup, TopicNote, TopicOverviewModel } from "@/engine/topicOverview";
import { DIRECTION_NAME, formatRange, shiChenHanzi } from "@/lib/format";
import { Term } from "../ui/Term";
import { Zh } from "../ui/Zh";
import { GLYPH } from "./Scrubber";

const NOTE: Record<TopicNote, string> = { constructive_release: "Good for clearing out", almanac_suits: "Almanac suits this" };

/** All focus topics at a glance (UI_UX §3). Choosing one sets the focus for the rest of the page. */
export function TopicOverview({ overview, bazi, intent, onSelect, profileName, zone }: {
  overview: TopicOverviewModel; bazi: Signal; intent: Intent; onSelect(i: Intent): void; profileName: string; zone: string;
}) {
  const { almanac, daySignal } = overview;
  const officer = OFFICER_INFO[almanac.officer];
  return (
    <section aria-labelledby="topics-h" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="topics-h" className="text-lg font-medium">Today by topic</h2>
        <span className="text-xs text-ink-soft">for {profileName}</span>
      </div>

      {/* What is true for every topic is said once, here. */}
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded-full px-2.5 py-0.5 ${daySignal === "green" ? "st-green" : "st-red"}`}>
          Almanac {daySignal === "green" ? "favourable" : "unfavourable"}
        </span>
        <span className="text-ink-soft"><Term id={officer.id} /> day</span>
        {almanac.siJue && <span className="st-red rounded-full px-2.5 py-0.5">Four Extinctions <Zh>四绝</Zh></span>}
        {almanac.siLi && <span className="st-red rounded-full px-2.5 py-0.5">Four Separations <Zh>四离</Zh></span>}
        {bazi === "green" && <span className="st-green rounded-full px-2.5 py-0.5">No personal clash</span>}
      </p>
      {bazi === "red" && (
        <p className="st-red mt-3 rounded-[var(--radius-card)] px-3 py-2 text-sm">
          Today works against your chart, whatever the topic. A strong window is only the best of a difficult day, not a go-ahead.
        </p>
      )}

      <div role="radiogroup" aria-label="Focus topic" className="mt-4 divide-y divide-hairline border-y border-hairline">
        {overview.groups.map((g) => (
          <TopicRow key={g.topics[0]!.intent} group={g} overview={overview} intent={intent} onSelect={onSelect} zone={zone} />
        ))}
      </div>

      <p className="mt-3 text-xs text-ink-soft">✓ strong · ~ mixed · ✕ weak · faded hours have passed. Topics on one row share the same hours.</p>
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <a href="#answer" className="underline underline-offset-2">Back to the reading for {INTENT_INFO[intent].label}</a>
        <Link href="/learn/daily-guide/#overview" className="underline underline-offset-2">How does this work?</Link>
      </p>
    </section>
  );
}

function TopicRow({ group, overview, intent, onSelect, zone }: {
  group: TopicGroup; overview: TopicOverviewModel; intent: Intent; onSelect(i: Intent): void; zone: string;
}) {
  const { hours, topics } = group;
  const bestIndex = group.best?.index ?? null;
  const active = topics.some((t) => t.intent === intent);
  const best = bestIndex === null ? null : hours[bestIndex]!;
  const range = (i: number) => formatRange(hours[i]!.window.startEpochMs, hours[i]!.window.endEpochMs, zone);
  const strong = hours.flatMap((h, i) => (i >= overview.currentIndex && h.colour === "green" ? [range(i)] : []));
  return (
    // The radios are the accessible controls; clicking elsewhere on the row is a pointer shortcut to its first topic.
    <div
      onClick={(e) => { if (!active && !(e.target as Element).closest("label, input")) onSelect(topics[0]!.intent); }}
      className={`grid gap-x-5 gap-y-2 px-2 py-3 md:grid-cols-[minmax(0,1fr)_10rem_21rem] md:items-center ${active ? "bg-paper" : "cursor-pointer hover:bg-paper"}`}
    >
      <div className="flex flex-wrap gap-1.5">
        {topics.map(({ intent: id, note }) => (
          <label key={id} className="inline-flex cursor-pointer flex-wrap items-baseline gap-x-1.5 rounded-[var(--radius-card)] border border-hairline px-2.5 py-1 text-sm has-checked:border-ink has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="radio" name="focus-topic" value={id} checked={id === intent} onChange={() => onSelect(id)} className="sr-only" />
            <span>{INTENT_INFO[id].label}</span> <Zh className="text-xs text-ink-soft">{INTENT_INFO[id].hanzi}</Zh>
            {note && <span className="st-green rounded-full px-2 text-xs font-normal">{NOTE[note]}</span>}
          </label>
        ))}
      </div>

      <div className="text-sm">
        {best && bestIndex !== null ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-medium tabular-nums">{range(bestIndex)}</span>
              {bestIndex === overview.currentIndex
                ? <span className="text-xs text-cinnabar">now</span>
                : group.best?.strength === "strong" && bestIndex === overview.earliestIndex && <span className="st-green rounded-full px-2 text-xs">soonest</span>}
            </p>
            <p className="text-xs text-ink-soft">
              {best.direction ? `Face ${DIRECTION_NAME[PALACE_INFO[best.direction.facing].direction]!.toLowerCase()}` : "No favourable direction"}{group.best?.strength === "usable" && " · usable, not strong"}{group.best?.outside && ` · ${group.best.outside}`}
            </p>
          </>
        ) : <p className="text-ink-soft">No good time left</p>}
      </div>

      <div role="img" aria-label={strong.length ? `Strong windows left: ${strong.join(", ")}` : "No strong windows left"} className="flex gap-0.5">
        {hours.map((h, i) => (
          <span key={`${h.window.branch}-${h.window.part ?? ""}`} title={range(i)}
            className={`st-${h.colour} flex min-w-0 flex-1 flex-col items-center rounded-sm py-1 leading-none ${i < overview.currentIndex ? "opacity-40" : ""} ${i === overview.currentIndex ? "ring-1 ring-ink" : ""}`}>
            <Zh className="text-[0.7rem]">{shiChenHanzi(h.window.branch).replace("时", "")}</Zh>
            <span className="mt-1 text-[0.7rem] font-semibold">{GLYPH[h.colour]}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
