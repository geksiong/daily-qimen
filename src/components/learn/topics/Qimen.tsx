import Link from "next/link";
import {
  PALACE_INFO, PALACE_RING, QIMEN_DEITY_INFO, QIMEN_DOORS, QIMEN_DOOR_INFO, QIMEN_STARS, QIMEN_STAR_INFO, STEM_INFO,
  type PalaceNumber, type QimenDeity,
} from "@/engine/glossary";
import { INTENTS, INTENT_INFO } from "@/engine/intents";
import { JI_XING_PALACE, XUN_YI } from "@/engine/lookupTables";
import { earthPlate } from "@/engine/qimenCommon";
import type { JuResult } from "@/engine/qimenJu";
import { FORMATION_LABEL } from "@/lib/format";
import { symbolText } from "@/lib/format";
import { juExample } from "@/lib/juExample";
import { Zh } from "../../ui/Zh";
import { ElementTag, HanziPinyin, LearnSection, Note, RefTable } from "../primitives";
import { QimenSteps } from "../QimenSteps";

const LUO_SHU: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const DEITY_ORDER: QimenDeity[] = ["zhi_fu_deity", "teng_she", "tai_yin", "liu_he", "bai_hu", "xuan_wu", "jiu_di", "jiu_tian"];

const juName = (j: JuResult) => `${j.dun === "yang" ? "阳遁" : "阴遁"}${"一二三四五六七八九"[j.ju - 1]}局`;

/** Small 3×3 Luo Shu table of one value per palace. */
function MiniGrid({ cell, label }: { cell: (p: PalaceNumber) => React.ReactNode; label: string }) {
  return (
    <div role="table" aria-label={label} className="inline-grid grid-cols-3 overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-paper-raised text-center">
      {LUO_SHU.map((p) => (
        <div key={p} role="cell" className="flex h-16 w-16 flex-col items-center justify-center border-hairline [&:nth-child(-n+6)]:border-b [&:not(:nth-child(3n))]:border-r">
          {cell(p)}
          <span className="text-[0.6rem] text-ink-faint">{p} {PALACE_INFO[p].direction !== "C" ? PALACE_INFO[p].direction : ""}</span>
        </div>
      ))}
    </div>
  );
}

