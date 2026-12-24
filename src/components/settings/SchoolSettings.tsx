"use client";

import { GROUPS, SCHOOL_SETTINGS, type OptionLabel } from "@/content/schoolOptions";
import { updateProfile, type Profile } from "@/db/repo";
import { ELEMENTS, ELEMENT_INFO, type Element } from "@/engine/glossary";
import { DEFAULT_SCHOOL_CONFIG, changedSettings, parseSchoolConfig, resetSettings, type SchoolConfig } from "@/engine/schoolConfig";
import { configChip } from "@/lib/format";
import { useData } from "../DataProvider";
import { usePreferences } from "../PreferencesProvider";
import { Button } from "../ui/form";
import { Bilingual } from "../ui/Bilingual";
import { Zh } from "../ui/Zh";

function Tag({ status }: { status?: OptionLabel["status"] }) {
  if (!status) return null;
  return <span className="ml-1.5 rounded-sm border border-current px-1 text-[0.6rem] uppercase tracking-wide opacity-70">{status}</span>;
}

function DefaultTag({ children = "default" }: { children?: string }) {
  return <span className="ml-1.5 text-[0.65rem] opacity-70">({children})</span>;
}

const settingLabel = (key: keyof SchoolConfig) =>
  key === "use_true_solar_time" ? "True Solar Time" : SCHOOL_SETTINGS.find((s) => s.key === key)?.label ?? key;

/** Per-profile school settings (UI_UX §3b). Advisor mode shows a summary first and opens the same form on request. */
export function SchoolSettings({ profile, settingKeys, onSettingsChange }: { profile: Profile; settingKeys?: readonly (keyof SchoolConfig)[]; onSettingsChange?: () => void }) {
  const { write, profiles } = useData();
  const { mode } = usePreferences();
  const cfg = profile.schoolConfig;
  const save = (next: Partial<SchoolConfig>) => {
    onSettingsChange?.();
    return write((db) => updateProfile(db, profile.id, { schoolConfig: parseSchoolConfig({ ...cfg, ...next }) }));
  };

  // True Solar Time is shown on every settings form, so a reset covers it too.
  const formKeys = settingKeys && (["use_true_solar_time", ...settingKeys] as const);
  const changed = changedSettings(cfg, formKeys);

  const form = (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-ink-soft">Settings for <strong className="text-ink">{profile.name}</strong> · <Zh>{configChip(cfg)}</Zh></span>
        <Button variant="secondary" disabled={changed.length === 0} onClick={() => void save(resetSettings(cfg, formKeys))}>Reset to defaults</Button>
        {!settingKeys && profiles.length > 1 && (
          <Button variant="secondary" onClick={() => void write((db) => profiles.forEach((p) => updateProfile(db, p.id, { schoolConfig: cfg })))}>
            Copy to all profiles
          </Button>
        )}
      </div>

      <div className="max-w-prose space-y-1 text-sm text-ink-soft">
        <p>
          The usual choice for each setting is marked &ldquo;default&rdquo;.
          {(!settingKeys || settingKeys.includes("qimen_layout")) && " The Qimen defaults, with True Solar Time off, follow the sample charts this app was checked against. Other schools differ."}
        </p>
        <p role="status">{changed.length ? <>Changed from the default: <strong className="font-medium text-ink">{changed.map(settingLabel).join(", ")}</strong>.</> : "Everything here is at its default."}</p>
      </div>

      <div className="text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={cfg.use_true_solar_time} onChange={(e) => void save({ use_true_solar_time: e.target.checked })} />
          <span>Use True Solar Time <Zh className="text-ink-soft">真太阳时</Zh><DefaultTag>default: off</DefaultTag></span>
        </label>
        <p className="mt-1 text-xs text-ink-soft">Off uses the local clock as it was set, including any daylight saving. On corrects it to the sun at that place. Applies to every chart for this profile, so it can change the birth hour pillar.</p>
      </div>

      {GROUPS.filter((g) => !settingKeys || SCHOOL_SETTINGS.some((s) => s.group === g.id && settingKeys.includes(s.key))).map((g) => (
        <section key={g.id} className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised px-5">
          <h3 className="flex items-baseline gap-2 border-b border-hairline py-3">
            <Zh serif className="text-lg">{g.hanzi}</Zh><span className="text-sm text-ink-soft">{g.english}</span>
          </h3>
          {SCHOOL_SETTINGS.filter((s) => s.group === g.id && (!settingKeys || settingKeys.includes(s.key)) && (!("visible" in s) || !s.visible || s.visible(cfg))).map((s) => {
            const value = cfg[s.key] as string;
            return (
              <fieldset key={s.key} className="border-b border-hairline py-4 last:border-b-0">
                <legend className="float-left flex w-full items-baseline gap-2 text-sm font-medium">{s.label} <Zh className="font-normal text-ink-soft">{s.hanzi}</Zh></legend>
                <p className="clear-left pt-1 text-xs text-ink-soft">{s.help}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Object.entries(s.options as Record<string, OptionLabel>).map(([v, o]) => (
                    <label key={v} className={`cursor-pointer rounded-[var(--radius-card)] border px-3 py-1.5 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus ${
                      value === v ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft hover:text-ink"}`}>
                      <input type="radio" className="sr-only" name={s.key} checked={value === v} onChange={() => void save({ [s.key]: v } as Partial<SchoolConfig>)} />
                      {o.label}{o.hanzi ? <> <Zh>{o.hanzi}</Zh></> : null}{v === DEFAULT_SCHOOL_CONFIG[s.key] && <DefaultTag />}<Tag status={o.status} />
                    </label>
                  ))}
                </div>
                {s.key === "bazi_yong_shen_method" && value === "manual" && (
                  <ManualElements value={cfg.bazi_manual_favourable} onChange={(els) => void save({ bazi_manual_favourable: els })} />
                )}
              </fieldset>
            );
          })}
        </section>
      ))}
    </div>
  );

  if (mode === "practitioner" || settingKeys) return form;
  return (
    <div className="space-y-4 rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-5 text-sm text-ink-soft">
      <p>
        Using {changed.length === 0 ? "standard" : "custom"} settings (<Zh>{configChip(cfg)}</Zh>).
        These choose between traditional methods and can change your results. If you are not sure, leave them as they are.
      </p>
      <details>
        <summary className="cursor-pointer hover:text-ink">Change school settings</summary>
        <div className="mt-5 text-ink">{form}</div>
      </details>
    </div>
  );
}

function ManualElements({ value, onChange }: { value: Element[]; onChange(v: Element[]): void }) {
  return (
    <div className="mt-3">
      <p className="text-xs text-ink-soft">Favourable elements, in priority order (the first is primary):</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ELEMENTS.map((e) => {
          const i = value.indexOf(e);
          return (
            <button key={e} type="button" aria-pressed={i >= 0}
              onClick={() => onChange(i >= 0 ? value.filter((x) => x !== e) : [...value, e])}
              className={`el-${e} rounded-[var(--radius-card)] border px-3 py-1 text-sm ${i >= 0 ? "border-current" : "border-hairline opacity-60"}`}
              style={i >= 0 ? { background: "var(--el-bg)" } : undefined}>
              <Bilingual hanzi={ELEMENT_INFO[e].hanzi} english={ELEMENT_INFO[e].english} />{i >= 0 ? ` · ${i + 1}` : ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}
