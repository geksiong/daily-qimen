// Builds public/data/cities.json from GeoNames dumps (CC BY 4.0, https://www.geonames.org).
// Usage: node scripts/build-cities.mjs <dir containing cities15000.txt, countryInfo.txt, admin1CodesASCII.txt>
// Output rows: [name, asciiName, region, countryCode, lat, lng, tzIndex, population]; zones and countries are lookup tables.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const src = process.argv[2];
if (!src) { console.error("usage: node scripts/build-cities.mjs <geonames-dir>"); process.exit(1); }
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lines = (f) => readFileSync(join(src, f), "utf8").split("\n").filter((l) => l && !l.startsWith("#"));

const countries = {};
for (const l of lines("countryInfo.txt")) { const c = l.split("\t"); countries[c[0]] = c[4]; }
const admin1 = {};
for (const l of lines("admin1CodesASCII.txt")) { const c = l.split("\t"); admin1[c[0]] = c[1]; }

const zones = [];
const zoneIndex = new Map();
const rows = [];
for (const l of lines("cities15000.txt")) {
  const c = l.split("\t");
  const [name, ascii, lat, lng, cc, a1, pop, tz] = [c[1], c[2], +c[4], +c[5], c[8], c[10], +c[14], c[17]];
  if (!tz) continue;
  if (!zoneIndex.has(tz)) { zoneIndex.set(tz, zones.length); zones.push(tz); }
  rows.push([name, ascii === name ? 0 : ascii, admin1[`${cc}.${a1}`] ?? "", cc, Math.round(lat * 100) / 100, Math.round(lng * 100) / 100, zoneIndex.get(tz), pop]);
}
rows.sort((a, b) => b[7] - a[7]); // most populous first, so short prefixes surface big cities
const out = { source: "GeoNames cities15000 (CC BY 4.0)", generated: new Date().toISOString().slice(0, 10), zones, countries, rows };
const dest = join(root, "public/data/cities.json");
mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, JSON.stringify(out));
console.log(`${rows.length} cities, ${zones.length} zones → public/data/cities.json`);
