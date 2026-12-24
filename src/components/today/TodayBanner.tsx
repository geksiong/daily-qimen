"use client";

import { Briefcase, Clock, EyeOff, House, LifeBuoy, Octagon, ShieldAlert, Sparkles, Scissors } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { bannerCopy, fillTokens } from "@/content/bannerCopy";
import type { BannerState } from "@/engine/conflictResolver";
import { Seal } from "../ui/Seal";

const ICONS = { Sparkles, Clock, Briefcase, ShieldAlert, EyeOff, House, LifeBuoy, Octagon, Scissors };

/** The app's own reading for the selected hour, in Practitioner mode (UI_UX §2). Colour is never the only signal: icon + title + seal. */
export function TodayBanner({ state, tokens }: {
  state: BannerState;
  tokens: Record<string, string>;
}) {
  const c = bannerCopy(state);
  const copy = c.practitioner;
  const Icon = ICONS[c.icon];
  const style = { "--b-fg": c.colours.fg, "--b-bg": c.colours.bg, "--b-fg-d": c.colours.fgDark, "--b-bg-d": c.colours.bgDark } as CSSProperties;

  return (
    <section aria-labelledby="banner-title" aria-live="polite" className="banner ink-settle rounded-[var(--radius-card)] border p-5 sm:p-7" style={style}>
      <div className="flex items-start gap-4">
        <Seal text={c.seal} label={c.sealGloss} size="lg" className="hidden sm:inline-flex" />
        <div className="min-w-0 flex-1">
          <h2 id="banner-title" className="flex items-start gap-2 text-lg font-semibold leading-snug">
            <Icon aria-hidden className="mt-1 h-5 w-5 shrink-0" strokeWidth={1.75} />
            <span>{copy.title}</span>
          </h2>
          <p className="mt-2 max-w-prose leading-relaxed opacity-90">{fillTokens(copy.body, tokens)}</p>
          <p className="mt-4 text-sm">
            <Link href="/learn/daily-guide/#banner" className="underline underline-offset-2 opacity-80 hover:opacity-100">How is this decided?</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
