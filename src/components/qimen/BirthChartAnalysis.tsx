"use client";

import { PALACE_INFO, type PalaceNumber, type Stem } from "@/engine/glossary";
import type { QimenChart } from "@/engine/qimenEngine";
import { usePreferences } from "../PreferencesProvider";
import { Term } from "../ui/Term";
import { Zh } from "../ui/Zh";

export function BirthChartAnalysis({ chart, position }: {
  chart: QimenChart;
  position: { stem: Stem; plateStem: Stem; palace: PalaceNumber };
}) {
  const { mode } = usePreferences();
  const plate = chart.plate;
  const cell = plate.palaces[position.palace];
  const palace = PALACE_INFO[position.palace];
  const patterns = [
    plate.starFanYin && { hanzi: "星反吟", english: "Star Fan Yin" },
    plate.starFuYin && { hanzi: "星伏吟", english: "Star Fu Yin" },
    plate.doorFanYin && { hanzi: "门反吟", english: "Door Fan Yin" },
    plate.doorFuYin && { hanzi: "门伏吟", english: "Door Fu Yin" },
  ].filter((x): x is { hanzi: string; english: string } => Boolean(x));
  const markers = [
    cell.kongWang && { hanzi: "空亡", english: `Void (${plate.voidBasis} pillar)` },
    cell.yiMa && { hanzi: "驿马", english: `Travelling Horse (${plate.horseBasis} pillar)` },
    cell.menPo && { hanzi: "门迫", english: "Door oppression" },
    cell.jiXing.length > 0 && { hanzi: "击刑", english: "Punishment strike" },
  ].filter((x): x is { hanzi: string; english: string } => Boolean(x));

  return (
    <section aria-labelledby="birth-chart-analysis" className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 text-sm">
      <h3 id="birth-chart-analysis" className="text-lg font-semibold">Birth chart positions <Zh className="ml-1 text-ink-soft">命盘要点</Zh></h3>
      <p className="mt-1 text-ink-soft">
        {mode === "advisor"
          ? "The day stem marks your palace in the chart cast at birth. The symbols below describe that palace; they are not a current-day verdict."
          : "日干落宫与盘面标记。These are calculated birth-chart positions, not a current-hour verdict."}
      </p>
      <dl className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-[10rem_1fr]">
        <dt className="text-ink-soft">Day stem <Zh>日干</Zh></dt>
        <dd><Term id={position.stem} />{position.stem === "jia" && <> · represented on the plate by <Term id={position.plateStem} /></>}</dd>

        <dt className="text-ink-soft">Day-stem palace <Zh>日干宫</Zh></dt>
        <dd>{palace.direction === "C" ? "Center" : palace.direction} · <Zh>{palace.hanzi}</Zh>{position.palace} · {palace.english}</dd>

        <dt className="text-ink-soft">Door <Zh>门</Zh></dt>
        <dd>{cell.door ? <Term id={cell.door} /> : "No door"}</dd>

        <dt className="text-ink-soft">Star <Zh>星</Zh></dt>
        <dd>{cell.stars.length ? cell.stars.map((star) => <span key={star} className="mr-3 inline-block"><Term id={star} /></span>) : "None in this palace"}</dd>

        <dt className="text-ink-soft">Deity <Zh>神</Zh></dt>
        <dd>{cell.deity ? <Term id={cell.deity} /> : "None in this palace"}</dd>

        <dt className="text-ink-soft">Heaven / earth stems <Zh>天地盘</Zh></dt>
        <dd>{cell.heavenStems.length ? cell.heavenStems.map((stem) => <span key={stem} className="mr-2 inline-block"><Term id={stem} /></span>) : "None"} / <Term id={cell.earthStem} /></dd>

        <dt className="text-ink-soft">Palace markers <Zh>宫内标记</Zh></dt>
        <dd>{markers.length ? markers.map((marker) => <span key={marker.hanzi} className="mr-3 inline-block">{marker.english} <Zh className="text-ink-soft">{marker.hanzi}</Zh></span>) : "None"}</dd>

        <dt className="text-ink-soft">Chart patterns <Zh>全盘格局</Zh></dt>
        <dd>{patterns.length ? patterns.map((pattern) => <span key={pattern.hanzi} className="mr-3 inline-block">{pattern.english} <Zh className="text-ink-soft">{pattern.hanzi}</Zh></span>) : "None"}</dd>
      </dl>
      {chart.tstOffsetMinutes !== 0 && <p className="mt-4 border-t border-hairline pt-3 text-xs text-ink-soft">Day and hour stems use true solar time; clock offset {Math.round(chart.tstOffsetMinutes)} minutes.</p>}
    </section>
  );
}
