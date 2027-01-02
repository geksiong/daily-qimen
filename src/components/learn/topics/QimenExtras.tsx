import Link from "next/link";
import type { ReactNode } from "react";
import { PALACE_INFO, QIMEN_DOORS, QIMEN_DOOR_INFO, QIMEN_STAR_INFO, STEMS, STEM_INFO, type Stem } from "@/engine/glossary";
import { hourlyFlyingStars } from "@/engine/hourlyFlyingStars";
import { battleTitle } from "@/engine/qimenBattleTitles";
import { castQimen } from "@/engine/qimenEngine";
import { qimenHexagram, qimenMovingLine } from "@/engine/qimenHexagrams";
import { DOOR_LIFE_TOPIC, PLACED_LIFE_TOPICS } from "@/engine/qimenLifeTopics";
import { starVitality } from "@/engine/qimenStarVitality";
import { stemPairMarker, STEM_PAIR_MARKER_GLYPH, STEM_PAIR_MARKER_MEANING } from "@/engine/qimenStemPairMarkers";
import { stemVitality } from "@/engine/qimenStemVitality";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { wallToInstant } from "@/engine/solarTime";
import { HexagramGlyph } from "../../qimen/HexagramGlyph";
import { VitalityGlyph } from "../../qimen/VitalityGlyph";
import "../../qimen/QimenMingPan.css";
import { Zh } from "../../ui/Zh";
import { LearnSection, Note, RefTable } from "../primitives";

const PLATE_STEMS = STEMS.filter((stem) => stem !== "jia");
const PAIRS = PLATE_STEMS.flatMap((heaven) => PLATE_STEMS.map((earth) => [heaven, earth] as const));
const TRIGRAM_NUMBERS = [["☰", "乾"], ["☱", "兑"], ["☲", "离"], ["☳", "震"], ["☴", "巽"], ["☵", "坎"], ["☶", "艮"], ["☷", "坤"]] as const;

/** Palace 4 of the chart for 2 March 2026, 21:00 in Singapore; a test checks the facts the prose states. */
export function extrasExample() {
  const zone = "Asia/Singapore";
  const { epochMs } = wallToInstant({ year: 2026, month: 3, day: 2, hour: 21, minute: 0, second: 0 }, zone);
  const { plate, pillars, ju } = castQimen({ epochMs, zone, longitude: null, config: { ...DEFAULT_SCHOOL_CONFIG, use_true_solar_time: false } });
  const cell = plate.palaces[4];
  const [heaven, earth, star, door] = [cell.heavenStems[0]!, cell.earthStem, cell.stars[0]!, cell.door!];
  const flyingStar = hourlyFlyingStars(pillars.day.branch, pillars.hour.branch, ju.dun)[4];
  return {
    heaven, earth, star, door, flyingStar, dun: ju.dun, monthBranch: pillars.month.branch,
    marker: stemPairMarker(heaven, earth), title: battleTitle(heaven, earth)!,
    starDots: starVitality(star, 4, 9), stemDots: stemVitality(heaven, pillars.month.branch, 4),
    hexagram: qimenHexagram(star, door)!, moving: qimenMovingLine(star, door, flyingStar)!,
  };
}

