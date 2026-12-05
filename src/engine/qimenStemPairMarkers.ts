import type { Stem } from "./glossary";

export type StemPairMarker = "circle" | "minus" | "cross" | "unknown";
type ObservedMarker = Exclude<StemPairMarker, "unknown">;

/** Markers transcribed from birth and moment chart samples; heaven stem first, earth stem second. */
const OBSERVED: Partial<Record<Stem, Partial<Record<Stem, ObservedMarker>>>> = {
  yi: { yi: "minus", ding: "circle", wu: "minus", ji: "minus", geng: "cross", ren: "cross", gui: "minus" },
  bing: { bing: "cross", wu: "circle", ji: "minus", xin: "circle", ren: "cross", gui: "cross" },
  ding: { yi: "circle", ding: "circle", ji: "cross", geng: "cross" },
  wu: { bing: "circle", ding: "circle", wu: "cross", geng: "cross", ren: "cross", gui: "minus" },
  ji: { yi: "minus", bing: "cross", ding: "minus", wu: "minus", ji: "cross", geng: "cross", xin: "cross", ren: "cross" },
  geng: { bing: "cross", ding: "minus", wu: "cross", geng: "cross", xin: "cross", gui: "cross" },
  xin: { yi: "cross", bing: "circle", wu: "cross", geng: "cross", xin: "cross", ren: "cross", gui: "cross" },
  ren: { yi: "minus", bing: "cross", ding: "minus", ji: "cross", geng: "cross", xin: "cross", ren: "cross" },
  gui: { bing: "circle", ding: "minus", wu: "circle", ji: "cross", geng: "cross", xin: "cross", ren: "cross", gui: "cross" },
};

export const STEM_PAIR_MARKER_GLYPH: Record<StemPairMarker, string> = {
  circle: "○",
  minus: "⊖",
  cross: "⊗",
  unknown: "?",
};

export function stemPairMarker(heaven: Stem | undefined, earth: Stem): StemPairMarker {
  // One observed chart omitted every marker, including known pairs. No consistent
  // display condition has emerged, so the lookup remains based on the stem pair.
  return heaven ? OBSERVED[heaven]?.[earth] ?? "unknown" : "unknown";
}
