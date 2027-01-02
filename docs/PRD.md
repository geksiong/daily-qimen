# Product Requirements Document (PRD): Unified BaZi, Tong Shu & Qimen Dunjia App

## 1. Product Vision

A privacy-first, 100% static browser application (`output: 'export'`) that unifies **BaZi (Four Pillars)**, **Tong Shu (Chinese Almanac)**, and **Qimen Dunjia** into a single actionable decision-making workflow. Unlike legacy apps that dump raw grids or rely on hallucinating LLMs for calendar math, this app uses a deterministic astronomical calculation engine (`tyme4ts` + custom Qimen/Shen Sha tables) paired with progressive-disclosure UX, offline SQLite persistence, and one-tap **Copy-for-AI** exports.

## 2. Target Personas & Dual Modes

- **Advisor Mode (Default / Beginners):** "What should I do, when, and why?" The app combines everything into one plain-English answer, organised by decision and area of life. Success: someone can act without knowing a single term, and can open the basis if curious.
- **Practitioner Mode (Students & Masters):** "Lay out the evidence so I can judge." Charts sit beside the evidence in the order it is weighed, and every factor says whether the app counted it. The app's verdict is a second opinion, shown last. Success: a practitioner can see what counted, disagree, and record their own reading. Includes full Chinese glyphs, interactive 3x3 Luo Shu Qimen plate, 10-Year Luck Pillars (*Da Yun*), Hidden Stems (*Cang Gan*), Void Emptiness (*Kong Wang*), Travelling Horse (*Yi Ma*), Nobleman (*Gui Ren*), and school/method toggles.

## 3. Core MVP Feature Scope

1. **Multi-Profile Management & Onboarding:**
   - Create, edit, and switch user profiles (Name, Birth Date, Birth Time, Birth City/Coordinates, Gender).
   - Optional True Solar Time (Longitude + Equation of Time) adjustment, off by default, with visible offset badge.
   - Graceful handling of unknown birth times (3-pillar BaZi fallback mode).
