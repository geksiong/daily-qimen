import Link from "next/link";
import { Zh } from "../ui/Zh";

const TABS = [
  { id: "chart", href: "/bazi/", hanzi: "命盘", english: "Chart" },
  { id: "forecast", href: "/bazi/forecast/", hanzi: "流年", english: "Annual forecast" },
  { id: "zodiac", href: "/bazi/zodiac/", hanzi: "生肖", english: "Zodiac" },
] as const;

/** Switches between the BaZi pages. Sits above the page title so it stays put when you switch. */
export function BaziTabs({ current }: { current: (typeof TABS)[number]["id"] }) {
  return (
    <nav aria-label="BaZi sections" className="mb-8 flex gap-6 border-b border-hairline">
      {TABS.map((t) => (
        <Link key={t.id} href={t.href} aria-current={t.id === current ? "page" : undefined}
          className={`-mb-px flex flex-col items-center border-b-2 sm:flex-row sm:items-baseline sm:gap-2 px-1 py-3 transition-colors ${t.id === current ? "border-cinnabar text-ink" : "border-transparent text-ink-soft hover:border-ink-faint hover:text-ink"}`}>
          <Zh serif className="text-lg">{t.hanzi}</Zh>
          <span className="text-sm">{t.english}</span>
        </Link>
      ))}
    </nav>
  );
}
