import type { ReactNode } from "react";
import { Zh } from "./Zh";

interface PageHeaderProps {
  hanzi: string;
  english: string;
  subtitle?: ReactNode;
}

/** Bilingual page title with an optional decorative vertical label on wide screens (UI §0.4). */
export function PageHeader({ hanzi, english, subtitle }: PageHeaderProps) {
  return (
    <header className="relative mb-10 lg:mb-14">
      <Zh aria-hidden serif className="vertical-label absolute -left-7 top-1 hidden text-sm text-ink-faint xl:block">
        {hanzi}
      </Zh>
      <h1 className="flex items-baseline gap-3">
        <Zh serif className="text-3xl font-semibold tracking-[0.12em] lg:text-4xl">{hanzi}</Zh>
        <span className="text-lg text-ink-soft">{english}</span>
      </h1>
      {subtitle ? <div className="mt-2 text-sm text-ink-soft">{subtitle}</div> : null}
    </header>
  );
}
