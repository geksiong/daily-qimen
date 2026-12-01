# Daily Qimen · 每日奇门

A private, offline-first static web app that combines BaZi, the Tong Shu almanac and Qimen Dunjia into one daily guide. All calculation and storage happen in the browser.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000 (copies the sql.js wasm first)
npm test           # engine, database and city-search tests (Vitest)
npm run lint && npm run typecheck
npm run build      # static export to out/
```

Serve `out/` from any static host. Set `NEXT_PUBLIC_BASE_PATH` at build time to deploy under a sub-path. The service worker (`public/sw.js`) only registers in production builds.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` checks, builds, and publishes the static export on pushes to `main` or manual runs. First enable Pages in the repository's **Settings → Pages** and select **GitHub Actions** as the build and deployment source. Private repositories require a GitHub plan that supports Pages. The workflow uses the Pages base path automatically, so project sites work under `/daily-qimen/`.

## Layout

- `docs/`: specs. Start with `PRD.md`, then `DECISIONS.md` (school choices), `DOMAIN_ENGINE_SPEC.md`, and `VERIFICATION.md` (what still needs checking).
- `src/engine/`: pure TypeScript calculation engine. `tymeAdapter.ts` is the only file that imports tyme4ts.
- `src/db/`: SQLite (sql.js) schema, queries and the browser persistence client.
- `src/components/`, `src/app/`: UI (Next.js App Router, static export).

## Data

- City list: `public/data/cities.json`, built from GeoNames `cities15000` (CC BY 4.0) with `node scripts/build-cities.mjs <dir with cities15000.txt, countryInfo.txt, admin1CodesASCII.txt>`.
- Calendar calculations: [tyme4ts](https://github.com/6tail/tyme4ts) (MIT).

For reflection and entertainment. Not medical, legal or financial advice.
