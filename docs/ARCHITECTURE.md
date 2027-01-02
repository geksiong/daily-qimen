# Technical Architecture Specification

## 1. Tech Stack
- **Framework:** Next.js (App Router) configured with `output: 'export'` and `images: { unoptimized: true }` for static browser deployment.
- **Language:** TypeScript (Strict mode).
- **Styling & UI:** Tailwind CSS (theme tokens mapped to the CSS variables in UI_UX §0.3), Lucide Icons at stroke 1.5, and custom SVG for BaZi interaction lines and the compass ring.
- **Fonts:** `next/font/google` for Inter, Noto Sans SC and Noto Serif SC. The fonts are downloaded at build time and self-hosted, so they work offline and send no requests to Google at runtime. CJK fonts load with `preload: false`, keep to 2 weights each, and are cached by the service worker.
- **Bilingual primitives:** `src/components/ui/Term.tsx`, `Zh.tsx`, `Seal.tsx` and `ZodiacSeal.tsx`, driven by `src/engine/glossary.ts`.
- **Metaphysics Core (`tyme4ts` v1.5+):**
  - **CRITICAL AGENT INSTRUCTION:** Use `tyme4ts` strictly via its object-oriented API (`SolarTime`, `LunarHour`, `EightChar`, `SixtyCycle`, `HeavenStem`, `EarthBranch`, `ChildLimit`, `DecadeFortune`). Do **NOT** use legacy `lunar-javascript` method names (such as `Lunar.fromDate()` or `getDayPositionXi()`). Inspect `node_modules/tyme4ts/dist/index.d.ts` before writing engine adapters.
  - Supplement `tyme4ts` with deterministic TypeScript lookup tables in `src/engine/lookupTables.ts` for Qimen Dunjia layouts, *Shen Sha* (*Gui Ren*, *Yi Ma*, *Tao Hua*, *Kong Wang*), and Hour-level Joy/Wealth God directions.
- **Local Browser Persistence:**
  - `sql.js` (SQLite compiled to WebAssembly). The browser build loads `sql-wasm-browser.wasm`, copied to `/public/wasm/` by `scripts/copy-wasm.mjs` on `predev`/`prebuild` (git-ignored).
  - `idb-keyval` to persist the serialized SQLite `Uint8Array` binary into IndexedDB (`bazi_qimen_sqlite_db` key) after every write transaction.
  - `localStorage` for lightweight UI preferences only (`ui_mode`, `active_profile_id`, theme, the topic and fixed time on Today). The `daily_flags` table is no longer used; it stays so that older backups remain valid. See `DATA_MODEL.md`.
- **Time zones:** Luxon for local wall time ⇄ UTC with historical IANA rules (D17).
- **City lookup:** `public/data/cities.json` (34k cities, ~800 KB gzipped), built from GeoNames `cities15000` (CC BY 4.0, attribution required) by `scripts/build-cities.mjs <dumps dir>`. Lazy-loaded on location fields, searched client-side (`src/lib/cities.ts`). Manual lat/lng + zone entry is the fallback.
- **Testing:** Vitest for `src/engine/**` (pure functions, golden vectors from `TEST_VECTORS.md`); Playwright smoke test of the static build.
- **Offline / PWA:** `public/manifest.webmanifest` + hand-written `public/sw.js` (cache-first for `/_next/static/*`, `/wasm/*` and the city JSON; network-first for HTML), registered from a client component (D18).

## 1a. Static-Export Constraints (must follow)
- Everything date- or time-dependent renders **client-side only**: Today/Qimen/Date Finder pages are `'use client'` and show a skeleton until mounted. Otherwise the export bakes in the build date and causes hydration mismatches.
- No dynamic route segments (`/journal/[id]`). Use query params (`/journal?entry=<id>`).
- No route handlers, middleware, server actions or `next/headers`.
- `sql.js` and the date finder load lazily. The date finder runs in a Web Worker (`src/workers/dateFinder.worker.ts`, ~1,080 Qimen charts for 90 days).
- `basePath` comes from an env var so the same build can be deployed to a sub-path (e.g. GitHub Pages).

