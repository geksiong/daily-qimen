# UI/UX, Design Tokens & Copy Specification

## 0. Design Direction: Modern Minimalist Chinese (新中式极简)
The look should come from paper, ink and seal, set with a modern grid and a lot of whitespace. It should read as calm, precise and scholarly.

### 0.1 Principles
- **留白 (leave space empty):** whitespace is the main design material. Use one main idea per card and generous padding (24px or more on cards, 48px or more between Today tiers on desktop).
- **Ink on paper:** warm off-white paper, near-black ink, hairline (1px) rules. Separate with borders and tone, not shadows or gradients.
- **One seal of colour:** cinnabar (朱砂) is the only brand accent, used sparingly for seals, the logo and the active nav item. Five-Element colours carry meaning; cinnabar never does.
- **Grid from the Luo Shu:** the 3×3 Qimen plate, the compass and the pillar cards share a square module. The Qimen grid is drawn like a 九宫格 calligraphy practice sheet (hairline cells, optional faint 米字 guide lines).
- **Typography leads:** large serif hanzi for key terms (officer, door, pillars), set against restrained sans-serif English.

### 0.2 Avoid
Red-and-gold maximalism, dragons, lanterns, clouds, clip-art chinoiserie patterns, faux-brush fonts for UI text, drop shadows, glossy gradients, and decorative hanzi a fluent reader would find meaningless or wrong.

### 0.3 Base tokens (CSS variables on `:root`, dark mode under `.dark`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` (宣纸) | `#F7F5F0` | `#141311` | Page background |
| `--paper-raised` | `#FFFFFF` | `#1C1B18` | Cards |
| `--ink` (墨) | `#1C1B19` | `#ECE8DF` | Primary text |
| `--ink-soft` | `#5E5A53` | `#A8A398` | Secondary text, pinyin |
| `--ink-faint` | `#9A958B` | `#6B675F` | Captions, guide lines |
| `--hairline` | `#E4E0D7` | `#2C2A26` | Borders, grid lines |
| `--cinnabar` (朱砂) | `#B23A2E` | `#E0705F` | Seal, logo, active nav; **never status** |
| `--focus` | `#1D4ED8` | `#60A5FA` | Focus rings |

Radius: 4px on cards and 2px on seals; no pill shapes except status chips. Shadows: none. Elevation is shown with `--paper-raised` and a hairline.

> **Red has two meanings.** In Chinese culture red is auspicious; in UI it means stop. Status colours (banner, scrubber) follow UI convention, and their meaning always comes with an icon and text (§2). Cinnabar is kept for brand and seals only, so it is never read as a warning.

### 0.4 Typography
| Role | Font | Notes |
|---|---|---|
| Display hanzi (pillars, officer, door, seal text) | **Noto Serif SC** 600 | Large sizes, 32–64px |
| CJK body / inline terms | **Noto Sans SC** 400 / 500 | Matched to the Latin x-height (≈ 1.05em) |
| Latin UI text | **Inter** 400 / 500 / 600 | |
| Numerals in grids and times | Inter with `font-variant-numeric: tabular-nums` | |

- Line-height: 1.5 for Latin, **1.7** for blocks containing CJK.
- **Never italicise or faux-bold hanzi.** Pinyin may be italic; hanzi stays upright.
- Letter-spacing: 0 for CJK body. Display hanzi of 2–4 characters may use `0.12em`.
- Wrap every Chinese run in `<span lang="zh-Hans">` (helper component `<Zh>`), so fonts, line-breaking and screen readers behave correctly.
- Optional decoration: on screens ≥1024px, section headers can carry a vertical hanzi label in the left margin (`writing-mode: vertical-rl`, `--ink-faint`, `aria-hidden`).

### 0.5 Signature components
- **`<Seal>` (印章):** a square cinnabar block with 1–4 white hanzi in Noto Serif SC, slightly inset. Used for the logo, banner state titles (§2.1) and journal outcomes (准 accurate · 半 partial · 误 inaccurate). Also available as an outline variant.
- **`<ZodiacSeal>` (生肖印):** the twelve animals as pictorial cinnabar seals (`public/zodiac-seals.svg`). Used where the animal is the subject: the Zodiac page, under each topic heading of the annual forecast, and the branch table in Learn. Not used on pillars, where Five-Element colour carries the meaning. Decorative (`aria-hidden`), so the animal's name always sits beside it.
- **`<Term>`:** a bilingual term (§0.6) with a tooltip giving hanzi, pinyin, English and a one-line meaning from `glossary.ts`.
- **Compass ring (罗盘):** concentric hairline rings; trigram glyphs (☵ ☶ ☳ ☴ ☲ ☷ ☱ ☰) on the inner ring and directions in English plus hanzi (北 东北 东 东南 南 西南 西 西北) on the outer ring.
- **Pillar cards:** a vertical stack of stem over branch in large serif hanzi with Five-Element tint; the Ten God sits above in small text and hidden stems below.
- Lucide icons at `stroke-width: 1.5`, to match the hairlines.
- **Motion:** an "ink settle" transition (opacity 0→1 plus blur 2px→0, 200ms ease-out). None when `prefers-reduced-motion` is set.

