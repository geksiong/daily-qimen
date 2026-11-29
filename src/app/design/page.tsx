import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Seal } from "@/components/ui/Seal";
import { Term } from "@/components/ui/Term";
import { Zh } from "@/components/ui/Zh";
import { ELEMENTS, ELEMENT_INFO } from "@/engine/glossary";

export const metadata: Metadata = { title: "Design", robots: { index: false } };

/** Banner seal phrases, UI_UX §2.1. Shown here for native-reader review (VERIFICATION V5.1). */
const SEALS = [
  ["peak_alignment", "天时地利", "Right time, right ground"],
  ["await_window", "待时而动", "Wait for the moment, then move"],
  ["tactical_window_only", "公事公办", "Keep it to business"],
  ["personal_veto", "按兵不动", "Hold your forces still"],
  ["stealth_progress", "韬光养晦", "Work out of sight"],
  ["quiet_personal", "修身养性", "Tend to yourself"],
  ["damage_control", "以守为攻", "Defend to advance"],
  ["hard_stop", "休养生息", "Rest and recover"],
  ["constructive_release", "除旧布新", "Clear the old, make way for the new"],
] as const;

const TOKENS = ["paper", "paper-raised", "ink", "ink-soft", "ink-faint", "hairline", "cinnabar"] as const;

/** Internal design reference: tokens, seals and terms (not linked from navigation). */
export default function DesignPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-14">
      <PageHeader hanzi="设计" english="Design reference" subtitle="Tokens and primitives from UI_UX_SPEC §0. Not linked from the app." />

      <section>
        <h2 className="mb-4 text-sm font-medium text-ink-soft">Base tokens</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TOKENS.map((t) => (
            <div key={t} className="overflow-hidden rounded-[var(--radius-card)] border border-hairline">
              <div className="h-14" style={{ background: `var(--${t})` }} />
              <p className="px-3 py-2 font-mono text-xs">--{t}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-medium text-ink-soft">Five elements</h2>
        <div className="grid grid-cols-5 gap-3">
          {ELEMENTS.map((e) => (
            <div key={e} className={`el-${e} flex flex-col items-center rounded-[var(--radius-card)] py-4`} style={{ background: "var(--el-bg)" }}>
              <Zh serif className="text-4xl font-semibold">{ELEMENT_INFO[e].hanzi}</Zh>
              <span className="mt-1 text-xs">{ELEMENT_INFO[e].english}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-medium text-ink-soft">Banner seals (for review: VERIFICATION V5.1)</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {SEALS.map(([id, text, gloss]) => (
            <li key={id} className="flex items-center gap-4 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4">
              <Seal text={text} label={gloss} size="lg" />
              <div>
                <Zh serif className="text-lg tracking-[0.12em]">{text}</Zh>
                <p className="text-sm text-ink-soft">{gloss}</p>
                <p className="font-mono text-[0.7rem] text-ink-faint">{id}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center gap-4">
          <Seal text="准" label="Accurate" />
          <Seal text="半" label="Partial" variant="outline" />
          <Seal text="误" label="Inaccurate" variant="outline" />
          <Seal text="奇" label="Daily Qimen" size="sm" />
          <span className="text-sm text-ink-soft">Journal outcomes and logo</span>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-medium text-ink-soft">Terms (switch mode in the header)</h2>
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
          <Term id="kai" /> <Term id="sheng" /> <Term id="jing_view" /> <Term id="liu_he" /> <Term id="cheng" /> <Term id="qi_sha" />
        </p>
      </section>
    </div>
  );
}