## 2. Folder Structure
```text
/public/
  └── wasm/
      └── sql-wasm.wasm
/src/
  ├── app/
  │   ├── layout.tsx               # App shell, Mode Toggle (Advisor/Practitioner), Profile Switcher
  │   ├── page.tsx                 # Unified Today Hub
  │   ├── bazi/page.tsx            # Interactive 4-Pillar & Da Yun Explorer
  │   ├── qimen/page.tsx           # Intent-Driven Qimen Dunjia Caster
  │   ├── date-finder/page.tsx     # Personalized 30-90 Day Smart Date Finder
  │   ├── journal/page.tsx         # Outcome Journal & .sqlite Backup/Restore
  │   ├── learn/page.tsx           # Learn index
  │   ├── learn/[topic]/page.tsx   # Topic pages (generateStaticParams, dynamicParams = false)
  │   └── settings/page.tsx        # School settings per profile + display settings (UI §3b)
  ├── engine/                      # Pure TS, no React/DOM imports; ESLint blocks imports from app, components, content and lib
  │   ├── version.ts               # ENGINE_VERSION (bump on any output change)
  │   ├── glossary.ts              # IDs/labels from GLOSSARY.md
  │   ├── intents.ts               # Intent table (DOMAIN §5.1)
  │   ├── tymeAdapter.ts           # The only file that imports tyme4ts
  │   ├── solarTime.ts             # Wall time → UTC → TST; pillar time sources
  │   ├── lookupTables.ts          # Shen Sha, Void, Ju table, formations, afflictions
  │   ├── baziEngine.ts            # Pillars, Da Yun, Ten Gods, strength, Yong Shen, interactions
  │   ├── annualForecast.ts        # Year and month outlook, Tai Sui, luck timing (DOMAIN §3.5)
  │   ├── annualStars.ts           # Annual star placement by birth-year animal (DOMAIN §3.6)
  │   ├── tongShuEngine.ts         # Officers, Huang/Hei Dao, Si Jue/Si Li, San Sha, Five Yellow
  │   ├── schoolConfig.ts          # SchoolConfig type, defaults, parse-with-fallback
  │   ├── qimenCommon.ts           # Shared plate types and helpers (earth plate, ring, fly)
  │   ├── qimenEngine.ts           # buildPlate / castQimen / analyseIntent (markers, formations, signal)
  │   ├── qimenZhuanPan.ts         # DOMAIN §4.5
  │   ├── qimenFeiPan.ts           # DOMAIN §4.6
  │   ├── qimenYear.ts             # Yearly chart (DOMAIN §4.10)
  │   ├── qimenJu.ts               # Chai Bu + Zhi Run (DOMAIN §4.2)
  │   ├── flyingStars.ts           # Annual / monthly / daily center stars (DOMAIN §6.3)
  │   ├── direction.ts             # Optimal facing/backing (DOMAIN §7)
  │   ├── conflictResolver.ts      # 8-state matrix + release override + fixed deadline
  │   ├── dateFinder.ts            # 30-90 day sieve & scoring
  │   ├── shiChen.ts               # Shi Chen windows, TST → clock edges (DOMAIN §8)
  │   ├── natal.ts                 # Birth data → pillars, analysis, luck cycles
  │   ├── today.ts                 # Assembles the Today hub model
  │   ├── aiExporter.ts            # JSON payload + prompt (UI §4)
  │   └── __tests__/               # Vitest + vectors.json
  ├── workers/
  │   └── dateFinder.worker.ts
  ├── db/
  │   ├── sqliteClient.ts          # Browser: sql.js loader, IndexedDB sync, Web Lock, import/export
  │   ├── repo.ts                  # Queries over any sql.js Database (tested in Node)
  │   └── migrations.ts            # Ordered migrations (DATA_MODEL.md)
  ├── content/                     # bannerCopy.ts (UI §2 copy), schoolOptions.ts (settings labels), navLabels.ts (screen names)
  │   └── learn/                   # topics.ts, glossaryIndex.ts (+ tests)
  ├── lib/                         # cities.ts (search), format.ts (time ranges, tokens, badges), dayAnswer.ts, todayEvidence.ts
  └── components/
      ├── AppShell.tsx, DataProvider.tsx, PreferencesProvider.tsx, ServiceWorker.tsx
      ├── TodayView.tsx + today/   # Advisor: AnswerCard, DayBasis. Practitioner: PractitionerToday, PillarMatrix, EvidenceTable, TodayBanner. Both: Scrubber, TopicOverview
      ├── qimen/                   # QimenView, AdvisorQimenPlate, QimenMingPan, CompassRing
      ├── bazi/BaziView.tsx        # Pillars with SVG interaction arcs, Da Yun, Liu Nian
      ├── dates/DateFinderView.tsx # Runs the worker
      ├── journal/JournalView.tsx  # Entries, outcomes, accuracy, backup/restore
      ├── settings/                # Profiles, school settings, display, about
      ├── Onboarding.tsx, ProfileForm.tsx, CitySearch.tsx, LocationPicker.tsx
      ├── CopyForAI.tsx            # Clipboard prompt + JSON preview dialog
      ├── learn/                   # TopicPage, LearnBody, topics/*, FiveElementsDiagram, SolarTermTable, GlossaryBrowser
      └── ui/                      # Term, Seal, ZodiacSeal, Zh, PageHeader, form primitives