### 0.6 Bilingual content rules
The app is English-first, but Chinese terms appear wherever a fluent user would expect them. Wording must be natural Mandarin, not machine translation (see VERIFICATION V5).

**Term display by mode** (rendered by `<Term id="kai">`):
| Mode | Pattern | Example |
|---|---|---|
| Advisor | English first, hanzi as a quiet suffix | Open Door <small>开门</small> |
| Practitioner | Hanzi first, pinyin/English as a quiet suffix | **开门** <small>Kāi · Open</small> |

Labels outside the glossary (interactions, outlooks, year stars, elements) follow the same order through `<Bilingual>`. Page and section headings, pillars and hour names keep hanzi first in both modes.

App setting `chinese_labels`: `with_pinyin` (default) or `hanzi_only`, which drops pinyin in Practitioner mode for fluent readers. Pinyin uses tone marks (Kāi Mén), not numbers.

**Where Chinese always appears (both modes):**
- Navigation and page titles, bilingual (GLOSSARY §15): 今日 Today · 八字 BaZi · 奇门 Qimen · 择日 Dates · 日志 Journal · 设置 Settings.
- The four pillars and the Day Master, as hanzi stem and branch with the English element and animal beneath.
- The lunar date in the header, formatted `{Gregorian} · {干支}年 {lunar month}{lunar day}`, e.g. `丙午年 十月初九` (tyme4ts lunar strings, not hand-built).
- The Day Officer, Twelve God, Qimen door, star and deity names, the solar term (e.g. 小雪 Minor Snow) and the active Shi Chen (午时 11:14–13:13).
- Banner seals (§2.1) and journal outcome seals.

**Advisor answers** keep their sentences in plain English and put the original terms after the line as a quiet suffix (`<ZhTerms>`, from the `zh` field each reason carries): "There is friction around your topic. <small>击刑</small>". Plain wordings of different influences can read alike, and the Chinese tells them apart. Practical suggestions, which are this app's own words, carry none, except the star behind the advice on each animal card.

**Where Chinese stays out:** buttons that are not time or period pickers, form labels, errors, settings explanations and the sentences themselves stay in English, so a non-reader is never blocked. Chinese is additive, never the only label.

**Accessibility:** a `<Term>` gets `aria-label` in English with the pinyin, e.g. "Open Door, Kāi Mén". Seals get `role="img"` and an English `aria-label`; zodiac seals are `aria-hidden` because the name is next to them.

### 0.7 What each mode shows
Advisor answers "what should I do, when, and why?": one combined answer, organised by decision. Practitioner answers "what is the evidence?": every factor in the order it is weighed, with the app's verdict last. They are different layouts over the same calculations, not one page with more or less detail. Advisor can always open the basis. Today (§3.1, §3.2), the annual forecast (§3.3, §3.4), Qimen (§3.5, §3.6), the BaZi chart (§3.7, §3.8) and Date Finder (§3.9, §3.10) all follow this.

| Screen | Advisor | Practitioner |
|---|---|---|
| BaZi chart | What helps, the four parts of the chart and the ten-year periods in plain words, then the basis on request (§3.7). | Pillars and weights beside the evidence, the decades compared, then the app's reading and the practitioner's own (§3.8). |
| Annual forecast | The four pillars, the general outlook with its stars, a topic per pillar, months, what else is worth knowing, then the basis on request (§3.3). | Pillars beside an evidence table, the months compared, then the app's reading and the practitioner's own (§3.4). |
| Zodiac | Stars with meaning and suggestion. | Adds the placement rule of each star. |
| Qimen (moment chart) | One answer for the moment and a direction; the plate and casting detail open on request (§3.5). | Full plate with 用神 and 日干 marked, beside the chosen palace in words and the evidence, then the app's reading and the practitioner's own (§3.6). |
| Today | One answer card, the hours, then the basis on request (§3.1). | Charts beside an evidence table, then the app's reading and the practitioner's own (§3.2). |
| Date Finder | One best date with a time and how to use it, a few alternatives, then the rest on request (§3.9). | Every candidate compared by factor, the chosen day in full, the practitioner's own reading, and the days ruled out (§3.10). |