2. **Unified "Today" Hub:**
   - **One best time:** every part of the app names the same best window left today (`DOMAIN_ENGINE_SPEC.md` §8).
   - **Topic Overview (both modes, on request):** Every intent at a glance, with its best window left today, facing direction and hour strip. Choosing a topic sets the focus for the page.
   - **Advisor:** one answer card (do, avoid, best time, three reasons), the hours, and the full basis on request.
   - **Practitioner:** hours, natal pillars beside those in effect, the marked plate, an evidence table, the app's reading, and a field for the practitioner's own.
   - **Conflict Resolution (the app's reading):** Synthesizes disagreements across Tong Shu, personal BaZi transits, and Qimen Dunjia into 8 deterministic alert states (one per signal combination) + a Constructive Release intent override + a fixed time (Advisor only). See `DOMAIN_ENGINE_SPEC.md` §5.
3. **Interactive BaZi Explorer:**
   - 4-Pillar display (Year, Month, Day, Hour) + 10-Year Luck Pillars (*Da Yun*) and Annual Flow (*Liu Nian*).
   - **Advisor:** what the chart does best with, the four parts of the chart and the ten-year periods in plain words. **Practitioner:** the evidence for Day Master strength, the three favourable-element methods side by side, the decades compared, and a saved reading of their own.
   - Annual forecast (`/bazi/forecast/`): year picker, then a layout per mode. **Advisor:** the four pillars, a general outlook with the year's stars, a topic for each pillar with star meanings and strategies, twelve months in plain words, what else is worth knowing, and the full basis on request. **Practitioner:** pillars beside an evidence table for the year or any month, the months compared, the app's reading, and a saved reading of their own.
   - Zodiac (`/bazi/zodiac/`): the year's Tai Sui relations and stars for any birth-year animal, one at a time, without needing a profile.
   - Interactive element/pillar tapping that draws SVG relationship lines (Clashes, Combinations, Harms, Punishments) with plain-English tooltips.
4. **Intent-Driven Qimen Dunjia Caster:**
   - Intent selector using the shared `Intent` list (*Career/Offers, Launch, Contracts, Negotiation/Sales, Relationships, Travel/Relocation, Medical, Release/Declutter, General Clarity*). The same list drives the Today banner and the Date Finder.
   - Auto-highlights *Yong Shen* palaces (Ask/Self vs. Topic/Outcome) and shows Host (*Zhu*) vs. Guest (*Ke*) dynamics.
   - Yearly chart (年家奇门): one chart for the Li Chun year, with the directions that hold a lucky door. Display only.
   - **Practitioner:** hour search (择时) by door, 三奇, direction and faults to leave out.
5. **Personalized Smart Date Finder (30–90 Day Sieve):**
   - Filters upcoming dates by user intent, eliminating *Destruction (Po)*, *Si Jue* / *Si Li* days and personal BaZi clashes, boosting favorable elements (*Yong Shen*), and pinpointing top 2-hour windows (daytime by default) + compass directions. **Advisor:** one best date and how to use it, then alternatives. **Practitioner:** all candidates compared by factor, with the days ruled out.
6. **Outcome Journal & Accuracy Tracker:**
   - Save any cast Qimen chart or selected Tong Shu date with notes, set a target review date, and log real-world outcomes (*Accurate, Partial, Inaccurate*) to track pattern accuracy over time.
7. **Copy-for-AI & SQLite Backup Export:**
   - One-tap **"Copy Prompt for AI"** button bundling pre-calculated JSON + strict anti-hallucination system instructions.
   - Export/Import full `.sqlite` database backup file.

8. **Learn: reference materials for learners (学习):**
   - Seven topics in reading order: Foundations, Calendar and time, BaZi, Tong Shu, Qimen Dunjia, How the daily guide works, and a searchable Glossary.
   - Reference tables are generated from the engine's own data (hidden stems, Ju table, interactions, intent mappings, scoring weights), so the material always matches what the app calculates.
   - The Qimen topic builds a chart step by step, for any Dun, Ju and hour pillar.
   - Pinyin is always shown on Learn pages. Simplified or unverified methods are labelled as such (VERIFICATION.md).
   - Contextual "learn more" links from the banner, the Qimen plate, BaZi and Settings.

## 4. Non-Goals (v1)

- No server-side authentication, user accounts, or cloud sync.
- No direct in-app LLM API calls or token billing (handled via Copy-for-AI clipboard export).
- Deferred to v1.1: Ru Mu formations, special BaZi structures (从格), the full 穷通宝鉴 Tiao Hou table, Traditional Chinese script.

v1 ships every school option in `DECISIONS.md` as a setting: Zhuan Pan / Fei Pan, Chai Bu / Zhi Run, center borrowing, deity sets, Yong Shen method, transformations, Tong Shu signal, Five Yellow and San Sha basis, scrubber day boundary.

## 5. Companion Documents

| Doc | Purpose |
|---|---|
| `DECISIONS.md` | Default school/method choices awaiting owner review |
| `GLOSSARY.md` | Canonical IDs, hanzi and English for every term |
| `DOMAIN_ENGINE_SPEC.md` | Algorithms and tables |
| `DATA_MODEL.md` | SQLite schema, persistence, journal stats |
| `TEST_VECTORS.md` | Golden charts the engine must match |
| `VERIFICATION.md` | Values, mappings and algorithms still to be verified before release |
| `ARCHITECTURE.md`, `UI_UX_SPEC.md` | Stack, structure, screens, copy |

## 6. Trust & Safety

- A persistent footer and an onboarding screen state: *"For reflection and entertainment. Not medical, legal or financial advice."*
- Choosing the `medical` intent shows an extra inline note: *"Consult a qualified medical professional; use timing only for scheduling you would do anyway."*
- Copy-for-AI warns that birth data will leave the device and redacts the profile name by default.
