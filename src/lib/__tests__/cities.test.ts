import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildIndex, cityLabel, searchCities } from "../cities";

const index = buildIndex(JSON.parse(readFileSync("public/data/cities.json", "utf8")));

describe("city search", () => {
  it("finds big cities by prefix, most populous first", () => {
    const r = searchCities(index, "sing");
    expect(r[0]).toMatchObject({ name: "Singapore", tz: "Asia/Singapore" });
    expect(searchCities(index, "beij")[0]?.tz).toBe("Asia/Shanghai");
  });
  it("ignores accents and case", () => {
    expect(searchCities(index, "sao paulo")[0]?.name).toBe("São Paulo");
  });
  it("needs two characters and caps results", () => {
    expect(searchCities(index, "s")).toEqual([]);
    expect(searchCities(index, "san", 5)).toHaveLength(5);
  });
  it("labels with region and country", () => {
    expect(cityLabel({ name: "Springfield", region: "Illinois", country: "United States" })).toBe("Springfield, Illinois, United States");
  });
});