### 0.8 Practitioner on stacked layouts
Where a page puts its chart and evidence side by side, the two react to each other. Below that width they are stacked, and a tap could change something off screen. So when stacked, the response appears where the tap was:
1. **Inspecting** (a palace, pillar or date): `BottomSheet`, at most 45% of the height and not modal, with previous, next and close. The page above stays usable, and `keepInView` scrolls just enough to keep the tapped item visible. Tapping it again or pressing Escape closes the sheet.
2. **Checking evidence:** the row expands in place (`EvidenceTable` `renderDetail`) with a small copy of the chart that marks what it refers to. Opening an item from there does not scroll the page.
3. **Changing what is read** (hour, decade, month): `ContextBar` stays under the header, names what is being read, steps back and forward, and has one action to return (Now, Year, or Change for the form). An open sheet stays open, so two moments can be compared.

| Page | Stacked below | Sheet | Bar |
|---|---|---|---|
| Today | 1280px | pillar, palace | hour |
| Qimen | 1400px | palace | double hour, **at every width** (moment charts) |
| BaZi chart | 1280px | pillar; a decade in the table opens its luck pillar | decade |
| Annual forecast | 1280px | pillar; a month in the table opens its month pillar | month, or the year |
| Date Finder | 1400px | date, with a link to the reading and Save below | none |

Tap targets in these parts are at least 44px. The bars sit on `--header-h` and `--tabbar-h`, measured in `AppShell`.

## 1. Semantic Five-Element Palette
Apply consistently across BaZi pillars, Tong Shu badges, and Qimen palaces:
- **Wood:** Text `#4D7C0F` / BG `#ECFCCB` (Dark: `#A3E635` / `#1A2E05`)
- **Fire:** Text `#C2410C` / BG `#FFEDD5` (Dark: `#FB923C` / `#431407`)
- **Earth:** Text `#A16207` / BG `#FEF3C7` (Dark: `#FACC15` / `#422006`)
- **Metal:** Text `#475569` / BG `#F1F5F9` (Dark: `#CBD5E1` / `#1E293B`)
- **Water:** Text `#1D4ED8` / BG `#DBEAFE` (Dark: `#60A5FA` / `#172554`)

## 2. The App's Reading: Tokens & Copy (`TodayBanner.tsx`)

Shown in Practitioner mode for the selected hour. Advisor words its own answer (§3.1) and never shows this copy.

| State ID | Color Token (Light / Dark) | Plain label (journal, Learn) | Title & Classical Directive |
| :--- | :--- | :--- | :--- |
| `peak_alignment` | `#0F766E` / `#F0FDFA` (`#2DD4BF` / `#134E4A`) | Good day, good hour | **Triple Support · Almanac, Chart and San Ji Men** — Almanac: {almanac}. Chart: {natal}. Hour: {hour}. All three signals are favourable, so carry out primary initiatives within {shiChen}. |
| `await_window` | `#0369A1` / `#F0F9FF` (`#38BDF8` / `#082F49`) | Good day, weak hour | **Day Supported · Hour Unfavourable** — Almanac: {almanac}. Chart: {natal}. The day is supported, but {shiChen} is not ({hour}). Best window left today: {bestWindow}. |
| `tactical_window_only` | `#B45309` / `#FFFBEB` (`#FBBF24` / `#451A03`) | Personal clash, good hour | **Natal Affliction · External Support, Internal Friction** — The almanac is favourable ({almanac}) and the hour is open ({hour}), but your chart is afflicted: {natal}. Limit engagement to external transactions within {shiChen}, and avoid binding personal contracts. |
| `personal_veto` | `#C2410C` / `#FFF7ED` (`#FB923C` / `#431407`) | Personal clash, weak hour | **Personal Veto · Natal Affliction, Closed Hour** — The almanac is favourable ({almanac}), but your chart is afflicted: {natal}. The hour gives no help ({hour}). Defer irreversible commitments; if a deadline is fixed, adopt a passive Host (主 Zhǔ) posture. |
| `stealth_progress` | `#4338CA` / `#EEF2FF` (`#818CF8` / `#1E1B4B`) | Quiet day, good hour | **Yin Consolidation · Rough Almanac, Clear Chart** — The almanac is unfavourable for public launches ({almanac}). Chart: {natal}. Hour: {hour}. Put the open hour into private strategy, internal restructuring and 1-on-1 alignment. |
| `quiet_personal` | `#6D28D9` / `#F5F3FF` (`#A78BFA` / `#2E1065`) | Quiet day, weak hour | **Personal Stability · Rough Almanac, Closed Hour** — The almanac is unfavourable ({almanac}) and so is {shiChen} ({hour}). Your chart is not afflicted: {natal}. Consolidate privately and wait for a better day. |
| `damage_control` | `#A16207` / `#FEFCE8` (`#FACC15` / `#422006`) | Difficult day, good hour | **Tactical Lifeboat · Two Afflictions, One Open Hour** — The almanac is unfavourable ({almanac}) and your chart is afflicted: {natal}. Only the hour is open ({hour}). Use {shiChen} for mandatory deadlines alone, hold a defensive Host (主 Zhǔ) stance and keep stakes minimal. |
| `hard_stop` | `#B91C1C` / `#FEF2F2` (`#F87171` / `#450A0A`) | Difficult day, weak hour | **Triple Affliction · Full Structural Resistance** — Almanac: {almanac}. Chart: {natal}. Hour: {hour}. All three signals are unfavourable. Halt external expansion and capital deployment; use the day for auditing and internal consolidation. |
| `constructive_release` | `#0F766E` / `#F0FDFA` (`#2DD4BF` / `#134E4A`) | Clearing-out day | **Constructive Chu/Po Alignment · Release Execution** — The {officer} officer clears stagnant Qi, which suits ending, removing or decluttering. Chart: {natal}. Hour: {hour}. Choose an hour that does not clash with your day branch, and avoid the San Sha and Five Yellow sectors. |

