import { BRANCH_INFO, PALACE_INFO, QIMEN_DEITY_INFO, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEM_INFO, type PalaceNumber } from "@/engine/glossary";
import { hourlyFlyingStars } from "@/engine/hourlyFlyingStars";
import { XUN_YI } from "@/engine/lookupTables";
import { starWithHome } from "@/engine/qimenCommon";
import { qimenAgeRanges } from "@/engine/qimenAgeRanges";
import { battleTitle } from "@/engine/qimenBattleTitles";
import { qimenCellAnnotations } from "@/engine/qimenCellAnnotations";
import { qimenHexagram, qimenMovingLine } from "@/engine/qimenHexagrams";
import { isStemPairMarkerObserved, stemPairMarker, STEM_PAIR_MARKER_GLYPH, STEM_PAIR_MARKER_MEANING } from "@/engine/qimenStemPairMarkers";
import { qimenLifeTopics } from "@/engine/qimenLifeTopics";
import { starVitality } from "@/engine/qimenStarVitality";
import { stemVitality } from "@/engine/qimenStemVitality";
import { dayStemPalace, tianYi, type QimenChart } from "@/engine/qimenEngine";
import { instantToWall } from "@/engine/solarTime";
import { lunarDateTimeLabel, pillarFromIndex } from "@/engine/tymeAdapter";
import { PillarCard } from "../PillarCard";
import { HexagramGlyph } from "./HexagramGlyph";
import { QimenChartZoom } from "./QimenChartZoom";
import { VitalityGlyph } from "./VitalityGlyph";
import { Zh } from "../ui/Zh";
import "./QimenMingPan.css";

const LAYOUT: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];
/** Outer plate (外盘) palaces, marked with a grey corner. */
const OUTER_PLATE_PALACES = {
  yang: new Set<PalaceNumber>([9, 2, 7, 6]),
  yin: new Set<PalaceNumber>([1, 8, 3, 4]),
};
const BRANCHES: Record<PalaceNumber, string> = { 1: "子", 2: "未 申", 3: "卯", 4: "辰 巳", 5: "", 6: "戌 亥", 7: "酉", 8: "丑 寅", 9: "午" };
const NUMERALS = "一二三四五六七八九";
const XUN_PAIRS = XUN_YI.map((hiddenYi, index) => ({ leader: pillarFromIndex(index * 10).hanzi, hiddenYi }));

function BorderPalace({ palace }: { palace: PalaceNumber }) {
  const info = PALACE_INFO[palace];
  return <span title={`Palace ${palace}: ${info.directionHanzi} ${info.direction}; branches ${BRANCHES[palace]}`}><Zh>{info.directionHanzi}</Zh> {info.direction} {palace}<Zh className="mingpan-border-branches">{BRANCHES[palace]}</Zh></span>;
}

function SidePalace({ palace }: { palace: PalaceNumber }) {
  const info = PALACE_INFO[palace];
  return <div className="mingpan-side" aria-hidden title={`Palace ${palace}: ${info.directionHanzi} ${info.direction}; branches ${BRANCHES[palace]}`}><span><Zh>{info.directionHanzi}</Zh> {info.direction} {palace}<Zh className="mingpan-border-branches">{BRANCHES[palace]}</Zh></span></div>;
}

function HexagramBorder({ palace, side = false, chart, flyingStar }: { palace: PalaceNumber; side?: boolean; chart: QimenChart; flyingStar: number }) {
  const cell = chart.plate.palaces[palace];
  const hexagram = qimenHexagram(cell.stars[0] ?? null, cell.door);
  if (!hexagram) return <div className="mingpan-hex-item" title="No hexagram: this palace has no door or contains the center star 天禽" aria-label={`Palace ${palace}: no hexagram`}>—</div>;
  const moving = qimenMovingLine(cell.stars[0] ?? null, cell.door, flyingStar);
  return <div className={`mingpan-hex-item${side ? " mingpan-hex-side-item" : ""}`} title={`Palace ${palace}: ${hexagram.name} (${hexagram.number}), ${hexagram.jiaZi}${moving ? `; moving line (动爻) ${moving.line} from the bottom, changing to ${moving.changed.name} (${moving.changed.number})` : ""}`} aria-label={`Palace ${palace} hexagram ${hexagram.name}, ${hexagram.jiaZi}${moving ? `; moving line ${moving.line}, changing to ${moving.changed.name}` : ""}`}>
    <Zh className="mingpan-hex-ganzhi">{hexagram.jiaZi}</Zh>
    <HexagramGlyph lines={hexagram.lines} movingLine={moving?.line} />
    <Zh className="mingpan-hex-name">{hexagram.name}</Zh>
  </div>;
}

