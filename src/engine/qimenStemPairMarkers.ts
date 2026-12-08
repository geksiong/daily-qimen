import type { Stem } from "./glossary";

export type StemPairMarker = "circle" | "minus" | "cross" | "unknown";
type KnownMarker = Exclude<StemPairMarker, "unknown">;
type MarkerTable = Partial<Record<Stem, Partial<Record<Stem, KnownMarker>>>>;

/** Markers transcribed from birth and moment chart samples; heaven stem first, earth stem second. */
const OBSERVED: MarkerTable = {
  yi: { yi: "minus", ding: "circle", wu: "minus", ji: "minus", geng: "cross", ren: "cross", gui: "minus" },
  bing: { bing: "cross", wu: "circle", ji: "minus", xin: "circle", ren: "cross", gui: "cross" },
  ding: { yi: "circle", ding: "circle", ji: "cross", geng: "cross" },
  wu: { yi: "minus", bing: "circle", ding: "circle", wu: "cross", geng: "cross", ren: "cross", gui: "minus" },
  ji: { yi: "minus", bing: "cross", ding: "minus", wu: "minus", ji: "cross", geng: "cross", xin: "cross", ren: "cross" },
  geng: { bing: "cross", ding: "minus", wu: "cross", geng: "cross", xin: "cross", gui: "cross" },
  xin: { yi: "cross", bing: "circle", wu: "cross", geng: "cross", xin: "cross", ren: "cross", gui: "cross" },
  ren: { yi: "minus", bing: "cross", ding: "minus", ji: "cross", geng: "cross", xin: "cross", ren: "cross" },
  gui: { yi: "minus", bing: "circle", wu: "circle", ji: "cross", geng: "cross", xin: "cross", ren: "cross", gui: "cross" },
};

/**
 * Pairs not yet seen in a sample, filled from a published 十干剋應吉凶表 that agrees with every
 * observed pair. Move a pair to OBSERVED once a sample chart confirms it.
 */
const PUBLISHED: MarkerTable = {
  yi: { bing: "circle", xin: "cross" },
  bing: { yi: "circle", ding: "circle", geng: "cross" },
  ding: { bing: "circle", wu: "circle", xin: "cross", ren: "circle", gui: "cross" },
  wu: { ji: "cross", xin: "cross" },
  ji: { gui: "cross" },
  geng: { yi: "minus", ji: "cross", ren: "cross" },
  xin: { ding: "cross", ji: "cross" },
  ren: { wu: "circle", gui: "cross" },
  gui: { ding: "cross" },
};

export const STEM_PAIR_MARKER_GLYPH: Record<StemPairMarker, string> = {
  circle: "○",
  minus: "⊖",
  cross: "⊗",
  unknown: "?",
};

/** The markers are the traditional verdicts on the stem pair (十干克应). */
export const STEM_PAIR_MARKER_MEANING: Record<StemPairMarker, string> = {
  circle: "auspicious (吉)",
  minus: "moderate (半吉)",
  cross: "inauspicious (凶)",
  unknown: "marker unknown",
};

export function stemPairMarker(heaven: Stem | undefined, earth: Stem): StemPairMarker {
  // Some observed charts omit every marker, including known pairs. No consistent
  // display condition has emerged, so the lookup remains based on the stem pair.
  if (!heaven) return "unknown";
  return OBSERVED[heaven]?.[earth] ?? PUBLISHED[heaven]?.[earth] ?? "unknown";
}

/** Whether a sample chart confirms the pair's marker, rather than only the published table. */
export function isStemPairMarkerObserved(heaven: Stem, earth: Stem): boolean {
  return OBSERVED[heaven]?.[earth] !== undefined;
}
