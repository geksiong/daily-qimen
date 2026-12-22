import {
  PALACE_INFO, PALACE_RING, QIMEN_DEITY_INFO, QIMEN_DOORS, QIMEN_DOOR_INFO, QIMEN_STARS, QIMEN_STAR_INFO, STEM_INFO,
  type PalaceNumber, type QimenDeity,
} from "@/engine/glossary";
import { INTENTS, INTENT_INFO, type QimenSymbol } from "@/engine/intents";
import { JI_XING_PALACE, XUN_YI } from "@/engine/lookupTables";
import { earthPlate } from "@/engine/qimenCommon";
import { buildPlate } from "@/engine/qimenEngine";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { FORMATION_LABEL } from "@/lib/format";
import { AdvisorQimenPlate } from "../../qimen/AdvisorQimenPlate";
import { Zh } from "../../ui/Zh";
import { ElementTag, HanziPinyin, LearnSection, Note, RefTable } from "../primitives";

const LUO_SHU: PalaceNumber[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const DEITY_ORDER: QimenDeity[] = ["zhi_fu_deity", "teng_she", "tai_yin", "liu_he", "bai_hu", "xuan_wu", "jiu_di", "jiu_tian"];

function symbolText(sym: QimenSymbol): string {
  switch (sym.kind) {
    case "door": return `${QIMEN_DOOR_INFO[sym.id].hanzi} ${QIMEN_DOOR_INFO[sym.id].english}`;
    case "deity": return `${QIMEN_DEITY_INFO[sym.id].hanzi} ${QIMEN_DEITY_INFO[sym.id].english}`;
    case "star": return `${QIMEN_STAR_INFO[sym.id].hanzi} ${QIMEN_STAR_INFO[sym.id].english}`;
    case "heaven_stem": return `${STEM_INFO[sym.id].hanzi} on the heaven plate`;
    case "yi_ma": return "马 Travelling Horse palace";
    case "zhi_shi": return "Zhi Shi door's palace";
    case "hour_stem": return "Hour stem's palace";
  }
}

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
  const example = buildPlate({ dun: "yang", ju: 1, hourIndex: 1, dayIndex: 1, config: DEFAULT_SCHOOL_CONFIG }); // 乙丑 hour and day
  const exampleEarth = earthPlate("yang", 1);

  return (
    <>
      <p className="max-w-prose text-ink-soft">
        Qimen Dunjia (奇门遁甲, &ldquo;mysterious gates, hidden Jia&rdquo;) builds a chart for a moment rather than a person. It lays the stems,
        nine stars, eight doors and eight deities across the nine palaces of the Luo Shu square, then reads the palaces that stand for you and
        for your question.
      </p>

      <LearnSection id="palaces" title="The nine palaces" hanzi="九宫" pinyin="Jiǔ Gōng">
        <p>
          The palaces follow the Luo Shu magic square, where every row, column and diagonal adds to 15. South is at the top, as on traditional
          Chinese maps. Each outer palace has a trigram, a direction, an element and a home star and door. The centre (5) has no door, and its
          star, Tian Qin, borrows a neighbouring palace.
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
          <strong>Dun:</strong> from the Winter Solstice to just before the Summer Solstice the chart is <em>Yang Dun</em> (阳遁) and runs forward.
          From the Summer Solstice onward it is <em>Yin Dun</em> (阴遁) and runs backward.
        </p>
        <p>
          <strong>Yuan:</strong> each solar term is split into three five-day periods: upper, middle and lower (上中下元). The day that opens a period
          is a <em>Fu Tou</em> (符头), the most recent 甲 or 己 day. Its branch decides the period: 子午卯酉 upper, 寅申巳亥 middle, 辰戌丑未 lower.
        </p>
        <p>
          <strong>Ju:</strong> the term and the Yuan together give a number from 1 to 9, the Ju (局). That number fixes where the earth plate
          starts. Every term&rsquo;s three Ju numbers are listed in the <a href="../calendar/#solar-terms" className="underline">solar-term table</a>.
        </p>
        <p>
          Five-day periods don&rsquo;t divide evenly into solar terms, so schools reconcile them in two ways. <strong>Split and patch (拆补)</strong>
          always uses the actual current term. <strong>Intercalation (置闰)</strong>, this app&rsquo;s default, keeps fixed fifteen-day blocks tied to the
          Fu Tou. When the blocks run more than nine days ahead of the solstice, it repeats Grain in Ear or Major Snow as a leap (闰) block to catch up.
        </p>
        <Note kind="provisional">The intercalation rule implemented here produces the classical rhythm (a leap roughly every 2½–3 years) but has not yet been checked against a reference almanac.</Note>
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
          <li>Find the hour pillar&rsquo;s <em>xun</em> and the Yi that its 甲 hides behind:{" "}
            <Zh>{XUN_YI.map((y, i) => `${["甲子", "甲戌", "甲申", "甲午", "甲辰", "甲寅"][i]}→${STEM_INFO[y].hanzi}`).join("  ")}</Zh>.</li>
          <li>That Yi&rsquo;s earth-plate palace is the lead palace. The star whose home is there becomes the <strong>Zhi Fu</strong> (值符, duty chief), and the door whose home is there becomes the <strong>Zhi Shi</strong> (值使, duty envoy).</li>
          <li>The Zhi Fu star moves to the palace where the hour&rsquo;s stem sits on the earth plate. The other stars keep their order around the ring, and each carries its home earth stem with it, forming the heaven plate.</li>
          <li>The Zhi Shi door moves one palace per hour elapsed in the xun, counted in number order. The other doors rotate with it.</li>
          <li>The eight deities start with 值符 on the Zhi Fu star&rsquo;s new palace and run clockwise in Yang Dun, counter-clockwise in Yin Dun: <Zh>{DEITY_ORDER.map((d) => QIMEN_DEITY_INFO[d].hanzi).join(" ")}</Zh>. Some schools use 勾陈 and 朱雀 in place of 白虎 and 玄武 for half the year, most often in Yang Dun. Choose the version in School Settings.</li>
        </ol>
      </LearnSection>

      <LearnSection id="components" title="Stars, doors and deities" hanzi="星 · 门 · 神" pinyin="Xīng · Mén · Shén">
        <p>
          Roughly, the <strong>stars</strong> describe heaven&rsquo;s timing and people&rsquo;s character, the <strong>doors</strong> describe
          human affairs and what you can do, and the <strong>deities</strong> describe hidden help and hindrance. Doors usually carry the most
          weight for practical questions. The three lucky doors (三吉门) are Open, Rest and Life.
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
        <div className="grid gap-4 md:grid-cols-2">
          <RefTable head={["Star", "English", "Element", "Home"]}>
            {QIMEN_STARS.map((st) => (
              <tr key={st}><td><HanziPinyin hanzi={QIMEN_STAR_INFO[st].hanzi} pinyin={QIMEN_STAR_INFO[st].pinyin} /></td><td>{QIMEN_STAR_INFO[st].english}</td>
                <td><ElementTag el={QIMEN_STAR_INFO[st].element}>{QIMEN_STAR_INFO[st].element}</ElementTag></td><td className="tabular-nums">{QIMEN_STAR_INFO[st].home}</td></tr>
            ))}
          </RefTable>
          <RefTable head={["Deity", "English", "Meaning"]}>
            {[...DEITY_ORDER, "gou_chen_deity" as const, "zhu_que_deity" as const].map((d) => (
              <tr key={d}><td><HanziPinyin hanzi={QIMEN_DEITY_INFO[d].hanzi} pinyin={QIMEN_DEITY_INFO[d].pinyin} /></td><td>{QIMEN_DEITY_INFO[d].english}</td><td className="text-ink-soft">{QIMEN_DEITY_INFO[d].meaning}</td></tr>
            ))}
          </RefTable>
        </div>
        <Note kind="provisional">The English names of the stars are working translations and will be reviewed.</Note>
      </LearnSection>

      <LearnSection id="markers" title="Void, Travelling Horse and formations" hanzi="空亡 · 驿马 · 格局" pinyin="Kōngwáng · Yìmǎ · Géjú">
        <ul className="ml-5 list-disc space-y-2 max-w-prose">
          <li><strong>空 Void (Kong Wang):</strong> the two branches missing from the selected hour or day pillar&rsquo;s xun. Their palaces are &ldquo;empty&rdquo;: what is promised there tends not to arrive, or arrives late.</li>
          <li><strong>马 Travelling Horse (Yi Ma):</strong> the travel and movement palace, from the selected hour or day branch&rsquo;s three-harmony group. Choose each basis in School Settings.</li>
        </ul>
        <RefTable head={["Formation", "English", "What it means", "How it is detected"]}>
          <tr><td><Zh>{FORMATION_LABEL.fu_yin.hanzi}</Zh></td><td>{FORMATION_LABEL.fu_yin.english}</td><td className="text-ink-soft">Everything sits at home; matters stall or repeat.</td><td className="text-ink-soft">Stars at their home palaces</td></tr>
          <tr><td><Zh>{FORMATION_LABEL.fan_yin.hanzi}</Zh></td><td>{FORMATION_LABEL.fan_yin.english}</td><td className="text-ink-soft">Everything is flipped; reversals and back-and-forth.</td><td className="text-ink-soft">Stars opposite their home palaces</td></tr>
          <tr><td><Zh>{FORMATION_LABEL.men_po.hanzi}</Zh></td><td>{FORMATION_LABEL.men_po.english}</td><td className="text-ink-soft">The door is hemmed in by its palace; even a good door underperforms.</td><td className="text-ink-soft">Door element controls palace element</td></tr>
          <tr><td><Zh>{FORMATION_LABEL.ji_xing.hanzi}</Zh></td><td>{FORMATION_LABEL.ji_xing.english}</td><td className="text-ink-soft">A Yi stem sits in the palace that punishes it; friction and injury.</td>
            <td className="text-ink-soft"><Zh>{Object.entries(JI_XING_PALACE).map(([st, p]) => `${STEM_INFO[st as keyof typeof STEM_INFO].hanzi}→${p}`).join(" ")}</Zh></td></tr>
        </RefTable>
      </LearnSection>

      <LearnSection id="layouts" title="Rotating and flying plates" hanzi="转盘 · 飞盘" pinyin="Zhuànpán · Fēipán">
        <p>
          <strong>Rotating (转盘)</strong>, the more common school and this app&rsquo;s default, turns the eight outer palaces like a dial and
          leaves the centre empty. Tian Qin travels with the star of the palace the centre borrows (Kun 2 by default).
          <strong> Flying (飞盘)</strong> moves every component through all nine palaces in number order, like the flying stars, so the centre is
          occupied. It also uses nine deities, adding 太常 and others.
        </p>
        <Note kind="provisional">Fei Pan, the alternative centre-borrowing rules and the versions that switch deities with the Dun are implemented as described in the spec but still await checking against reference software.</Note>
      </LearnSection>

      <LearnSection id="reading" title="Reading a chart" hanzi="取用神" pinyin="Qǔ Yòngshén">
        <p>
          Find two palaces. <strong>You</strong> are the palace holding your day stem on the heaven plate. <strong>The matter</strong> is the
          palace of the symbol that represents your question, its Yong Shen. These are the symbols the app uses for each intent:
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
          The matter palace reads as <strong>favourable</strong> when it holds one of the three lucky doors and is free of Void, Door Oppression and
          Punishment Strike, and the chart as a whole is not in Stagnation or Reversal.
        </p>
        <p>
          <strong>Host and guest (主客):</strong> in the matter palace, the earth-plate stem is the host (the side that waits) and the heaven-plate
          stem is the guest (the side that acts). Whichever controls the other has the advantage. If the guest controls the host, take the
          initiative; if the host controls the guest, let the other side move first.
        </p>
        <Note kind="simplified">These intent mappings and the favourable rule are this app&rsquo;s defaults and are awaiting practitioner review. Real readings weigh many more factors.</Note>
      </LearnSection>

      <LearnSection id="example" title="Worked example: Yang Dun Ju 1, 乙丑 hour" hanzi="例" pinyin="Lì">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <AdvisorQimenPlate plate={example} />
          <ol className="ml-5 list-decimal space-y-2 text-sm">
            <li>Earth plate for Yang Ju 1: 戊 in 1, then 己 2, 庚 3 … 乙 9 (shown above).</li>
            <li>The 乙丑 hour belongs to the 甲子 xun, which hides behind 戊. 戊 sits in palace 1, so the lead palace is 1: Zhi Fu is <Zh>天蓬</Zh> and Zhi Shi is <Zh>休门</Zh>.</li>
            <li>The hour stem 乙 sits in palace 9 on the earth plate, so 天蓬 moves from 1 to 9. That is four steps round the ring, so every star lands opposite home: <strong>Reversal (反吟)</strong>.</li>
            <li>One hour has passed in the xun, so 休门 moves one palace from 1 to 2. The other doors rotate with it, putting 生门 in 7.</li>
            <li>Deities start with 值符 in palace 9 and run clockwise: 腾蛇 2, 太阴 7, 六合 6, 白虎 1, 玄武 8, 九地 3, 九天 4.</li>
            <li>Void for the 甲子 xun is 戌亥, palace 6 (marked 空). The Travelling Horse for 丑 is 亥, also palace 6 (马).</li>
          </ol>
        </div>
        <p className="text-sm text-ink-soft">
          You can cast this exact chart in the app: Yang Dun Ju 1 falls, for example, in the upper Yuan of the Winter Solstice. Use the Qimen page
          to see the same nine-palace layout. Switch to Practitioner mode for detailed chart annotations.
        </p>
      </LearnSection>
    </>
  );
}
