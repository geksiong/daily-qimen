"use client";

import { Briefcase, Clock, EyeOff, House, LifeBuoy, Octagon, ShieldAlert, Sparkles, Scissors } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FIXED_DEADLINE_NOTE, bannerCopy, fillTokens } from "@/content/bannerCopy";
import type { BannerState } from "@/engine/conflictResolver";
import { usePreferences } from "../PreferencesProvider";
import { Seal } from "../ui/Seal";

const ICONS = { Sparkles, Clock, Briefcase, ShieldAlert, EyeOff, House, LifeBuoy, Octagon, Scissors };

/** Conflict-resolution banner (UI_UX §2). Colour is never the only signal: icon + title + seal. */
export function TodayBanner({ state, tokens, isFixedDeadline, onToggleFixed, disabledFixed }: {
  state: BannerState;
  tokens: Record<string, string>;
  isFixedDeadline: boolean;
  onToggleFixed(v: boolean): void;
  disabledFixed?: boolean;
}) {
  const { mode } = usePreferences();
  const c = bannerCopy(state);
  const copy = mode === "practitioner" ? c.practitioner : c.advisor;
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
          {c.fixedDeadline && <p className="mt-3 max-w-prose text-sm font-medium">{FIXED_DEADLINE_NOTE}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={isFixedDeadline} disabled={disabledFixed} onChange={(e) => onToggleFixed(e.target.checked)} />
              I have a fixed deadline today
            </label>
            <Link href="/learn/daily-guide/#banner" className="underline underline-offset-2 opacity-80 hover:opacity-100">How is this decided?</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