export function QimenMingPan({ chart, source, title, currentEpochMs }: { chart: QimenChart; source: "birth" | "moment"; title: string; currentEpochMs?: number | null }) {
  const wall = instantToWall(chart.epochMs, chart.zone);
  const date = `${wall.day}/${wall.month}/${wall.year}`;
  const time = `${String(wall.hour).padStart(2, "0")}:${String(wall.minute).padStart(2, "0")}`;
  const ju = chart.ju;
  const plate = chart.plate;
  const hourlyStars = hourlyFlyingStars(chart.pillars.day.branch, chart.pillars.hour.branch, ju.dun);
  const pillarBranches = new Set(Object.values(chart.pillars).map((pillar) => pillar.branch));
  const centerBorrowStar = plate.layout === "zhuan_pan" && plate.borrowPalace !== null
    ? QIMEN_STAR_INFO[starWithHome(plate.borrowPalace)]
    : null;
  const ruiPalace = LAYOUT.find((p) => plate.palaces[p].stars.includes("rui"));
  if (ruiPalace === undefined) throw new Error("Tian Rui is missing from the Qimen plate");
  const lunarLabel = lunarDateTimeLabel(wall);
  const tianYiInfo = tianYi(plate);
  const lifePalace = source === "birth" ? dayStemPalace(plate, chart.pillars.day.index).palace : null;
  const lifeTopics = source === "birth" ? qimenLifeTopics(chart) : null;
  const ageRanges = source === "birth" ? qimenAgeRanges(chart.pillars.year.branch) : null;
  const currentAge = source === "birth" && currentEpochMs != null
    ? instantToWall(currentEpochMs, chart.zone).year - wall.year + 1
    : null;
  return (
    <section className="mingpan" aria-label={title}>
      <header className="mingpan-banner">
        <h2>{title}</h2>
      </header>
      <div className="mingpan-summary">
        <div className="mingpan-summary-top">
          <div className="mingpan-pillars" aria-label="Four pillars">
            <PillarCard hanziLabel="时" englishLabel="Hour" pillar={chart.pillars.hour} />
            <PillarCard hanziLabel="日" englishLabel="Day" pillar={chart.pillars.day} emphasis />
            <PillarCard hanziLabel="月" englishLabel="Month" pillar={chart.pillars.month} />
            <PillarCard hanziLabel="年" englishLabel="Year" pillar={chart.pillars.year} />
          </div>
          <dl className="mingpan-facts mingpan-time-facts">
            <div><dt>阳历 · Solar</dt><dd>{date}</dd></div>
            <div><dt>时间 · Time</dt><dd>{time} <span className="mingpan-muted">{chart.zone}</span></dd></div>
            <div><dt>农历 · Lunar</dt><dd><Zh>{lunarLabel}</Zh></dd></div>
            <div><dt>节气 · Term</dt><dd><Zh>{ju.termName}</Zh></dd></div>
          </dl>
        </div>
        <dl className="mingpan-facts mingpan-detail-facts">
          <div><dt>局数 · Ju</dt><dd><Zh>{ju.dun === "yin" ? "阴遁" : "阳遁"}{NUMERALS[ju.ju - 1]}局</Zh> · <Zh>{{ upper: "上元", middle: "中元", lower: "下元" }[ju.yuan]}</Zh></dd></div>
          <div><dt>值使 · Lead door</dt><dd><Zh>{QIMEN_DOOR_INFO[plate.zhiShiDoor].hanzi}</Zh> · {PALACE_INFO[plate.zhiShiPalace].direction}</dd></div>
          <div><dt>值符 · Lead star</dt><dd><Zh>{QIMEN_STAR_INFO[plate.zhiFuStar].hanzi}</Zh> · {PALACE_INFO[plate.zhiFuPalace].direction}</dd></div>
          <div><dt>天乙 · Tian Yi</dt><dd><Zh>{QIMEN_STAR_INFO[tianYiInfo.star].hanzi}</Zh> · <Zh>{PALACE_INFO[tianYiInfo.palace].directionHanzi}</Zh> {PALACE_INFO[tianYiInfo.palace].direction}{tianYiInfo.palace}</dd></div>
          <div className="mingpan-lead-fact">
            <dt>旬首 · Lead</dt>
            <dd>
              <Zh>{plate.xunShou.hanzi} → {STEM_INFO[plate.xunShou.hiddenYi].hanzi}</Zh>
              <span className="mingpan-muted"><Zh>甲</Zh> hides under <Zh>{STEM_INFO[plate.xunShou.hiddenYi].hanzi}</Zh></span>
              <details className="mingpan-xun-details">
                <summary>Six Jia pairs <Zh>六甲遁六仪</Zh></summary>
                <div className="mingpan-xun-pairs">
                  {XUN_PAIRS.map(({ leader, hiddenYi }) => (
                    <span key={leader} className={hiddenYi === plate.xunShou.hiddenYi ? "mingpan-xun-current" : undefined}>
                      <Zh>{leader} → {STEM_INFO[hiddenYi].hanzi}</Zh>
                    </span>
                  ))}
                </div>
              </details>
            </dd>
          </div>
          <div><dt>符首 · Hidden stem</dt><dd><Zh>{STEM_INFO[plate.xunShou.hiddenYi].hanzi}</Zh></dd></div>
          <div><dt>格局 · Formation</dt><dd><Zh>{plate.starFanYin ? "星反吟" : plate.starFuYin ? "星伏吟" : plate.doorFanYin ? "门反吟" : plate.doorFuYin ? "门伏吟" : "无"}</Zh></dd></div>
        </dl>
      </div>
      <QimenChartZoom>
      <div className="mingpan-outer-frame">
      <div className="mingpan-hex-row mingpan-hex-top">
        {([4, 9, 2] as const).map((p) => <HexagramBorder key={p} palace={p} chart={chart} flyingStar={hourlyStars[p]} />)}
      </div>
      <div className="mingpan-hex-left"><HexagramBorder palace={3} chart={chart} flyingStar={hourlyStars[3]} side /></div>
      <div className="mingpan-inner-board">
      <div className="mingpan-compass" aria-hidden>
        {([4, 9, 2] as const).map((p) => <BorderPalace key={p} palace={p} />)}
      </div>
      <div className="mingpan-plate-wrap">
        <SidePalace palace={3} />
        <div className="mingpan-plate" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }} role="grid" aria-label="Nine palace Qimen plate">
          {LAYOUT.map((p) => {
            const cell = plate.palaces[p];
            const info = PALACE_INFO[p];
            const door = cell.door ? QIMEN_DOOR_INFO[cell.door] : null;
            const deity = cell.deity ? QIMEN_DEITY_INFO[cell.deity] : null;
            const stars = cell.stars.map((s) => QIMEN_STAR_INFO[s]);
            const vitality = cell.stars[0] ? starVitality(cell.stars[0], p, ruiPalace) : null;
            const primaryHeavenStem = cell.heavenStems[0] ?? (p === 5 ? cell.earthStem : undefined);
            const heaven = cell.heavenStems.length ? cell.heavenStems.map((s) => STEM_INFO[s]) : primaryHeavenStem ? [STEM_INFO[primaryHeavenStem]] : [];
            const heavenVitality = primaryHeavenStem ? stemVitality(primaryHeavenStem, chart.pillars.month.branch, p) : null;
            const pairMarker = stemPairMarker(primaryHeavenStem, cell.earthStem);
            const pairMarkerGlyph = STEM_PAIR_MARKER_GLYPH[pairMarker];
            const pairMarkerTitle = `Heaven ${heaven[0]?.hanzi ?? "?"} over earth ${STEM_INFO[cell.earthStem].hanzi}: ${pairMarker === "unknown" ? "" : `${pairMarkerGlyph} `}${STEM_PAIR_MARKER_MEANING[pairMarker]}${primaryHeavenStem && pairMarker !== "unknown" && !isStemPairMarkerObserved(primaryHeavenStem, cell.earthStem) ? "; from published table, not yet confirmed by a sample chart" : ""}`;
            const hiddenJiaHere = cell.heavenStems.includes(plate.xunShou.hiddenYi);
            const isLifePalace = p === lifePalace;
            const voidBranches = plate.kongWang.filter((branch) => BRANCH_INFO[branch].palace === p);
            const voidLabel = voidBranches.map((branch) => BRANCH_INFO[branch].hanzi).join("");
            const filledVoidBranches = voidBranches.filter((branch) => pillarBranches.has(branch));
            const ageRange = ageRanges?.[p];
            const topics = lifeTopics?.[p].length ? lifeTopics[p] : null;
            const isCurrentAgeRange = ageRange && currentAge !== null && currentAge >= ageRange.start && currentAge <= ageRange.end;
            const battle = source === "moment" ? battleTitle(primaryHeavenStem, cell.earthStem) : null;
            const annotations = source === "moment" ? qimenCellAnnotations(plate, p) : [];
            return (
              <div className={`mingpan-cell${OUTER_PLATE_PALACES[ju.dun].has(p) ? " mingpan-cell-dun-corner" : ""}`} role="gridcell" key={p} aria-label={`${info.english} palace ${p}, ${info.direction}${OUTER_PLATE_PALACES[ju.dun].has(p) ? "; outer plate (外盘)" : ""}${ageRange ? `; ages ${ageRange.start} to ${ageRange.end}${isCurrentAgeRange ? ", current age range" : ""}` : ""}${topics ? `; life topics ${topics.map((topic) => topic.english).join(", ")}` : ""}${isLifePalace ? "; Life Palace (命宫)" : ""}; ${deity?.english ?? "no deity"}; ${stars.map((s) => s.english).join(" and ") || "no star"}${vitality ? `; star vitality ${vitality.dots} dots (${vitality.state})` : ""}; ${door?.english ?? "no door"}; heaven ${heaven.map((s) => s.hanzi).join("")}${heavenVitality ? ` (${heaven[0].hanzi} vitality ${heavenVitality.dots} dots)` : ""}; earth ${STEM_INFO[cell.earthStem].hanzi}; stem pair ${STEM_PAIR_MARKER_MEANING[pairMarker]}${battle ? `; battle title ${battle.hanzi} (${battle.english})` : ""}${hiddenJiaHere ? `; hidden Jia ${plate.xunShou.hanzi} under ${STEM_INFO[plate.xunShou.hiddenYi].hanzi}` : ""}${cell.jiXing.length ? "; Six Instruments Punishment" : ""}${cell.menPo ? "; Door oppression" : ""}${annotations.length ? `; patterns ${annotations.map((a) => a.hanzi).join(", ")}` : ""}${voidBranches.length ? `; void ${voidLabel} from ${plate.voidBasis} pillar` : ""}${filledVoidBranches.length ? `; filled void ${filledVoidBranches.map((branch) => BRANCH_INFO[branch].hanzi).join("")}` : ""}${cell.yiMa ? `; horse ${BRANCH_INFO[plate.horse].hanzi} from ${plate.horseBasis} pillar` : ""}`}>
                {OUTER_PLATE_PALACES[ju.dun].has(p) && <span className="mingpan-outer-corner" title="Outer plate (外盘): far, slow" aria-hidden="true" />}
                <div className="mingpan-cell-top"><span className={`el-${info.element}`} title={`Palace: ${info.english} (${info.hanzi}), ${info.direction}`}><Zh>{info.hanzi}</Zh><small>{info.element === "wood" ? "木" : info.element === "fire" ? "火" : info.element === "earth" ? "土" : info.element === "metal" ? "金" : "水"}</small></span><span className="mingpan-component-with-marker"><span className={`mingpan-heaven el-${heaven[0]?.element ?? "earth"}`} title={`Heaven plate (天盘): ${heaven.map((s) => `${s.english} (${s.hanzi})`).join(", ") || "none"}${heavenVitality ? `; ${heaven[0].hanzi} vitality ${heavenVitality.dots} dots (month ${heavenVitality.monthScore} + palace ${heavenVitality.palaceScore})` : ""}`}>{heavenVitality && <VitalityGlyph dots={heavenVitality.dots} />}<Zh>{heaven.map((s) => s.hanzi).join("·")}</Zh></span>{isLifePalace && <span className="mingpan-cell-marker mingpan-symbol-badge mingpan-badge-life" title="Life Palace (命宫): birth day stem on the heaven plate"><Zh>命</Zh></span>}{hiddenJiaHere && <span className="mingpan-cell-marker mingpan-dun-marker" title={`${plate.xunShou.hanzi} hides under ${STEM_INFO[plate.xunShou.hiddenYi].hanzi} (六甲遁六仪)`}><Zh>遁</Zh></span>}</span></div>
                <div className="mingpan-cell-main"><span className="mingpan-star-with-marker"><span className={`mingpan-star-group el-${stars[0]?.element ?? "earth"}`} title={`Nine Stars (九星): ${stars.map((s) => `${s.english} (${s.hanzi})`).join(", ") || "none"}${vitality ? `; vitality ${vitality.dots} dots (${vitality.state})` : ""}`}>{vitality && <VitalityGlyph dots={vitality.dots} />}<span className="mingpan-star"><Zh>{stars.map((s) => s.hanzi).join("·")}</Zh></span></span>{cell.jiXing.length > 0 && <span className="mingpan-cell-marker mingpan-symbol-badge mingpan-badge-punishment" title={`Six Instruments Punishment (六仪击刑): heaven stem ${cell.jiXing.map((s) => STEM_INFO[s].hanzi).join("·")} is punished in this palace`}><Zh>刑</Zh></span>}</span>{door
                  ? <span className="mingpan-component-with-marker"><span className={`mingpan-door el-${door.element}`} title={`Eight Doors (八门): ${door.english} (${door.hanzi})`}><Zh serif>{door.hanzi.slice(0, 1)}</Zh></span>{/* Moment charts already list 門迫 among the palace annotations. */}{cell.menPo && source === "birth" && <span className="mingpan-cell-marker mingpan-symbol-badge mingpan-badge-oppression" title="Door oppression (门迫): the Door controls the palace"><Zh>迫</Zh></span>}</span>
                  : p === 5
                    ? <span className="mingpan-center-label" aria-label={`${source === "moment" ? "Moment" : "Birth"} chart center palace, no door`} title={`${source === "moment" ? "Moment chart (时盘)" : "Birth chart (命盘)"}: center palace, no door`}><Zh serif>{source === "moment" ? "时" : "命"}</Zh></span>
                    : <span className="mingpan-no-door" aria-label="No door" title="Eight Doors (八门): no door in this palace">—</span>}
                  {(deity || battle) && <span className="mingpan-deity-group">
                    {deity && <span className="mingpan-deity-name" title={`Eight Deities (八神): ${deity.english} (${deity.hanzi})`}><Zh>{deity.hanzi}</Zh></span>}
                    {battle && <Zh className="mingpan-battle-title" title={`百战奇略 chapter ${battle.chapter}: ${battle.english} (${battle.hanzi}), from heaven ${heaven[0].hanzi} over earth ${STEM_INFO[cell.earthStem].hanzi}`}>{battle.hanzi}</Zh>}
                  </span>}</div>
                <div className="mingpan-cell-bottom"><span className="mingpan-earth-pair"><span className={`mingpan-stem-pair-marker${pairMarker === "unknown" ? " mingpan-stem-pair-unknown" : ` el-${STEM_INFO[cell.earthStem].element}`}`} title={pairMarkerTitle} aria-label={pairMarkerTitle}><Zh>{pairMarkerGlyph}</Zh></span><span className={`mingpan-earth el-${STEM_INFO[cell.earthStem].element}`} title={`Earth plate (地盘): ${STEM_INFO[cell.earthStem].english} (${STEM_INFO[cell.earthStem].hanzi})`}><Zh>{STEM_INFO[cell.earthStem].hanzi}</Zh></span></span></div>
                {p === 5 && centerBorrowStar && <Zh className="mingpan-center-borrow" title={`Center star 天禽 lodges with ${centerBorrowStar.english} (${centerBorrowStar.hanzi})`}>寄{centerBorrowStar.hanzi}</Zh>}
                {annotations.length > 0 && <div className="mingpan-cell-annotations" aria-hidden="true">{annotations.map((annotation) => <Zh key={annotation.id} className={`mingpan-annotation mingpan-annotation-${annotation.tone}`} title={annotation.hanzi}>{annotation.hanzi}</Zh>)}</div>}
                {(topics || ageRange) && <div className="mingpan-cell-foot">{topics && <span className="mingpan-life-topics">{topics.map((topic) => <Zh key={topic.hanzi} title={`${topic.english}, from the ${topic.basis}`}>{topic.hanzi}</Zh>)}</span>}{ageRange && <span className="mingpan-age-range" title={`Ages ${ageRange.start}–${ageRange.end}${isCurrentAgeRange ? " · current age range" : ""}`}>{isCurrentAgeRange && <span className="mingpan-age-star" aria-hidden="true">★</span>}{ageRange.start}–{ageRange.end}</span>}</div>}
                {source === "moment" && <span className="mingpan-hourly-star" title={`Hourly flying star (流时飞星): ${hourlyStars[p]}`} aria-label={`Hourly flying star ${hourlyStars[p]}`}>{hourlyStars[p]}</span>}
                {(cell.yiMa || voidBranches.length > 0) && <div className="mingpan-cell-markers">
                  {cell.yiMa && <span className="mingpan-cell-marker mingpan-symbol-badge mingpan-badge-horse" title={`Horse star (驿马, ${plate.horseBasis} pillar): ${BRANCH_INFO[plate.horse].english} (${BRANCH_INFO[plate.horse].hanzi})`}><Zh>马</Zh></span>}
                  {voidBranches.length > 0 && <span className="mingpan-void-marker" title={`Void (空亡, ${plate.voidBasis} pillar): ${voidBranches.map((branch) => `${BRANCH_INFO[branch].english} (${BRANCH_INFO[branch].hanzi})`).join(", ")}${filledVoidBranches.length ? `; filled by a chart pillar: ${filledVoidBranches.map((branch) => BRANCH_INFO[branch].hanzi).join("")}` : ""}`}>
                    <Zh className="mingpan-void-branch">{voidLabel}</Zh>
                    <span className={`mingpan-cell-marker mingpan-symbol-badge mingpan-badge-void${filledVoidBranches.length ? " mingpan-badge-void-filled" : ""}`}><Zh>空</Zh></span>
                  </span>}
                </div>}
              </div>
            );
          })}
        </div>
        <SidePalace palace={7} />
      </div>
      <div className="mingpan-compass" aria-hidden>
        {([8, 1, 6] as const).map((p) => <BorderPalace key={p} palace={p} />)}
      </div>
      </div>
      <div className="mingpan-hex-right"><HexagramBorder palace={7} chart={chart} flyingStar={hourlyStars[7]} side /></div>
      <div className="mingpan-hex-row mingpan-hex-bottom">
        {([8, 1, 6] as const).map((p) => <HexagramBorder key={p} palace={p} chart={chart} flyingStar={hourlyStars[p]} />)}
      </div>
      </div>
      </QimenChartZoom>
    </section>
  );
}