/** Heaven stems down, earth stems across. */
function StemPairGrid({ caption, cell }: { caption: string; cell: (heaven: Stem, earth: Stem) => ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
      <table className="w-full min-w-[34rem] border-collapse text-center text-sm [&_td]:px-1 [&_td]:py-2 [&_th]:px-1 [&_th]:py-2">
        <caption className="px-4 pt-3 text-left text-xs text-ink-soft">{caption}</caption>
        <thead>
          <tr className="border-b border-hairline">
            <th scope="col" className="text-xs font-medium text-ink-soft">Heaven ↓ Earth →</th>
            {PLATE_STEMS.map((earth) => <th key={earth} scope="col" className="font-medium"><Zh>{STEM_INFO[earth].hanzi}</Zh></th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {PLATE_STEMS.map((heaven) => (
            <tr key={heaven}>
              <th scope="row" className="font-medium"><Zh>{STEM_INFO[heaven].hanzi}</Zh></th>
              {PLATE_STEMS.map((earth) => <td key={earth}>{cell(heaven, earth)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dots({ dots }: { dots: 1 | 2 | 3 | 4 | 5 }) {
  return <span className="inline-flex items-center gap-2"><VitalityGlyph dots={dots} /><span className="tabular-nums">{dots}</span></span>;
}

export function QimenExtras() {
  const ex = extrasExample();
  const titled = PAIRS.filter((pair) => battleTitle(...pair)).length;

  return (
    <>
      <p className="max-w-prose text-ink-soft">
        In Practitioner mode, the Qimen chart carries more than the standard stems (干), stars (星), doors (门) and deities (神). Select a palace on the chart to read its marks in words. Some of the extra marks are
        shorthand for traditional ideas. Others are borrowed from neighbouring systems, or belong to one school&rsquo;s way of drawing a chart.
        If the standard parts are new to you, start with <Link href="../qimen/" className="underline">Qimen Dunjia</Link>.
      </p>

      <LearnSection id="overview" title="What the extra marks are" hanzi="附注" pinyin="Fùzhù">
        <RefTable head={["Mark", "Where to look", "Charts", "Background"]}>
          <tr><td><a href="#stem-pairs" className="underline">○ ⊖ ⊗</a></td><td>Above the earth stem</td><td>Both</td><td className="text-ink-soft">Traditional verdicts, shown as symbols</td></tr>
          <tr><td><a href="#star-strength" className="underline">One to five dots</a></td><td>Above the star</td><td>Both</td><td className="text-ink-soft">Traditional idea, judged by palace</td></tr>
          <tr><td><a href="#stem-strength" className="underline">One to five dots</a></td><td>Above the heaven stem</td><td>Both</td><td className="text-ink-soft">One school&rsquo;s scoring rule</td></tr>
          <tr><td><a href="#battle-titles" className="underline">Battle title, <Zh>战</Zh></a></td><td>Beside the deity</td><td>Moment</td><td className="text-ink-soft">Borrowed from a military classic</td></tr>
          <tr><td><a href="#hexagrams" className="underline">Hexagram <Zh>卦</Zh> and red dot</a></td><td>Outer border</td><td>Both</td><td className="text-ink-soft">Borrowed from the Yijing (易经) and Plum Blossom numerology (梅花易数)</td></tr>
          <tr><td><a href="#flying-stars" className="underline">Number from 1 to 9</a></td><td>Bottom right of a palace</td><td>Moment</td><td className="text-ink-soft">Borrowed from flying-star feng shui (飞星风水)</td></tr>
          <tr><td><a href="#outer-plate" className="underline">Grey corner</a></td><td>Top right of a palace</td><td>Both</td><td className="text-ink-soft">Traditional inner and outer plates</td></tr>
          <tr><td><a href="#birth-charts" className="underline">Life topics, ages, <Zh>命</Zh></a></td><td>Bottom of a palace; beside the heaven stem</td><td>Birth</td><td className="text-ink-soft">Uses Qimen to read a life, not a moment</td></tr>
        </RefTable>
        <p>&ldquo;Both&rdquo; means birth and moment charts. The yearly chart uses the same plate without any of these marks.</p>
        <p>
          Treat all of these as commentary on the main reading. None of them affects the app&rsquo;s favourable or unfavourable result, which
          comes from the door, Void (空亡) and the <Link href="../qimen/#markers" className="underline">standard formations</Link>.
        </p>
        <Note>
          Several of these marks follow one school&rsquo;s method, and some of its rules are unpublished, so the app uses our best reconstruction.
          Other schools may use different rules or leave the marks out.
        </Note>
      </LearnSection>

      <LearnSection id="stem-pairs" title="Circles above the earth stem" hanzi="十干克应" pinyin="Shí Gān Kè Yìng">
        <p>
          Each palace has a heaven stem (天盘干) sitting over an earth stem (地盘干). Qimen tradition gives every such pair a verdict, often with a vivid name: 丙
          over 戊 is &ldquo;the bird falls into its nest&rdquo; (飞鸟跌穴), one of the best. The symbol sums up the verdict:
        </p>
        <RefTable head={["Symbol", "Verdict"]}>
          {(["circle", "minus", "cross"] as const).map((marker) => <tr key={marker}><td className="text-lg">{STEM_PAIR_MARKER_GLYPH[marker]}</td><td>{STEM_PAIR_MARKER_MEANING[marker]}</td></tr>)}
        </RefTable>
        <p>
          Order matters. 丙 over 戊 and 戊 over 丙 are both ○, but 癸 over 丙 is ○ while 丙 over 癸 is ⊗. No simple element rule produces the
          table, so it has to be looked up. 甲 is missing because it always hides behind another stem.
        </p>
        <p>
          On moment charts, some of the worst pairs are also named in black at the bottom left of the palace, such as 青龙逃走 (乙 over
          辛, &ldquo;the green dragon flees&rdquo;) and 朱雀投江 (丁 over 癸, &ldquo;the red bird dives into the river&rdquo;).
        </p>
        <StemPairGrid caption="Verdict for each stem pair" cell={(heaven, earth) => {
          const marker = stemPairMarker(heaven, earth);
          return <span className="text-base" title={STEM_PAIR_MARKER_MEANING[marker]}>{STEM_PAIR_MARKER_GLYPH[marker]}</span>;
        }} />
        <Note>
          The verdicts follow a{" "}
          <a href="https://pdfcoffee.com/qi-men-dun-jia-struktury-pdf-free.html" target="_blank" rel="noreferrer" className="underline underline-offset-2">published verdict table</a>.
          Other books grade some pairs differently.
        </Note>
      </LearnSection>

      <LearnSection id="star-strength" title="Dots above the star" hanzi="九星旺衰" pinyin="Jiǔ Xīng Wàng Shuāi">
        <p>
          The dots show how strongly a star can act where it has landed, from one (weakest) to five (strongest). Compare the star&rsquo;s element
          with its palace&rsquo;s element:
        </p>
        <RefTable head={["Dots", "State", "Relationship", "Example"]}>
          <tr><td><Dots dots={5} /></td><td><Zh>旺</Zh></td><td>Star produces the palace</td><td className="text-ink-soft">天英 (fire) in an earth palace</td></tr>
          <tr><td><Dots dots={4} /></td><td><Zh>相</Zh></td><td>Same element</td><td className="text-ink-soft">天冲 (wood) in a wood palace</td></tr>
          <tr><td><Dots dots={3} /></td><td><Zh>休</Zh></td><td>Palace produces the star</td><td className="text-ink-soft">天英 (fire) in a wood palace</td></tr>
          <tr><td><Dots dots={2} /></td><td><Zh>囚</Zh></td><td>Star controls the palace</td><td className="text-ink-soft">天辅 (wood) in an earth palace</td></tr>
          <tr><td><Dots dots={1} /></td><td><Zh>废</Zh></td><td>Palace controls the star</td><td className="text-ink-soft">天芮 (earth) in a wood palace</td></tr>
        </RefTable>
        <p>
          It may seem odd that giving energy away counts as strongest. The idea is that a star&rsquo;s job is to act on the palace below it, so it
          is at its best when it feeds that palace. In the rotating layout (转盘), 天禽 in the centre takes the same dots as 天芮, the star it travels with.
        </p>
        <p>
          Strong doesn&rsquo;t mean good. A strong star makes its own nature more pronounced, whether that nature helps or harms.
        </p>
        <Note>Strength is more often judged by the season, using the month branch (月令). This chart style uses the palace alone, so its dots can disagree with other software.</Note>
      </LearnSection>

      <LearnSection id="stem-strength" title="Dots above the heaven stem" hanzi="天干旺衰" pinyin="Tiān Gān Wàng Shuāi">
        <p>
          Heaven stems use the same five symbols but a different rule, which counts both the season and the place. Score the stem&rsquo;s element
          twice, once against the month branch and once against the palace:
        </p>
        <RefTable head={["Relationship", "State", "Points"]}>
          <tr><td>Same element</td><td><Zh>旺</Zh></td><td>5</td></tr>
          <tr><td>Month or palace produces the stem</td><td><Zh>相</Zh></td><td>4</td></tr>
          <tr><td>Stem controls the month or palace</td><td><Zh>囚</Zh></td><td>3</td></tr>
          <tr><td>Stem produces the month or palace</td><td><Zh>休</Zh></td><td>2</td></tr>
          <tr><td>Month or palace controls the stem</td><td><Zh>死</Zh></td><td>1</td></tr>
        </RefTable>
        <p>Add the two scores and subtract 3. Anything below 1 counts as one dot, and anything above 5 as five dots. The centre palace counts as earth.</p>
        <p>
          This ranks 囚 above 休, the reverse of the usual 旺相休囚死 order. When a palace holds two heaven stems, the dots describe the first.
        </p>
        <Note kind="provisional">This rule is our reconstruction, not a published one. It is least certain in the 午, 未, 申 and 酉 months, from early June to early October.</Note>
      </LearnSection>

      <LearnSection id="battle-titles" title="Battle titles" hanzi="百战奇略" pinyin="Bǎi Zhàn Qí Lüè">
        <p>
          The small blue text beside the deity is a chapter title from 百战奇略, <em>Extraordinary Strategies of a Hundred Battles</em>. Each of
          the book&rsquo;s hundred short chapters covers one military situation, such as using spies, fighting when outnumbered or negotiating peace.
          The book is traditionally credited to Liu Bowen (刘伯温), who is also linked with Qimen in legend, though it is probably older than he was.
        </p>
        <p>
          The title depends only on the stem pair, not on the deity it sits beside. It suggests a tactic or theme for the palace: 间战
          (spies) points to gathering information, and 不战 (not fighting) to holding back.
        </p>
        <StemPairGrid caption="Known titles; every one ends in 战. Blank pairs are not known yet." cell={(heaven, earth) => {
          const title = battleTitle(heaven, earth);
          return title && <span className="flex flex-col" title={`Chapter ${title.chapter}`}><Zh className="text-base">{title.hanzi.slice(0, -1)}</Zh><span className="text-[0.65rem] leading-tight text-ink-soft">{title.english}</span></span>;
        }} />
        <Note kind="provisional">
          This is the least conventional mark on the chart. We found no published source for the pairing and no formula behind it, so the app shows
          only the {titled} of {PAIRS.length} titles we know{titled < PAIRS.length ? " and leaves the rest blank" : ""}. The English names are our own short translations.
        </Note>
      </LearnSection>

      <LearnSection id="hexagrams" title="Hexagrams and the moving line" hanzi="卦象 · 动爻" pinyin="Guàxiàng · Dòngyáo">
        <p>
          Each outer palace also has a Yijing (易经) hexagram in the border. Every star and door has a home palace, and every outer palace has a trigram (卦).
          The star&rsquo;s home trigram goes on top and the door&rsquo;s goes below. The two characters beside the hexagram are the
          stem-and-branch pillar assigned to it in a published table. There are 64 hexagrams but only 60 pillars, so four pillars are used twice.
        </p>
        <p>
          The red dot marks the <strong>moving line</strong> (动爻), the one about to change. It is found with the kind of arithmetic used in Plum
          Blossom numerology (梅花易数), where each trigram has a number:
        </p>
        <RefTable head={TRIGRAM_NUMBERS.map(([glyph, hanzi]) => <Zh key={hanzi}>{glyph} {hanzi}</Zh>)}>
          <tr>{TRIGRAM_NUMBERS.map(([, hanzi], i) => <td key={hanzi} className="tabular-nums">{i + 1}</td>)}</tr>
        </RefTable>
        <p>
          Add the upper trigram&rsquo;s number, the lower trigram&rsquo;s number and the palace&rsquo;s hourly flying star. Divide by 6 and keep the
          remainder, counting 0 as 6. That is the moving line, counted from the bottom.
        </p>
        <p>
          Flip that line, solid to broken or broken to solid, and you get the <strong>changed hexagram</strong> (变卦). Readers usually take the first
          hexagram as the present situation and the changed one as where it is heading. Hover over a hexagram on the chart to see both.
        </p>
        <Note kind="provisional">This moving-line rule is our reconstruction, not a published one. It still needs checking for the 子, 丑 and 申 hours.</Note>
      </LearnSection>

      <LearnSection id="flying-stars" title="Hourly flying stars" hanzi="流时飞星" pinyin="Liú Shí Fēi Xīng">
        <p>
          The number at the bottom right of each palace on a moment chart is that hour&rsquo;s flying star. These nine stars come from feng shui and
          are separate from Qimen&rsquo;s own Nine Stars (九星), such as 天蓬 and 天英. They move to new palaces every two hours.
        </p>
        <p>
          The day&rsquo;s branch and the Dun (遁) decide which number starts in the centre at the 子 hour. It then rises by one each two-hour period in
          Yang Dun (阳遁) and falls by one in Yin Dun (阴遁). The other palaces are filled in number order in the same direction. Birth charts don&rsquo;t show
          these numbers but still use them to place the moving line.
        </p>
      </LearnSection>

      <LearnSection id="outer-plate" title="Grey corners" hanzi="内盘 · 外盘" pinyin="Nèipán · Wàipán">
        <p>
          A grey top-right corner marks a palace on the <strong>outer plate</strong> (外盘). The four outer-ring palaces without one form
          the <strong>inner plate</strong> (内盘). The split depends only on the Dun, and the centre is never shaded:
        </p>
        <RefTable head={["Dun", "Inner plate, no corner", "Outer plate, grey corner"]}>
          <tr><td>Yang <Zh>阳遁</Zh></td><td>1, 8, 3, 4 (north to southeast)</td><td>9, 2, 7, 6 (south to northwest)</td></tr>
          <tr><td>Yin <Zh>阴遁</Zh></td><td>9, 2, 7, 6 (south to northwest)</td><td>1, 8, 3, 4 (north to southeast)</td></tr>
        </RefTable>
        <p>
          The inner plate is the half of the ring that matches the current half of the year. Palaces 1, 8, 3 and 4 cover the solar terms (节气) from the
          winter solstice (冬至) up to the summer solstice (夏至), when Yang Dun runs. Palaces 9, 2, 7 and 6 cover the rest, when Yin Dun runs.
        </p>
        <p>Readers use the split to judge distance and timing:</p>
        <RefTable head={["Plate", "Distance", "Timing", "People and places"]}>
          <tr><td>Inner <Zh>内盘</Zh></td><td>Near</td><td>Fast</td><td className="text-ink-soft">Local, your own family or workplace</td></tr>
          <tr><td>Outer <Zh>外盘</Zh></td><td>Far</td><td>Slow</td><td className="text-ink-soft">Elsewhere, outsiders or another organisation</td></tr>
        </RefTable>
        <p>
          For a lost item, for example, a key symbol on the inner plate suggests it is close by. A grey corner is not a bad sign in itself.
        </p>
        <Note>The split is <a href="https://www.sina.cn/news/detail/5159033943365568.html" target="_blank" rel="noreferrer" className="underline underline-offset-2">widely taught</a>. Only the shaded corner is this chart style&rsquo;s own way of showing it.</Note>
      </LearnSection>

      <LearnSection id="birth-charts" title="Extra marks on birth charts" hanzi="命盘" pinyin="Mìngpán">
        <p>Qimen was made for questions about a moment. Some modern schools also cast a chart for the time of birth and read it as a map of a life.</p>
        <ul className="ml-5 max-w-prose list-disc space-y-2">
          <li><strong>命 Life Palace:</strong> the palace where the birth day&rsquo;s stem sits on the heaven plate (天盘). It stands for the person.</li>
          <li><strong>Age ranges:</strong> eight ten-year stages. Ages 1 to 10 start at the palace of the birth year&rsquo;s branch, and the stages move clockwise. Ages are nominal (虚岁), so you are 1 in your birth year. ★ marks the current stage.</li>
          <li><strong>Life topics:</strong> areas of life written at the bottom of each palace. Read a topic through the palace it lands in.</li>
        </ul>
        <p>Every door carries one topic of its own:</p>
        <RefTable head={["Door", "Topic"]}>
          {QIMEN_DOORS.map((door) => (
            <tr key={door}><td><Zh>{QIMEN_DOOR_INFO[door].hanzi}</Zh> {QIMEN_DOOR_INFO[door].english}</td><td><Zh>{DOOR_LIFE_TOPIC[door].hanzi}</Zh> {DOOR_LIFE_TOPIC[door].english}</td></tr>
          ))}
        </RefTable>
        <p>The other topics follow something else on the chart, so one palace can hold several and another none:</p>
        <RefTable head={["Topic", "Follows"]}>
          {PLACED_LIFE_TOPICS.map((topic) => <tr key={topic.hanzi}><td><Zh>{topic.hanzi}</Zh> {topic.english}</td><td>{topic.basis}</td></tr>)}
        </RefTable>
        <p>
          Many of these fit traditional associations: 天芮 is the illness star, 天辅 the star of teaching, and 六合 the deity of union. The year,
          month and hour stems stand for parents, siblings and children, while the day stem is the person.
        </p>
        <Note kind="provisional">
          The life-topic rules are our reconstruction, not a published method. Mother and Father are the least certain. Some charts also list 元辰
          (inner self), which the app leaves out because we don&rsquo;t know its rule yet.
        </Note>
      </LearnSection>

      <LearnSection id="example" title="Worked example: one palace, every mark" hanzi="例" pinyin="Lì">
        <p>
          This is the southeast palace (4, {PALACE_INFO[4].element}) at 9pm on 2 March 2026 in Singapore, with True Solar Time (真太阳时) off. It is a 寅 (wood) month.
        </p>
        <RefTable head={["Mark", "Worked out from", "Result"]}>
          <tr><td>Stem pair</td><td><Zh>{STEM_INFO[ex.heaven].hanzi}</Zh> over <Zh>{STEM_INFO[ex.earth].hanzi}</Zh></td><td>{STEM_PAIR_MARKER_GLYPH[ex.marker]} {STEM_PAIR_MARKER_MEANING[ex.marker]}</td></tr>
          <tr><td>Battle title</td><td>The same pair</td><td><Zh>{ex.title.hanzi}</Zh> {ex.title.english}</td></tr>
          <tr><td>Star strength</td><td><Zh>{QIMEN_STAR_INFO[ex.star].hanzi}</Zh> ({QIMEN_STAR_INFO[ex.star].element}) is produced by the wood palace</td><td><Dots dots={ex.starDots.dots} /></td></tr>
          <tr><td>Stem strength</td><td><Zh>{STEM_INFO[ex.heaven].hanzi}</Zh> ({STEM_INFO[ex.heaven].element}): month {ex.stemDots.monthScore} + palace {ex.stemDots.palaceScore} − 3</td><td><Dots dots={ex.stemDots.dots} /></td></tr>
          <tr><td>Hexagram</td><td><Zh>{QIMEN_STAR_INFO[ex.star].hanzi}</Zh> gives 离 above; <Zh>{QIMEN_DOOR_INFO[ex.door].hanzi}</Zh> gives 乾 below</td>
            <td><span className="inline-flex items-center gap-2"><HexagramGlyph lines={ex.hexagram.lines} movingLine={ex.moving.line} /><Zh>{ex.hexagram.name}</Zh></span></td></tr>
          <tr><td>Moving line</td><td>3 + 1 + flying star {ex.flyingStar} = 12; remainder 0</td><td>Line {ex.moving.line}, the top</td></tr>
          <tr><td>Changed hexagram</td><td>Flip the top line</td><td><span className="inline-flex items-center gap-2"><HexagramGlyph lines={ex.moving.changed.lines} /><Zh>{ex.moving.changed.name}</Zh></span></td></tr>
          <tr><td>Grey corner</td><td>Palace 4 in {ex.dun === "yang" ? "Yang" : "Yin"} Dun</td><td>None: inner plate, so near and fast</td></tr>
        </RefTable>
        <p>
          The marks can pull in different directions. Here the heaven stem is at full strength, but its pairing is inauspicious, so one reading is a
          capable actor in an awkward position. The title, Scouting (<Zh>{ex.title.hanzi}</Zh>), suggests finding out more before committing. Start with the door
          and the question, then use marks like these to add detail.
        </p>
      </LearnSection>
    </>
  );
}
