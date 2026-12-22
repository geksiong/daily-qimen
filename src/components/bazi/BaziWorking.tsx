import { SLOTS, type Transformation } from "@/engine/baziEngine";
import { BRANCH_INFO, ELEMENTS, ELEMENT_INFO, TEN_GOD_INFO } from "@/engine/glossary";
import type { Natal } from "@/engine/natal";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

const TRANSFORMATION: Record<Transformation["type"], string> = { stem_combo: "天干合化", directional: "三会", three_harmony: "三合", six_combo: "六合" };
const METHOD: Record<Natal["analysis"]["yongShen"]["method"], [string, string]> = {
  strength: ["扶抑", "strength"], tiao_hou: ["调候", "climate"], ge_ju: ["格局", "structure"], manual: ["自定", "set by hand"],
};

/** How the favourable elements were found: weights, method, transformations and Nobleman branches. */
export function BaziWorking({ natal, transformationsOn }: { natal: Natal; transformationsOn: boolean }) {
  const y = natal.analysis.yongShen;
  const max = Math.max(...ELEMENTS.map((e) => y.weights[e]), 1);
  return (
    <div className="mt-5 grid gap-6 border-t border-hairline pt-5 md:grid-cols-2">
      <dl className="grid grid-cols-[auto_1fr] content-start gap-x-4 gap-y-2 text-xs">
        <dt className="text-ink-soft">Support ratio</dt><dd className="tabular-nums">{Math.round(y.ratio * 100)}%</dd>
        <dt className="text-ink-soft">Method</dt>
        <dd><Zh>{METHOD[y.method][0]}</Zh> {METHOD[y.method][1]}{y.structure && <> · <Zh>{TEN_GOD_INFO[y.structure].hanzi}格</Zh> {TEN_GOD_INFO[y.structure].english}</>}</dd>
        <dt className="text-ink-soft">Transformations <Zh>合化</Zh></dt>
        <dd>
          {!transformationsOn ? "Not applied: combinations are display only in your settings"
            : y.transformations.length === 0 ? "None qualify"
            : <ul className="space-y-1">{y.transformations.map((t, i) => <li key={i}><Zh>{TRANSFORMATION[t.type]}</Zh> {t.slots.join(" + ")} → <span className={`el-${t.element}`}>{ELEMENT_INFO[t.element].english}</span></li>)}</ul>}
        </dd>
        <dt className="text-ink-soft">Nobleman <Zh>天乙贵人</Zh></dt>
        <dd>
          {natal.guiRen.map((b, i) => {
            const at = SLOTS.filter((s) => natal.pillars[s]?.branch === b);
            return <span key={b}>{i > 0 && " · "}<Bilingual hanzi={BRANCH_INFO[b].hanzi} english={BRANCH_INFO[b].animal} /> ({at.length ? `in your ${at.join(" and ")} pillar${at.length > 1 ? "s" : ""}` : "not in your chart"})</span>;
          })}
        </dd>
      </dl>
      <div role="group" className="space-y-2" aria-label="Element weights">
        {ELEMENTS.map((e) => (
          <div key={e} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-2 text-xs">
            <span className={`el-${e}`}><Bilingual hanzi={ELEMENT_INFO[e].hanzi} english={ELEMENT_INFO[e].english} /></span>
            <span className="h-2 rounded-full bg-hairline"><span className={`el-${e} block h-2 rounded-full`} style={{ width: `${(y.weights[e] / max) * 100}%`, background: "currentColor" }} /></span>
            <span className="tabular-nums text-ink-soft">{y.weights[e].toFixed(1)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
