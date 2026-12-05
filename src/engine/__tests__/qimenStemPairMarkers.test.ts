import { describe, expect, it } from "vitest";
import { STEMS } from "../glossary";
import { stemPairMarker } from "../qimenStemPairMarkers";

const plateStems = STEMS.filter((stem) => stem !== "jia");

describe("observed stem-pair markers", () => {
  it("covers 59 ordered pairs and leaves the other 22 unknown", () => {
    const markers = plateStems.flatMap((heaven) => plateStems.map((earth) => stemPairMarker(heaven, earth)));
    expect(markers.filter((marker) => marker !== "unknown")).toHaveLength(59);
    expect(markers.filter((marker) => marker === "unknown")).toHaveLength(22);
  });

  it("preserves observed directional and matching-stem differences", () => {
    expect(stemPairMarker("gui", "bing")).toBe("circle");
    expect(stemPairMarker("bing", "gui")).toBe("cross");
    expect(stemPairMarker("ding", "ding")).toBe("circle");
    expect(stemPairMarker("wu", "wu")).toBe("cross");
    expect(stemPairMarker("yi", "yi")).toBe("minus");
  });

  it("does not infer a marker for an unseen pair or missing heaven stem", () => {
    expect(stemPairMarker("ding", "xin")).toBe("unknown");
    expect(stemPairMarker(undefined, "xin")).toBe("unknown");
  });
});
