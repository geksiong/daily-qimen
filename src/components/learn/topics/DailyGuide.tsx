import { bannerCopy } from "@/content/bannerCopy";
import { resolveBanner, type Signal } from "@/engine/conflictResolver";
import { SCORES } from "@/engine/dateFinder";
import { Seal } from "../../ui/Seal";
import { Zh } from "../../ui/Zh";
import { LearnSection, Note, RefTable } from "../primitives";

const SIGNALS: Signal[] = ["green", "red"];
const Dot = ({ s }: { s: Signal }) => <span className={`rounded-full px-2 py-0.5 text-xs ${s === "green" ? "st-green" : "st-red"}`}>{s === "green" ? "✓ green" : "✕ red"}</span>;

export function DailyGuide() {
  const rows = SIGNALS.flatMap((t) => SIGNALS.flatMap((b) => SIGNALS.map((q) => ({ t, b, q }))));
  return (
    <>
      <LearnSection id="answer" title="How today is read" hanzi="今日" pinyin="Jīnrì">
        <p>
          Both modes use the same calculations. <strong>Advisor</strong> combines them into one answer: what to do, what to avoid, and the best
          time left. The almanac (通书) and your chart decide the kind of day, so the advice does not change with every hour.
          It also names the day&rsquo;s theme for you, from the Ten God (十神) of the day stem. The theme is background and changes nothing.
          <strong> Practitioner</strong> lays out each factor beside your chart and the hour&rsquo;s plate, and says whether the app counted it.
          The app&rsquo;s own reading for the chosen hour comes last, as a second opinion, with space for yours.
        </p>
        <p>
          The <strong>best time left</strong> is the first strong (✓) window between about 7am and 9pm. If none is left, it is the first mixed (~) window with a
          favourable Qimen (奇门) signal, shown as <em>usable, not strong</em>. An early or late window is offered only
          when no good daytime is left, and is marked as such. A weak (✕) window is never offered.
        </p>
      </LearnSection>

      <LearnSection id="overview" title="Today by topic" hanzi="诸事" pinyin="Zhū shì">
        <p>
          <strong>Compare all topics today</strong> lists every topic at once. Each row shows the best time left today, the
          direction to face in it, and how all the day&rsquo;s hours score. Choose a topic to make it the focus of the page.
        </p>
        <ul className="ml-5 list-disc space-y-1 max-w-prose">
          <li>The almanac and any personal clash (日冲) apply to the whole day, so they appear once above the rows.</li>
          <li>Topics share a row when they look for the same Qimen symbol (用神), because their hours are then always the same.</li>
          <li><strong>Almanac suits this</strong> marks a topic whose favoured Day Officer (建除) makes an otherwise unfavourable day usable.</li>
          <li><strong>Good for clearing out</strong> marks medical and release topics on a Remove (除) or Destruction (破) day.</li>
        </ul>
        <p>Rows keep the same order every day. They are not ranked.</p>
      </LearnSection>

      <LearnSection id="signals" title="Three signals" hanzi="三层" pinyin="Sān céng">
        <p>The Today page asks three separate questions and gives each a green or red answer:</p>
        <RefTable head={["Layer", "Question", "Red when…"]}>
          <tr><td><Zh>通书</Zh> Almanac</td><td>Is the day itself good for this kind of task?</td><td className="text-ink-soft">The Day Officer is in the verse&rsquo;s &ldquo;avoid&rdquo; set and not favoured by your intent, or it is a Four Extinction (四绝) or Four Separation (四离) day.</td></tr>
          <tr><td><Zh>八字</Zh> Personal</td><td>Does today clash with <em>your</em> chart?</td><td className="text-ink-soft">Today&rsquo;s branch clashes (冲) your day or year branch, or punishes (刑) or harms (害) your day branch while today&rsquo;s stem is an unfavourable element.</td></tr>
          <tr><td><Zh>奇门</Zh> Tactical</td><td>Is this two-hour window open for your intent?</td><td className="text-ink-soft">The matter palace lacks a lucky door (三吉门), or has Void (空亡), Door Oppression (门迫) or Punishment Strike (击刑), or the chart is in Stagnation (伏吟) or Reversal (反吟).</td></tr>
        </RefTable>
        <p>
          Priority runs <strong>personal &gt; almanac &gt; tactical</strong>. A good almanac day cannot override a personal clash, and a good hour
          can only shelter a bad day, not redeem it.
        </p>
      </LearnSection>

      <LearnSection id="banner" title="The eight readings" hanzi="八态" pinyin="Bā tài">
        <p>For one hour, every combination of the three signals maps to one reading, each with its own four-character seal. Practitioner mode shows it as the app&rsquo;s reading, and the journal uses the same names:</p>
        <RefTable head={["Almanac", "Personal", "Qimen", "Reading", "Seal"]}>
          {rows.map(({ t, b, q }) => {
            const state = resolveBanner({ tongShu: t, bazi: b, qimen: q, intent: "general", officer: "cheng", isFixedDeadline: false }).state;
            const c = bannerCopy(state);
            return (
              <tr key={`${t}${b}${q}`}>
                <td><Dot s={t} /></td><td><Dot s={b} /></td><td><Dot s={q} /></td>
                <td>{c.label}</td>
                <td className="flex items-center gap-2"><Seal text={c.seal} label={c.sealGloss} size="sm" /><Zh>{c.seal}</Zh> <span className="text-xs text-ink-soft">{c.sealGloss}</span></td>
              </tr>
            );
          })}
        </RefTable>
        <p>
          One case sits outside the table. If your intent is about <strong>releasing or ending</strong> something (medical, declutter, terminate)
          and the officer is Remove (除) or Destruction (破), the reading becomes <em>Clearing-out day</em> (<Zh>除旧布新</Zh>).
        </p>
        <p>
          If your time is already fixed, tell Advisor and it answers for that time instead of the best one. This never changes the kind of day.
        </p>
      </LearnSection>

      <LearnSection id="backing" title="What backs the advice" hanzi="依据" pinyin="Yījù">
        <p>Not every part of the answer has the same support:</p>
        <RefTable head={["Part", "What backs it", "Status"]}>
          <tr><td>The charts: pillars, Day Officer, clashes, Qimen plate</td><td>Traditional methods, tested against reference charts</td><td className="text-ink-soft">Strongest. Some Qimen variants are provisional</td></tr>
          <tr><td>What counts as good or bad, and which symbol stands for each topic</td><td>Traditional ideas, chosen by this app</td><td className="text-ink-soft">Awaiting practitioner review</td></tr>
          <tr><td>Combining day, chart and hour; strong, mixed and weak times</td><td>This app&rsquo;s own simplification</td><td className="text-ink-soft">Awaiting practitioner review</td></tr>
          <tr><td>Moving first or responding, for a fixed time</td><td>A rule in classical Qimen texts: <Zh>甲乙丙丁戊</Zh> hours favour the guest (<Zh>客</Zh>), who moves first; <Zh>己庚辛壬癸</Zh> hours favour the host (<Zh>主</Zh>), who responds</td><td className="text-ink-soft">Sourced, but written mainly for battle. The same for everyone in that hour</td></tr>
          <tr><td>The day&rsquo;s theme</td><td>The Ten God is traditional; the wording is this app&rsquo;s own</td><td className="text-ink-soft">Awaiting practitioner review. Not counted</td></tr>
          <tr><td>Practical suggestions: Do and Avoid</td><td>Common-sense wording written for this app</td><td className="text-ink-soft">No traditional source</td></tr>
        </RefTable>
      </LearnSection>

      <LearnSection id="timeline" title="The two-hour timeline" hanzi="十二时辰" pinyin="Shí'èr Shíchen">
        <p>Each block on the Today timeline scores one point for each of these:</p>
        <ul className="ml-5 list-disc space-y-1 max-w-prose">
          <li>The hour is a Yellow Path (黄道) hour.</li>
          <li>The hour&rsquo;s branch does not clash your day branch.</li>
          <li>The Qimen signal for your intent is green.</li>
        </ul>
        <p>Three points is ✓, two is ~, and one or none is ✕. Blocks change on the odd hours by the clock. With True Solar Time (真太阳时) turned on they follow the sun instead, so they rarely fall on the hour.</p>
      </LearnSection>

      <LearnSection id="direction" title="Choosing a direction" hanzi="方位" pinyin="Fāngwèi">
        <ol className="ml-5 list-decimal space-y-1 max-w-prose">
          <li>Rule out the Three Killings (三煞) and Five Yellow (五黄) directions, and any palace in Void (空亡).</li>
          <li>If the matter palace is favourable and still allowed, face it.</li>
          <li>Otherwise face the first allowed palace holding Open (开门), then Rest (休门), then Life Door (生门), using the hour&rsquo;s Joy God (喜神) direction to break ties.</li>
          <li>&ldquo;Back to&rdquo; is simply the opposite direction. If nothing qualifies, the app says so rather than guess.</li>
        </ol>
      </LearnSection>

      <LearnSection id="date-finder" title="How dates are scored" hanzi="择日" pinyin="Zé rì">
        <p>Days that clash your chart, Destruction (破) days (unless you are releasing something), and Four Extinction (四绝) or Four Separation (四离) days are removed first. The rest are scored:</p>
        <RefTable head={["Factor", "Points"]}>
          <tr><td>Day Officer (建除) suits your intent</td><td className="tabular-nums">+{SCORES.officerMatch}</td></tr>
          <tr><td>Day carries a favourable element (喜用) or your Nobleman (贵人) branch</td><td className="tabular-nums">+{SCORES.favourableOrGuiRen}</td></tr>
          <tr><td>Yellow Path (黄道) day / Black Path (黑道) day</td><td className="tabular-nums">+{SCORES.huangDaoDay} / {SCORES.heiDaoDay}</td></tr>
          <tr><td>Year Breaker (岁破) day</td><td className="tabular-nums">{SCORES.suiPo}</td></tr>
          <tr><td>Best window: Yellow Path hour with a green Qimen signal</td><td className="tabular-nums">+{SCORES.windowHuangDaoAndQimen}</td></tr>
          <tr><td>Best window: hour branch is your Nobleman</td><td className="tabular-nums">+{SCORES.windowGuiRen}</td></tr>
        </RefTable>
      </LearnSection>

      <LearnSection id="limits" title="What is simplified" hanzi="说明" pinyin="Shuōmíng">
        <Note kind="simplified">
          <p>
            The rules on this page are explicit, so you can disagree with them. The weights, intent mappings and favourable rules are reasonable
            defaults awaiting review by experienced practitioners. Several methods (Fei Pan 飞盘, intercalation 置闰, the simplified Yong Shen 用神 methods)
            are marked provisional in Settings.
          </p>
          <p>Use the journal to record how readings turned out. Over time it will show which readings and intents have held up for you.</p>
        </Note>
      </LearnSection>
    </>
  );
}