export function Qimen() {
  const exampleEarth = earthPlate("yang", 1);

  return (
    <>
      <p className="max-w-prose text-ink-soft">
        Qimen Dunjia (奇门遁甲, &ldquo;mysterious gates, hidden Jia&rdquo;) builds a chart for a moment rather than a person. It lays the stems,
        nine stars (九星), eight doors (八门) and eight deities (八神) across the nine palaces (九宫) of the Luo Shu square (洛书), then reads the palaces that stand for you and
        for your question.
      </p>

      <LearnSection id="palaces" title="The nine palaces" hanzi="九宫" pinyin="Jiǔ Gōng">
        <p>
          The palaces follow the Luo Shu magic square, where every row, column and diagonal adds to 15. South is at the top, as on traditional
          Chinese maps. Each outer palace has a trigram (卦), a direction, an element and a home star and door. The centre (5) has no door, and its
          star, Tian Qin (天禽), borrows a neighbouring palace.
        </p>
        <div className="flex flex-wrap items-start gap-6">
          <MiniGrid label="Luo Shu palaces" cell={(p) => <><Zh serif className="text-lg">{PALACE_INFO[p].trigramGlyph || "中"}</Zh><Zh className="text-xs">{PALACE_INFO[p].hanzi}</Zh></>} />
          <div className="min-w-0 flex-1">
            <RefTable head={["Palace", "Trigram", "Direction", "Element", "Home star", "Home door"]}>
              {([1, 2, 3, 4, 5, 6, 7, 8, 9] as PalaceNumber[]).map((p) => {
                const star = QIMEN_STARS.find((x) => QIMEN_STAR_INFO[x].home === p)!;
                const door = QIMEN_DOORS.find((x) => QIMEN_DOOR_INFO[x].home === p);
                return (
                  <tr key={p}>
                    <td className="tabular-nums">{p}</td>
                    <td><Zh>{PALACE_INFO[p].trigramGlyph} {PALACE_INFO[p].hanzi}</Zh> <span className="text-ink-soft">{PALACE_INFO[p].pinyin}</span></td>
                    <td>{PALACE_INFO[p].direction}</td>
                    <td><ElementTag el={PALACE_INFO[p].element}>{PALACE_INFO[p].element}</ElementTag></td>
                    <td><Zh>{QIMEN_STAR_INFO[star].hanzi}</Zh></td>
                    <td>{door ? <Zh>{QIMEN_DOOR_INFO[door].hanzi}</Zh> : "—"}</td>
                  </tr>
                );
              })}
            </RefTable>
          </div>
        </div>
        <p>The outer palaces form a ring, read clockwise: <Zh>{PALACE_RING.map((p) => PALACE_INFO[p].hanzi).join(" → ")}</Zh> ({PALACE_RING.join(" → ")}).</p>
      </LearnSection>

      <LearnSection id="dun-ju" title="Dun, Yuan and Ju" hanzi="遁 · 元 · 局" pinyin="Dùn · Yuán · Jú">
        <p>
          <strong>Dun (遁):</strong> from the Winter Solstice (冬至) to just before the Summer Solstice (夏至) the chart is <em>Yang Dun</em> (阳遁) and runs forward.
          From the Summer Solstice onward it is <em>Yin Dun</em> (阴遁) and runs backward.
        </p>
        <p>
          <strong>Yuan (元):</strong> each solar term (节气) is split into three five-day periods: upper, middle and lower (上中下元). The day that opens a period
          is a <em>Fu Tou</em> (符头), the most recent 甲 or 己 day. Its branch decides the period: 子午卯酉 upper, 寅申巳亥 middle, 辰戌丑未 lower.
        </p>
        <p>
          <strong>Ju (局):</strong> the term and the Yuan together give a number from 1 to 9. That number fixes where the earth plate (地盘)
          starts. Every term&rsquo;s three Ju numbers are listed in the <a href="../calendar/#solar-terms" className="underline">solar-term table</a>.
        </p>
        <p>
          The Yuan and the solar term don&rsquo;t change on the same day, so there is more than one way to match them. That is the next section.
        </p>
      </LearnSection>

      <LearnSection id="ju-method" title="Choosing the Ju: Zhi Run and Chai Bu" hanzi="置闰 · 拆补" pinyin="Zhìrùn · Chāibǔ">
        <p>
          Three Yuan make fifteen days, but a solar term lasts slightly longer, about 15.2 days. So the Fu Tou that opens an upper Yuan slowly
          moves ahead of the term it belongs to. The two methods deal with that gap differently, and can give different charts for the same moment.
        </p>
        <ul className="ml-5 list-disc space-y-2 max-w-prose">
          <li><strong>Intercalation, Zhi Run (置闰)</strong>, this app&rsquo;s default, keeps the fifteen days whole. Each block starts on an upper Fu Tou and
            uses one term for all three Yuan, even if that term starts a few days earlier or later. When the gap grows too large, a block is repeated to catch up.</li>
          <li><strong>Split and patch, Chai Bu (拆补)</strong>, always uses the term in force at that moment. The Ju changes as soon as the term does, so a
            term can begin partway through its Yuan and return to the missing part at the end.</li>
        </ul>
        <p>Under Zhi Run, a block can stand in three positions. In Practitioner mode, the Qimen page shows which one applies and by how many days:</p>
        <RefTable compact head={["Position", "Meaning"]}>
          <tr><td><HanziPinyin hanzi="超神" pinyin="Chāoshén" /></td><td>The block starts <strong>before</strong> its term.</td></tr>
          <tr><td><HanziPinyin hanzi="正授" pinyin="Zhèngshòu" /></td><td>The block and its term start on the <strong>same day</strong>.</td></tr>
          <tr><td><HanziPinyin hanzi="接气" pinyin="Jiēqì" /></td><td>The block starts <strong>after</strong> its term, as it does following a leap.</td></tr>
        </RefTable>
        <p>
          <strong>The leap (闰):</strong> this app counts the days from the upper Fu Tou to the solstice. If there are more than nine, it repeats the
          block before the solstice: Grain in Ear (芒种) in summer, or Major Snow (大雪) in winter. This happens roughly every 2½ to 3 years.
        </p>
        <p>The leap of December 2024 shows the change from 超神 to 接气. Each row is the first day of a Zhi Run block, at noon China time:</p>
        <RefTable head={["Date", "Actual term", "Zhi Run block", "Position", "Zhi Run Ju", "Chai Bu Ju"]}>
          {juExample().map(({ date, zhiRun, chaiBu }) => {
            const off = zhiRun.zhiRunOffsetDays!, same = zhiRun.dun === chaiBu.dun && zhiRun.ju === chaiBu.ju;
            return (
              <tr key={date}>
                <td className="whitespace-nowrap tabular-nums">{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(Date.parse(date))}</td>
                <td><Zh>{zhiRun.termName}</Zh></td>
                <td><Zh>{zhiRun.isIntercalary && "闰"}{zhiRun.labelName}</Zh></td>
                <td>{zhiRun.isIntercalary ? <><Zh>闰</Zh> leap</> : <><Zh>{off < 0 ? "超神" : off > 0 ? "接气" : "正授"}</Zh> {Math.abs(off)} days</>}</td>
                <td><Zh>{juName(zhiRun)}</Zh></td>
                <td className={same ? "text-ink-soft" : ""}><Zh>{juName(chaiBu)}</Zh>{same && " (same)"}</td>
              </tr>
            );
          })}
        </RefTable>
        <p>
          The upper Fu Tou on 11 December came ten days before the solstice on the 21st. That is over the limit, so Major Snow ran a second time and the Winter
          Solstice block waited until the 26th.
        </p>
        <Note kind="provisional">
          <p>
            Sources disagree on where to count the nine days. Some old texts count to the start of Grain in Ear or Major Snow, others to the solstice as
            this app does, and some examples leap a day or two sooner. The choice rarely matters, but it changes Zhi Run charts from 11 June to early
            December in 1996 and 2016, and from 12 December 2021 to early June 2022. This app&rsquo;s leap dates have not yet been checked against a reference almanac.
          </p>
        </Note>
        <p>
          Neither method is the agreed standard, so use the one your teacher or books use, and keep to it. You can switch in{" "}
          <Link href="/settings/" className="underline">Settings</Link>. A third method, Mao Shan (茅山), starts the upper Yuan at the exact moment the
          term begins and ignores the Fu Tou. This app doesn&rsquo;t offer it.
        </p>
      </LearnSection>

      <LearnSection id="earth-plate" title="The earth plate" hanzi="地盘" pinyin="Dìpán">
        <p>
          Nine stems are laid into the palaces in a fixed order: the six <em>Yi</em> (六仪) <Zh>戊 己 庚 辛 壬 癸</Zh>, then the three
          <em> Qi</em> or &ldquo;wonders&rdquo; (三奇) <Zh>丁 丙 乙</Zh>. 戊 goes into the palace numbered by the Ju. The rest follow in number order,
          forward in Yang Dun and backward in Yin Dun. 甲 never appears: it hides behind one of the Yi, which is where the name &ldquo;hidden
          Jia&rdquo; comes from. Here is Yang Dun Ju 1:
        </p>
        <MiniGrid label="Earth plate, Yang Dun Ju 1" cell={(p) => <Zh serif className="text-xl">{STEM_INFO[exampleEarth[p]].hanzi}</Zh>} />
      </LearnSection>

      <LearnSection id="lead" title="The lead: Zhi Fu and Zhi Shi" hanzi="值符 · 值使" pinyin="Zhífú · Zhíshǐ">
        <ol className="ml-5 list-decimal space-y-2 max-w-prose">
          <li>Find the <em>xun</em> (旬) of the hour pillar (时柱) and the Yi that its 甲 hides behind:{" "}
            <Zh>{XUN_YI.map((y, i) => `${["甲子", "甲戌", "甲申", "甲午", "甲辰", "甲寅"][i]}→${STEM_INFO[y].hanzi}`).join("  ")}</Zh>.</li>
          <li>That Yi&rsquo;s earth-plate palace is the lead palace. The star whose home is there becomes the <strong>Zhi Fu</strong> (值符, duty chief), and the door whose home is there becomes the <strong>Zhi Shi</strong> (值使, duty envoy).</li>
          <li>The Zhi Fu star moves to the palace where the hour&rsquo;s stem sits on the earth plate. The other stars keep their order around the ring, and each carries its home earth stem with it, forming the heaven plate (天盘).</li>
          <li>The Zhi Shi door moves one palace per hour elapsed in the xun, counted in number order. The other doors rotate with it.</li>
          <li>The eight deities start with 值符 on the Zhi Fu star&rsquo;s new palace and run clockwise in Yang Dun, counter-clockwise in Yin Dun: <Zh>{DEITY_ORDER.map((d) => QIMEN_DEITY_INFO[d].hanzi).join(" ")}</Zh>. In Yang Dun, 勾陈 and 朱雀 take the place of 白虎 and 玄武 by default. Schools differ on this, so you can change it in School Settings.</li>
        </ol>
        <p><a href="#example" className="underline">Build a chart step by step</a> to watch each of these happen.</p>
      </LearnSection>

      <LearnSection id="components" title="Stars, doors and deities" hanzi="星 · 门 · 神" pinyin="Xīng · Mén · Shén">
        <p>
          Roughly, the <strong>stars</strong> describe heaven&rsquo;s timing and people&rsquo;s character, the <strong>doors</strong> describe
          human affairs and what you can do, and the <strong>deities</strong> describe hidden help and hindrance. Doors usually carry the most
          weight for practical questions. The three lucky doors (三吉门) are Open (开门), Rest (休门) and Life (生门).
        </p>
        <RefTable head={["Door", "English", "Element", "Home", "Nature", "Meaning"]}>
          {QIMEN_DOORS.map((d) => {
            const i = QIMEN_DOOR_INFO[d];
            return (
              <tr key={d}>
                <td><HanziPinyin hanzi={i.hanzi} pinyin={i.pinyin} /></td><td>{i.english}</td>
                <td><ElementTag el={i.element}>{i.element}</ElementTag></td><td className="tabular-nums">{i.home}</td>
                <td><span className={`rounded-full px-2 py-0.5 text-xs ${i.class === "auspicious" ? "st-green" : i.class === "neutral" ? "st-amber" : "st-red"}`}>{i.class}</span></td>
                <td className="text-ink-soft">{i.meaning}</td>
              </tr>
            );
          })}
        </RefTable>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <RefTable compact head={["Star", "English", "Element", "Home"]}>
            {QIMEN_STARS.map((st) => (
              <tr key={st}><td><HanziPinyin hanzi={QIMEN_STAR_INFO[st].hanzi} pinyin={QIMEN_STAR_INFO[st].pinyin} /></td><td>{QIMEN_STAR_INFO[st].english}</td>
                <td><ElementTag el={QIMEN_STAR_INFO[st].element}>{QIMEN_STAR_INFO[st].element}</ElementTag></td><td className="tabular-nums">{QIMEN_STAR_INFO[st].home}</td></tr>
            ))}
          </RefTable>
          <RefTable compact head={["Deity", "English", "Meaning"]}>
            {[...DEITY_ORDER, "gou_chen_deity" as const, "zhu_que_deity" as const].map((d) => (
              <tr key={d}><td><HanziPinyin hanzi={QIMEN_DEITY_INFO[d].hanzi} pinyin={QIMEN_DEITY_INFO[d].pinyin} /></td><td>{QIMEN_DEITY_INFO[d].english}</td><td className="text-ink-soft">{QIMEN_DEITY_INFO[d].meaning}</td></tr>
            ))}
          </RefTable>
        </div>
        <Note kind="provisional">The English names of the stars are working translations and will be reviewed.</Note>
      </LearnSection>

      <LearnSection id="markers" title="Void, Travelling Horse and formations" hanzi="空亡 · 驿马 · 格局" pinyin="Kōngwáng · Yìmǎ · Géjú">
        <ul className="ml-5 list-disc space-y-2 max-w-prose">
          <li><strong>空 Void (空亡, Kong Wang):</strong> the two branches missing from the xun (旬) of the selected hour pillar (时柱) or day pillar (日柱). Their palaces are &ldquo;empty&rdquo;: what is promised there tends not to arrive, or arrives late.</li>
          <li><strong>马 Travelling Horse (驿马, Yi Ma):</strong> the travel and movement palace, from the selected hour or day branch&rsquo;s three-harmony group (三合). By default both use the day pillar on a birth chart and the hour pillar on a moment chart; you can change each in School Settings. Changing the Void basis does more than move the marker: a void matter palace is never favourable, and Void directions are never advised.</li>
        </ul>
        <RefTable head={["Formation", "English", "What it means", "How it is detected"]}>
          <tr><td><Zh>{FORMATION_LABEL.fu_yin.hanzi}</Zh></td><td>{FORMATION_LABEL.fu_yin.english}</td><td className="text-ink-soft">Everything sits at home; matters stall or repeat.</td><td className="text-ink-soft">Stars at their home palaces</td></tr>
          <tr><td><Zh>{FORMATION_LABEL.fan_yin.hanzi}</Zh></td><td>{FORMATION_LABEL.fan_yin.english}</td><td className="text-ink-soft">Everything is flipped; reversals and back-and-forth.</td><td className="text-ink-soft">Stars opposite their home palaces</td></tr>
          <tr><td><Zh>{FORMATION_LABEL.men_po.hanzi}</Zh></td><td>{FORMATION_LABEL.men_po.english}</td><td className="text-ink-soft">The door presses on its palace; even a good door underperforms.</td><td className="text-ink-soft">Door element controls palace element</td></tr>
          <tr><td><Zh>{FORMATION_LABEL.ji_xing.hanzi}</Zh></td><td>{FORMATION_LABEL.ji_xing.english}</td><td className="text-ink-soft">A Yi stem sits in the palace that punishes (刑) it; friction and injury.</td>
            <td className="text-ink-soft"><Zh>{Object.entries(JI_XING_PALACE).map(([st, p]) => `${STEM_INFO[st as keyof typeof STEM_INFO].hanzi}→${p}`).join(" ")}</Zh></td></tr>
        </RefTable>
        <p>Practitioner mode also names patterns on moment charts. These three follow the old texts but are not on the sample charts we checked:</p>
        <ul className="ml-5 list-disc space-y-2 max-w-prose">
          <li><strong><HanziPinyin hanzi="地遁" pinyin="Dì Dùn" /> Earth Escape:</strong> the Open door (开门) with 乙 over 己. A lucky pattern.</li>
          <li><strong><HanziPinyin hanzi="人遁" pinyin="Rén Dùn" /> Human Escape:</strong> the Rest door (休门) with 丁 and the deity 太阴. A lucky pattern.</li>
          <li>
            <strong><HanziPinyin hanzi="五不遇时" pinyin="Wǔ Bù Yù Shí" />:</strong> an unlucky hour whose stem controls the day stem, both Yang or both Yin. Each
            day has one, such as 庚午 on a 甲 day. It is shown beside the chart&rsquo;s formation, because it belongs to the hour and not to a palace.
          </li>
        </ul>
        <Note kind="simplified">These names are for reference. They do not change whether the app calls a chart favourable, or which direction it advises.</Note>
      </LearnSection>

      <LearnSection id="layouts" title="Rotating and flying plates" hanzi="转盘 · 飞盘" pinyin="Zhuànpán · Fēipán">
        <p>
          <strong>Rotating (转盘)</strong>, the more common school and this app&rsquo;s default, turns the eight outer palaces like a dial and
          leaves the centre empty, so the centre has to borrow an outer palace (see below).
          <strong> Flying (飞盘)</strong> moves every component through all nine palaces in number order, like the flying stars, so the centre is
          occupied. It also uses nine deities, adding 太常 and others. By default Yin Dun charts fly backward (阳顺阴逆); Settings can make both fly forward.
        </p>
        <p>
          <strong>The borrowed centre (中五寄宫):</strong> on a rotating plate, the palace the centre borrows decides three things:
        </p>
        <ul className="ml-5 list-disc space-y-2 max-w-prose">
          <li>Which star 天禽 travels with. That star&rsquo;s palace also gets a second heaven stem, the one from the centre.</li>
          <li>Which door leads when the hour&rsquo;s lead stem is in the centre, because the centre has no door of its own.</li>
          <li>Where the lead star or door goes when its count ends in the centre.</li>
        </ul>
        <RefTable head={["Setting", "Borrows", "天禽 travels with", "Lead door from the centre"]}>
          <tr><td><Zh>寄坤</Zh> Kun 2 (default)</td><td>Palace 2 all year</td><td><Zh>天芮</Zh></td><td><Zh>死门</Zh></td></tr>
          <tr><td><Zh>寄艮</Zh> Gen 8</td><td>Palace 8 all year</td><td><Zh>天任</Zh></td><td><Zh>生门</Zh></td></tr>
          <tr><td><Zh>阳寄坤 阴寄艮</Zh> By Dun</td><td>Palace 2 in Yang Dun, 8 in Yin Dun</td><td><Zh>天芮</Zh> or <Zh>天任</Zh></td><td><Zh>死门</Zh> or <Zh>生门</Zh></td></tr>
          <tr><td><Zh>阳寄艮 阴寄坤</Zh> By Dun</td><td>Palace 8 in Yang Dun, 2 in Yin Dun</td><td><Zh>天任</Zh> or <Zh>天芮</Zh></td><td><Zh>生门</Zh> or <Zh>死门</Zh></td></tr>
        </RefTable>
        <p>The last column matters most: 死门 is an unlucky door and 生门 a lucky one, so the same hour can read quite differently.</p>
        <p>
          《奇门遁甲统宗》 borrows Kun 2 all year and gives Yang 2, Yin 8 as another version; 《奇门宝鉴》 describes that version too. Yang 8, Yin 2 is
          taught today, but we have not found it in an old text.
        </p>
        <Note kind="provisional">Fei Pan, the alternative centre-borrowing rules and the versions that switch deities with the Dun are implemented as described in the spec but still await checking against reference software.</Note>
      </LearnSection>

      <LearnSection id="reading" title="Reading a chart" hanzi="取用神" pinyin="Qǔ Yòngshén">
        <p>
          Find two palaces. <strong>You</strong> are the palace holding your day stem on the heaven plate. <strong>The matter</strong> is the
          palace of the symbol that represents your question, its Yong Shen (用神). These are the symbols the app uses for each intent:
        </p>
        <RefTable head={["Intent", "Primary symbol", "Also highlighted"]}>
          {INTENTS.map((i) => (
            <tr key={i}>
              <td>{INTENT_INFO[i].label} <Zh className="text-ink-soft">{INTENT_INFO[i].hanzi}</Zh></td>
              <td><Zh>{symbolText(INTENT_INFO[i].qimenPrimary)}</Zh></td>
              <td className="text-ink-soft"><Zh>{INTENT_INFO[i].qimenSecondary.map(symbolText).join(", ") || "—"}</Zh></td>
            </tr>
          ))}
        </RefTable>
        <p>
          The matter palace reads as <strong>favourable</strong> when it holds one of the three lucky doors and is free of Void (空亡), Door Oppression (门迫) and
          Punishment Strike (击刑), and the chart as a whole is not in Stagnation (伏吟) or Reversal (反吟).
        </p>
        <p>
          <strong>Host and guest (主客):</strong> the guest is the side that moves first, and the host is the side that responds. Classical texts
          read this from the hour stem: 甲乙丙丁戊 hours (五阳时) favour the guest, and 己庚辛壬癸 hours (五阴时) favour the host.
        </p>
        <p>
          The app also compares two stems in the matter palace, with the earth-plate stem as host and the heaven-plate stem as guest: whichever
          controls the other has the advantage. The texts read so far support this only for a few named pairs, so using it for every pair is this
          app&rsquo;s own extension. The two methods can disagree.
        </p>
        <Note kind="simplified">These intent mappings and the favourable rule are this app&rsquo;s defaults and are awaiting practitioner review. Real readings weigh many more factors.</Note>
      </LearnSection>

      <LearnSection id="yearly" title="The yearly chart" hanzi="年家奇门" pinyin="Niánjiā Qímén">
        <p>
          A yearly chart is built like an hour chart, with the year pillar in place of the hour pillar. It runs from Li Chun (立春) to the next Li Chun
          and is the same for everyone.
        </p>
        <p>
          The Ju does not come from the solar term. It is always Yin Dun (阴遁) and lasts a whole sixty-year cycle: Ju 1 in the upper cycle (上元), 4 in the
          middle (中元) and 7 in the lower (下元). The years 1984 to 2043 are a lower cycle, so they all use Yin Dun Ju 7. The stars and doors still move every
          year, because the year pillar changes.
        </p>
        <p>
          Old texts use it to find which directions receive the lucky doors (开休生) and the Three Wonders (乙丙丁). It describes the background of a
          year, so it does not change the app&rsquo;s reading of any day or hour.
        </p>
        <Note kind="provisional">This follows 《奇门遁甲统宗》. The same book says Qimen is at heart a method for the hour, and keeps the yearly chart only for reference. Other schools move the doors differently.</Note>
      </LearnSection>

      <LearnSection id="example" title="Worked example: build a chart step by step" hanzi="演局" pinyin="Yǎn Jú">
        <p>
          This starts on Yang Dun Ju 1 at a 乙丑 hour, whose earth plate is shown above. Go through the six steps, then change the Ju or the hour
          to see what moves. It uses the rotating plate and this app&rsquo;s default settings.
        </p>
        <QimenSteps />
        <p className="text-sm text-ink-soft">
          To see a real moment, cast it on the <Link href="/qimen/" className="underline">Qimen page</Link>. In Practitioner mode you can select any palace to read everything in it in words.
        </p>
      </LearnSection>
    </>
  );
}