*(The `personal_veto_fixed` / `hard_stop_fixed` variants use the same title and colour. The fixed-deadline question is about the person's circumstances, not the chart, so only Advisor asks it (§3.1); it never affects this reading.)*

### 2.1 Banner seals (四字印)
Each state carries a four-character phrase on a `<Seal>` next to the title, with its English gloss on hover.

| State | Seal | Gloss |
|---|---|---|
| `peak_alignment` | 天时地利 | Right time, right ground |
| `await_window` | 待时而动 | Wait for the moment, then move |
| `tactical_window_only` | 公事公办 | Keep it to business |
| `personal_veto` / `_fixed` | 按兵不动 | Hold your forces still |
| `stealth_progress` | 韬光养晦 | Work out of sight |
| `quiet_personal` | 修身养性 | Tend to yourself |
| `damage_control` | 以守为攻 | Defend to advance |
| `hard_stop` / `_fixed` | 休养生息 | Rest and recover |
| `constructive_release` | 除旧布新 | Clear the old, make way for the new |

**Token rules** (`src/lib/bannerTokens.ts`): `{almanac}`, `{natal}` and `{hour}` state the reasons the engine actually found for each signal, so the copy never names a clash or officer that did not decide it. `{almanac}` follows the `tong_shu_day_signal` setting. `{officer}` and `{shiChen}` name the day officer and the selected hour. Chinese terms are hanzi + pinyin. `{bestWindow}` = "午时 11:14–13:13", with "(usable, not strong)" when it is, or "none".

**Accessibility:** colour is never the only signal. Every banner shows an icon (Lucide: `sparkles` peak, `clock` await, `briefcase` tactical, `shield-alert` veto, `eye-off` stealth, `home` quiet, `life-buoy` damage, `octagon` hard stop, `scissors` release) and its title text. Scrubber blocks show a ✓ / ~ / ✕ glyph along with their colour. Text/background pairs must meet WCAG AA contrast.

## 3. "Today" Screen
Both modes start with the header and a topic picker (`TopicSelect.tsx`; default `general`, remembered per profile), because every result depends on the topic. Both name the same best window (DOMAIN §8). `TopicOverview.tsx` (every intent at a glance; fixed row order, no score) opens on request at the end.

### 3.1 Advisor
1. **Answer card** (`AnswerCard.tsx`, text from `dayAnswer.ts` and `dayAnswerCopy.ts`): headline; best time left with direction; **What the charts say**, three reasons in the order the day, you, the time, then the day's theme; then **Practical suggestions** (Do, Avoid), labelled as the app's own words. No technical terms in the sentences; the Chinese terms follow each reason (§0.6).
   - The almanac and BaZi signals decide the kind of day (good, gentle, quiet, rest, or clearing out), so it never changes with the hour. Only the time and the wording around it do.
   - The time reason says why: the lucky door on the topic in plain words (`DOOR_SIGN`), and what counts against the hour. When no time is left, it says what is missing.
   - The theme comes from the Ten God of the day stem (`TEN_GOD_THEME`). It is background only, carries no mark, and never changes the answer.
   - On a day that is not good, the time is offered as "If it cannot wait".
   - **Is your time already fixed?** lists today's windows that have not ended. Choosing one makes the card answer for that time: strong, usable, mixed (amber without favourable Qimen) or weak, and whether it favours moving first or responding (DOMAIN §4.8). The kind of day does not change. It is kept in `localStorage` per profile, lapses when the window ends, and is not asked for medical.
   - Medical never advises waiting for care.
2. **Today's hours** (`Scrubber` with `plain`): clock times, ✓ ~ ✕, and "Best" on the best window. Choosing an hour describes it below, and in the basis. It does not change the answer.
3. **Save and Copy-for-AI.** The journal stores the hour the answer is about (the fixed time, if set) and the headline as shown, which titles the entry. The 8-state category sits below it and groups the accuracy list. Practitioner and older entries show the category alone.
4. **See the full basis** (`DayBasis.tsx`, collapsed): the day (officer, Twelve God), you (transit), the time (door, Yellow Path, compass, plate).

### 3.2 Practitioner
Two columns from 1280px, one below that.
1. **Hours** (`Scrubber`): sets the hour for everything below, including the app's reading.
2. **Pillars** (`PillarMatrix.tsx`): natal 时日月年 beside 大运 流年 流月 流日 流时, with Ten Gods and hidden stems.
3. **Plate** (`AdvisorQimenPlate`): marks 用神, 次用神 and 日干. Direction and afflicted sectors sit below it.
4. **Evidence** (`EvidenceTable.tsx`, rows from `todayEvidence.ts`): almanac, the day against the chart, the hour, Qimen. Each row has a finding, an effect (+ − ·) and a weight: **Counted** (decides the app's reading), **Hour mark only**, **Reference**, or **Schools differ**. The counted rows reproduce every signal exactly (tested).
   - Selecting a row outlines its pillars and palaces. Selecting a pillar or palace filters the rows.
5. **The app's reading** (`TodayBanner.tsx`, §2), after the evidence so that it does not anchor the reader.
6. **Own reading** 自断: a text field saved as the journal entry's notes.

### 3.3 Annual forecast, Advisor
`AdvisorForecast.tsx`, text from `yearAnswer.ts`. No technical terms in the sentences until the basis or a "Why?" is opened; the Chinese terms follow each line (§0.6).
1. **Your four pillars:** the birth chart, year to hour. Each pillar names its topic and links to it.
2. **General outlook:** headline; calendar months for bigger steps and for pacing (only those not over); **What the charts say** (the year, you, the decade); the year's **auspicious and challenging stars** (吉星, 凶星) by topic, names only; **Practical suggestions**, labelled as the app's own words.
3. **Your ten-year period** (`LuckPeriod.tsx`, `luckAnswer.ts`): the 大运 in effect for most of the year, with its years, ages and the forecast's own easier / even / slower label; its two themes; how this year meets it; the chart's own stars on it; and a change of period within the year, with its date. It judges nothing new.
4. **Your year by topic** (`PillarTopics.tsx`, `animalReadings.ts`): one card per natal pillar: social circle (year), career (month), self and spouse (day), children, assets and wealth (hour). The heading comes first, with the animal's seal on the line below it, never beside it. A label appears only when an effect counted in the outlook falls on that animal (§3.8 of DOMAIN). Then how the year meets the animal, what to do (from the main star), and every star on it with its core meaning and how to activate or handle it (`starStrategyCopy.ts`; a star without an entry shows its `STAR_COPY` meaning, and area advice comes from `starAreaCopy.ts` where the strategy has none). The pillar's contacts and the traditional star meanings are on request.
5. **Month by month:** easier, even or slower. Choosing a month describes it.
6. **Worth knowing:** personal stars on the year, parts of the home not to dig up. None changes the answer.
7. **See the full basis:** money, work, relationships and support with their reasons (`LifeAreas.tsx`), then `ForecastBasis.tsx`: outlook reasons, decade, sectors, personal stars, combinations and clashes.

### 3.4 Annual forecast, Practitioner
`PractitionerForecast.tsx`, rows from `forecastEvidence.ts`.
1. **Pillars** beside 大运 流年 (and 流月 when a month is chosen), with favourable and unfavourable elements.
2. **Evidence:** what decides the outlook, other contacts, stars on all four animals with their placement rule, and the chart's own stars on the year, month and luck pillar. Selecting 大运 says that the year's own stars are not read there. The **Counted** rows are exactly the outlook's own reasons (tested). It filters by pillar, or by area of life for the year.
3. **Months compared:** one row per month by factor. Choosing one switches the pillars and evidence to it.
4. **The app's reading,** then **own reading** 自断, saved per profile and year.

### 3.5 Qimen, Advisor
1. **Answer card** (`QimenAnswerCard.tsx`, `qimenAnswer.ts`): the user's question, whether this is a good moment for the topic, which way to face, what the chart says, then practical suggestions labelled as this app's own words. It restates the Qimen signal and judges nothing new.
2. Moving first or responding follows the hour-stem rule only (V2.16). The palace-stem 主客 is this app's extension and appears only as a reference row for practitioners.
3. The card says that it reads the moment alone, because Today also weighs the day and the birth chart and can differ.
4. Medical: no move-first advice. Care is never something to put off, and `QIMEN_MEDICAL_NOTE` is always shown.
5. Save, review date and Copy for AI, then "See the plate and how it was read". The saved entry keeps the headline.
6. The birth chart keeps the simple plate, the life topics and the birth positions. It gives no verdict.

### 3.6 Qimen, Practitioner
1. **Plate** (`QimenMingPan.tsx`): 用神, 次用神 and 日干 are labelled on the palaces. The matter palace has a neutral tint, because colour would read as good or bad. The plate has no hover text.
2. **Palace panel** (`PalacePanel.tsx`, `palaceDetail.ts`): selecting a palace shows its symbols, the conditions on it and the smaller annotations in words. It opens on 用神, or on 命宫 for a birth chart. Any mark added to the plate must be added here too.
3. **Evidence** (参断): the same Qimen rows as Today (`qimenEvidence`). Selecting a row marks its palaces.
4. **The app's reading** (参考断语), then **own reading** (自断), saved as the journal entry's notes. A saved entry can be updated until the chart changes.
5. The panel sits beside the plate from 1400px. On narrower screens it opens as a sheet (§0.8). Below 768px the plate shows the main symbols first, because the full plate shrinks to about a third; "Full plate" is one tap away.
6. **Hour search** (择时, `HourSearch.tsx`, `DOMAIN_ENGINE_SPEC.md` §9a): closed by default, above the plate, for moment charts only. It lists hours when one palace meets every chosen condition, grouped by day, 20 at a time. Selecting a palace loads that hour with the palace open. Changing a condition clears the results. It says that a match is a starting point, not a verdict.

### 3.6a Qimen, yearly chart (both modes)
`QimenYearView.tsx`, the third chart source (年盘). Year picker (1924–2103, opening on the current Li Chun year), then the reading, Copy for AI and how it was cast. It gives no verdict and is not saved to the journal. Advisor gets plain sentences with no terms (`qimenYearAnswer.ts`): the year for the reader, from the birth day stem's palace only, and the helpful directions. The simple plate and the technical version open on request. Practitioner gets directions with a lucky door, where the person falls, and the same full plate as the birth and moment charts (`QimenMingPan`, `source="year"`) without the extra marks: no stem-pair circles, strength dots, battle titles, pattern names, hexagrams, flying stars or grey corners. 空 马 刑 迫 遁 and the lodging star stay, with 日干 and 年命 labelled and the year's start and end times in the header. Selecting a palace opens its details (panel from 1400px, sheet below), also without the extra marks. Below 768px the main symbols come first, as in §3.6.

### 3.7 BaZi chart, Advisor
`AdvisorChart.tsx`, text from `natalAnswer.ts` and `natalAnswerCopy.ts`.
1. **Answer card:** what the chart does best with (its first two favourable elements, as everyday needs), what the chart says, then practical suggestions labelled as the app's own words. "Go easier on" is the unfavourable element the chart has most of. The card has no good or bad colour, because it describes a person's chart.
2. **The four parts:** each pillar with the area of life it stands for, then which areas support each other or pull apart.
3. **Family in your chart** (六亲): where each relative shows, and whether that side of life tends to help (`familyAnswer`). It says that it is not a prediction about them.
4. **Ten-year periods:** easier, even or slower, by the forecast's own decade rule (`luckEffect`), with a link to this year's forecast.
5. **See the full basis:** the pillars with Ten Gods, hidden stems, life stages and relationships, the weights and method, and the years of the chosen decade.

### 3.8 BaZi chart, Practitioner
`PractitionerChart.tsx`, rows from `natalEvidence.ts`.
1. **Pillars** beside 大运 (and 流年 in the current decade) and the element weights. They stay in view on wide screens.
2. **Evidence:** 旺衰, one row per branch plus the stems, which add up to the support ratio (tested); 取用, the three methods side by side with the one in settings marked Counted; contacts; the decade and year; 六亲; Nobleman. 十二长生 is a reference row under 旺衰, and the last line of every pillar. It filters by pillar.
3. **Decades compared:** one row each. Choosing one shows it beside the chart, with its years below.
4. **The app's reading,** including the elements all three methods favour, then **own reading** 自断, saved per profile.

### 3.9 Date Finder, Advisor
`AdvisorDates.tsx`, text from `dateAnswer.ts` and `dateAnswerCopy.ts`. The search form is shared by both modes and starts on General and **Daytime, 7am–9pm**, because a best time at 3am is no use for most plans. "Any hour" lifts the limit. Both settings rank the days the same way in both modes.
1. **Best date:** date, time and direction, why, then what to do before and on the day, labelled as the app's own words. The day and its time are rated separately, since the best day may have only a fair time. A strong time has both a Yellow Path hour and favourable Qimen. If the best day does not score above zero, the card says that no date stands out.
2. **If that does not suit:** three more, then the rest on request. Each opens its reasons, other times and score.
3. **Days left out, and why,** in plain words.
4. Medical always shows `MEDICAL_NOTE`.

### 3.10 Date Finder, Practitioner
`PractitionerDates.tsx`.
1. **Candidates compared** (候选): one row per day with the points from each rule, by score or by date. It shows the top 10, or every day that qualified.
2. **Chosen day:** points, each hour's Qimen reading and direction, then **own reading** 自断, saved as the journal entry's notes.
3. **Ruled out** (不取): each excluded day with its pillar and rule.

## 3a. Navigation, Onboarding & Empty States
- **Mobile-first.** Below 1024px: bottom tab bar with four primary destinations (`今日 Today · 八字 BaZi · 奇门 Qimen · 择日 Dates`) and `更多 More`. More opens a menu for Journal, Bone Weight, Learn, Settings and future secondary destinations. At 1024px and above: left sidebar. Profile switcher and mode toggle sit in the top bar.
- **Onboarding (first run):** (1) disclaimer → (2) create profile: name, birth date, time or "I don't know", city search or manual coordinates, luck-direction basis → (3) set current location (city or "use my location") → (4) choose Advisor or Practitioner → Today.
- **Empty states:** no profile → onboarding; no journal entries → "Cast a chart and tap Save"; date finder with no results → "No qualifying dates. Try 90 days or another intent."
- **Unknown birth time:** BaZi shows a dashed, empty hour pillar with "Add birth time" and an "approximate" badge on Da Yun.

- **BaZi tabs:** `命盘 Chart` (`/bazi/`) `流年 Annual forecast` (`/bazi/forecast/`) and `生肖 Zodiac` (`/bazi/zodiac/`) sit above the page title on all three pages. Zodiac is the general reading by birth year, for anyone, and needs no profile. It shows one animal at a time, chosen from the grid or by typing a birth year, with an overall label and the star counts behind it, the year in a sentence, one thing to do, and four topics (财运 健康 事业 感情) that name their stars (DOMAIN §3.12); a topic without a star says so. The star cards are folded in Advisor and open in Practitioner. The grid marks every animal that meets Tai Sui. It marks only the profile's birth-year animal ("You"), because its text is written for that; the other three animals are read in the annual forecast, which it links to. Do not add pillar markers here. The year strip under the luck pillars marks each year 顺 / 平 / 慎 (with ↑ or ↓ when a mixed year leans) and links to its forecast.

## 3b. School Settings (`/settings`, per profile)
- Practitioner mode shows the full form. Advisor mode shows "Using standard settings" (or custom) first, and "Change school settings" opens the same form.
- Grouped as **BaZi** (Zi hour, Yong Shen method, manual favourable elements, transformations), **Qimen** (layout, Ju method, center borrowing, fifth and sixth deities (Zhuan Pan only), Fei Pan direction (Fei Pan only)) and **Almanac** (Tong Shu signal, Five Yellow, San Sha). The app-level scrubber day boundary sits under **Display**.
- Each option has a one-line explanation and the hanzi term. Options marked simplified or provisional in `VERIFICATION.md` carry a small "simplified" or "provisional" tag.
- The default option of each setting is marked "default", and a line lists which settings differ from it.
- "Reset to defaults" (also in the BaZi and Qimen chart settings, where it covers only the settings shown) and "Copy settings to all profiles" buttons. New profiles start from `settings.default_school_config`.
- Every chart header shows a compact config chip (e.g. `转盘 · 拆补 · 寄坤`). Tapping it opens this panel.

## 3c. Learn (`/learn/`, `/learn/<topic>/`)
- Index of topic cards in reading order (`src/content/learn/topics.ts`). Topic pages are statically generated (`generateStaticParams`, `dynamicParams = false`).
- Each topic page has a breadcrumb, title in hanzi + pinyin + English, an "On this page" list (sticky on wide screens), anchored sections, and previous/next links.
- Each page gives the Chinese beside a term the first time its text uses it, including the summary at the top; later mentions may be English only.
- Terms in tables use ruby pinyin above the hanzi, whatever the display mode, because learners need it.
- Notes are typed `note`, `simplified` or `provisional`. The last two use the amber status colour and point to items in VERIFICATION.md.
- Tables have a 34rem minimum width: on desktop they wrap, and on phones they scroll sideways inside their own frame.
- The Qimen worked example (`QimenSteps.tsx`, `src/lib/qimenSteps.ts`) builds a chart in six steps: earth plate, lead, stars, doors, deities, then Void and Horse. The learner chooses the Dun, Ju and hour pillar. Every fact in the text comes from the engine, on the default settings.
- "Zhi Run and Chai Bu" (`#ju-method`) explains the default Ju method, 超神 / 接气 / 正授 and the leap, with a table from the engine (`src/lib/juExample.ts`). It says where sources disagree (V3.2). Update its dates if the leap rule changes.
- Each school setting is explained where its topic already appears, not on a page of its own. Say what the default is, what changing it affects, and where it is this app's own choice.
- Glossary search folds tones and spacing ("kaimen" = "kāi mén" = 开门) and also matches English and meanings.
- Navigation: 学习 Learn sits in the desktop sidebar and the mobile More menu.

## 4. Copy-for-AI Clipboard Template (`src/engine/aiExporter.ts`)
Clicking **Export AI** copies this exact Markdown + JSON bundle to `navigator.clipboard`:

```text
You are an expert classical Chinese metaphysics advisor. Analyze the deterministic chart data below.
STRICT RULE: Do NOT recalculate dates, solar terms, stems, branches, or Qimen Ju numbers. Rely exclusively on the pre-computed JSON data and active school parameters provided below.

### User Context & Question:
{{user_question_or_active_screen_context}}

### Deterministic Metaphysics Payload (JSON):
{{formatted_json_snapshot}}
```

### 4.1 Payload shape (`AiExportPayload`, all IDs per GLOSSARY)
```ts
{
  app: "daily-qimen", engine_version: string, generated_at_utc: string,
  school_config: SchoolConfig,
  screen: "today" | "bazi" | "annual_forecast" | "qimen" | "date_finder" | "journal_entry",
  intent: Intent,
  location: { city?: string; tz: string; tst_offset_min: number },
  profile: {
    label: string,                       // "Profile A" unless the user unticks "Redact name"
    birth: { date: string; time: string | null; tz: string; lat?: number; lng?: number } | null, // optional, off by default
    pillars: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null },
    day_master: { stem: Stem; strength: "strong"|"weak"|"balanced"; favourable: Element[]; unfavourable: Element[] },
    da_yun_current?: Pillar
  },
  today?: { date: string; pillars: {...}; officer: Officer; twelve_god: TwelveGod; signals: {tong_shu, bazi, qimen}; banner_state: BannerState },
  qimen?: { instant_utc: string; dun: "yang"|"yin"; ju: number; yuan: string; solar_term: string;
            zhi_fu_star: QimenStar; zhi_shi_door: QimenDoor; self_palace: number; matter_palace: number;
            zhu_ke: string; formations: Formation[];
            palaces: Record<1|2|3|4|5|6|7|8|9, { earth_stem; heaven_stems; star; door; deity; markers: ("kong_wang"|"yi_ma")[] }> },
  date_finder?: { top: { date: string; score: number; windows: {...}[] }[] }
}
```
`Pillar = { stem: Stem; branch: Branch; hidden: Stem[]; ten_god?: TenGod }`. The modal shows a JSON preview, "Redact name" (on), "Include raw birth data" (off), and an edit box for the user's question. A one-line notice says the copied text includes chart data derived from their birth details.
