/** Client-side city search over public/data/cities.json (GeoNames, CC BY 4.0). */

export interface City {
  name: string;
  region: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
  tz: string;
  population: number;
}

interface CityFile {
  zones: string[];
  countries: Record<string, string>;
  rows: [string, string | 0, string, string, number, number, number, number][];
}

export interface CityIndex {
  cities: City[];
  keys: string[];
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
let loading: Promise<CityIndex> | null = null;

export const normalise = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9㐀-鿿 ]+/g, " ").trim();

export function buildIndex(file: CityFile): CityIndex {
  return {
    cities: file.rows.map(([name, , region, cc, lat, lng, tz, population]) => ({
      name, region, countryCode: cc, country: file.countries[cc] ?? cc, lat, lng, tz: file.zones[tz]!, population,
    })),
    keys: file.rows.map(([name, ascii]) => normalise(`${name} ${ascii || name}`)),
  };
}

export function loadCities(): Promise<CityIndex> {
  loading ??= fetch(`${BASE_PATH}/data/cities.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`City list unavailable (${r.status})`);
      return r.json() as Promise<CityFile>;
    })
    .then(buildIndex)
    .catch((e) => {
      loading = null;
      throw e;
    });
  return loading;
}

/** Word-prefix matches first, then substring matches; within each, most populous first (file order). */
export function searchCities(index: CityIndex, query: string, limit = 8): City[] {
  const q = normalise(query);
  if (q.length < 2) return [];
  const prefix: City[] = [];
  const inner: City[] = [];
  for (let i = 0; i < index.keys.length && prefix.length < limit; i++) {
    const k = index.keys[i]!;
    if (k.startsWith(q) || k.includes(` ${q}`)) prefix.push(index.cities[i]!);
    else if (inner.length < limit && k.includes(q)) inner.push(index.cities[i]!);
  }
  return [...prefix, ...inner].slice(0, limit);
}

export const cityLabel = (c: Pick<City, "name" | "region" | "country">) =>
  [c.name, c.region && c.region !== c.name ? c.region : null, c.country].filter(Boolean).join(", ");
