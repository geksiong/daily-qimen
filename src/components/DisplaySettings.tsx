"use client";

import { usePreferences, type ChineseLabels, type Theme } from "./PreferencesProvider";
import { Term } from "./ui/Term";
import { Zh } from "./ui/Zh";

function Choice<T extends string>({
  legend, hanzi, help, value, options, onChange,
}: {
  legend: string;
  hanzi: string;
  help: string;
  value: T;
  options: { value: T; label: string }[];
  onChange(v: T): void;
}) {
  return (
    <fieldset className="border-b border-hairline py-5 last:border-b-0">
      <legend className="float-left flex w-full items-baseline gap-2 text-sm font-medium">
        {legend} <Zh className="font-normal text-ink-soft">{hanzi}</Zh>
      </legend>
      <p className="clear-left pt-1 text-sm text-ink-soft">{help}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded-[var(--radius-card)] border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus ${
              value === o.value ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft hover:text-ink"
            }`}
          >
            <input type="radio" className="sr-only" name={legend} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function DisplaySettings() {
  const { theme, setTheme, chineseLabels, setChineseLabels, mode } = usePreferences();

  return (
    <section>
      <div className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised px-5">
        <Choice<Theme>
          legend="Theme" hanzi="主题" help="Paper (light) or ink (dark). System follows your device."
          value={theme} onChange={setTheme}
          options={[{ value: "system", label: "System" }, { value: "light", label: "Paper 宣纸" }, { value: "dark", label: "Ink 墨" }]}
        />
        <Choice<ChineseLabels>
          legend="Chinese labels" hanzi="中文标注" help="In Practitioner mode, show pinyin after each Chinese term, or hanzi only for fluent readers."
          value={chineseLabels} onChange={setChineseLabels}
          options={[{ value: "with_pinyin", label: "Hanzi + pinyin" }, { value: "hanzi_only", label: "Hanzi only" }]}
        />
        <div className="py-5 text-sm text-ink-soft">
          Preview ({mode === "advisor" ? "Advisor" : "Practitioner"} mode): <Term id="kai" className="text-ink" /> ·{" "}
          <Term id="cheng" className="text-ink" /> · <Term id="zheng_guan" className="text-ink" />
        </div>
      </div>
    </section>
  );
}
