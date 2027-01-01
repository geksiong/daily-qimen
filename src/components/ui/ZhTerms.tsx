import { Zh } from "./Zh";

/** The original terms behind a plain Advisor line, as a quiet suffix (UI_UX §0.6). English wording can be alike; these tell the influences apart. */
export function ZhTerms({ terms }: { terms: readonly string[] }) {
  return <>{terms.map((t) => <span key={t}> <Zh className="text-[0.92em] text-ink-soft">{t}</Zh></span>)}</>;
}
