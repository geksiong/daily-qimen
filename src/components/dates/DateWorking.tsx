import { DAY_RULE_POINTS, SCORES, type DayRule, type DaySupport, type ScoredDay, type ScoredWindow } from "@/engine/dateFinder";
import { PALACE_INFO } from "@/engine/glossary";
import { FORMATION_LABEL, formatRange, shiChenHanzi } from "@/lib/format";
import { Term } from "../ui/Term";
import { Zh } from "../ui/Zh";

const RULE: Record<DayRule, [string, string]> = {
  officer_match: ["建除", "Day officer suits this intent"],
  favourable_or_gui_ren: ["用神 / 贵人", "Favourable element or Nobleman"],
  huang_dao: ["黄道", "Yellow Path day"],
  hei_dao: ["黑道", "Black Path day"],
  sui_po: ["岁破", "Year Breaker"],
};
const SUPPORT: Record<DaySupport, string> = { favourable_stem: "day stem", favourable_branch: "day branch", gui_ren: "Nobleman branch" };
const signed = (n: number) => (n < 0 ? `−${-n}` : n > 0 ? `+${n}` : "0");

function Points({ hanzi, english, points }: { hanzi: string; english: string; points: number }) {
  return (
    <li className="flex items-baseline justify-between gap-3">
      <span><Zh className="mr-1.5 text-ink">{hanzi}</Zh>{english}</span>
      <span className="tabular-nums text-ink">{signed(points)}</span>
    </li>
  );
}

function WindowWorking({ w, zone }: { w: ScoredWindow; zone: string }) {
  const palace = PALACE_INFO[w.matterPalace];
  const reasons = w.qimenReasons.map((r) =>
    r === "no_door" ? "no door"
    : r === "not_san_ji_men" ? "not one of the three lucky doors"
    : `${FORMATION_LABEL[r].hanzi} ${FORMATION_LABEL[r].english}`);
  return (
    <li className="space-y-1">
      <p className="flex items-baseline justify-between gap-3">
        <span><Zh className="mr-1.5 text-ink">{w.hourPillar.hanzi}</Zh>{shiChenHanzi(w.branch, w.part)} <span className="tabular-nums">{formatRange(w.startEpochMs, w.endEpochMs, zone)}</span></span>
        <span className="tabular-nums text-ink">{signed(w.score)}</span>
      </p>
      <p>
        <Zh>{w.huangDao ? "黄道" : "黑道"}</Zh> {w.huangDao ? "Yellow Path" : "Black Path"}
        {w.guiRen && <> · <Zh>贵人</Zh> Nobleman hour ({signed(SCORES.windowGuiRen)})</>}
        {w.huangDao && w.qimenSignal === "green" && <> · Yellow Path with favourable Qimen ({signed(SCORES.windowHuangDaoAndQimen)})</>}
      </p>
      <p>
        <Zh>用神</Zh> <Zh>{palace.hanzi}</Zh>{w.matterPalace} {palace.direction} · {w.matterDoor ? <Term id={w.matterDoor} /> : "no door"}
        {reasons.length > 0 && <> · unfavourable: {reasons.join(", ")}</>}
      </p>
    </li>
  );
}

/** How a day earned its score: each rule's points, then each window's Qimen reading. */
export function DateWorking({ day, zone, narrow = false }: { day: ScoredDay; zone: string; narrow?: boolean }) {
  return (
    <div className={`grid gap-5 border-t border-hairline pt-3 text-xs text-ink-soft ${narrow ? "" : "md:grid-cols-2"}`}>
      <div>
        <h4 className="mb-2 font-medium text-ink">Day <Zh serif>{day.dayPillar.hanzi}</Zh></h4>
        <ul className="space-y-1">
          {day.reasons.map((r) => (
            <Points key={r} hanzi={RULE[r][0]} points={DAY_RULE_POINTS[r]}
              english={r === "favourable_or_gui_ren" ? `${RULE[r][1]} (${day.support.map((s) => SUPPORT[s]).join(", ")})` : RULE[r][1]} />
          ))}
        </ul>
        <p className="mt-2 border-t border-hairline pt-2 tabular-nums">Day {day.dayScore} + best window {day.windows[0]!.score} = <strong className="text-ink">{day.total}</strong></p>
      </div>
      <div>
        <h4 className="mb-2 font-medium text-ink">Windows <Zh>时辰</Zh></h4>
        <ul className="space-y-3">{day.windows.map((w) => <WindowWorking key={w.startEpochMs} w={w} zone={zone} />)}</ul>
      </div>
    </div>
  );
}
