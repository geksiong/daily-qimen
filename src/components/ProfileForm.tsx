"use client";

import { useMemo, useState } from "react";
import { createProfile, updateProfile, validateProfile, type Profile, type ProfileInput } from "@/db/repo";
import { computeNatal } from "@/engine/natal";
import { DEFAULT_SCHOOL_CONFIG } from "@/engine/schoolConfig";
import { cityLabel } from "@/lib/cities";
import { formatOffsetBadge } from "@/lib/format";
import { CitySearch } from "./CitySearch";
import { useData } from "./DataProvider";
import { Button, Field, Segmented, inputClass } from "./ui/form";
import { Zh } from "./ui/Zh";

const ZONES: string[] = (() => {
  try { return Intl.supportedValuesOf("timeZone"); } catch { return [Intl.DateTimeFormat().resolvedOptions().timeZone]; }
})();

const blank = (): ProfileInput => ({
  name: "", birthDate: "", birthTime: "", birthTz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  birthCity: null, birthLat: null, birthLng: null, luckDirectionBasis: "M", schoolConfig: DEFAULT_SCHOOL_CONFIG,
});

export function ProfileForm({ initial, onSaved, submitLabel = "Save profile" }: {
  initial?: Profile; onSaved(p: Profile): void; submitLabel?: string;
}) {
  const { write } = useData();
  const [v, setV] = useState<ProfileInput>(() => (initial ? { ...initial } : blank()));
  const [timeUnknown, setTimeUnknown] = useState(initial ? initial.birthTime === null : false);
  const [manual, setManual] = useState(initial ? initial.birthCity === null && initial.birthLat !== null : false);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const input: ProfileInput = { ...v, birthTime: timeUnknown ? null : v.birthTime || null };
  const set = <K extends keyof ProfileInput>(k: K, val: ProfileInput[K]) => setV((p) => ({ ...p, [k]: val }));

  // Live preview of the pillars so people can sanity-check what they entered.
  const preview = useMemo(() => {
    if (validateProfile(input).length || (!timeUnknown && !input.birthTime)) return null;
    try {
      return computeNatal({ date: input.birthDate, time: input.birthTime, zone: input.birthTz, longitude: input.birthLng, luckDirectionBasis: input.luckDirectionBasis }, input.schoolConfig);
    } catch { return null; }
  }, [input.birthDate, input.birthTime, input.birthTz, input.birthLng, input.luckDirectionBasis, timeUnknown]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    const errs = validateProfile(input);
    if (!timeUnknown && !input.birthTime) errs.push("Enter a birth time, or tick “I don’t know”.");
    setErrors(errs);
    if (errs.length) return;
    setSaving(true);
    try {
      const saved = await write((db) => (initial ? updateProfile(db, initial.id, input) : createProfile(db, input)));
      onSaved(saved);
    } catch (e) {
      setErrors([e instanceof Error ? e.message : String(e)]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); void submit(); }} noValidate>
      <Field label="Name" hanzi="姓名" htmlFor="pf-name" help="Only stored on this device.">
        <input id="pf-name" className={inputClass} value={v.name} onChange={(e) => set("name", e.target.value)} autoComplete="off" />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Birth date" hanzi="出生日期" htmlFor="pf-date">
          <input id="pf-date" type="date" className={inputClass} value={v.birthDate} onChange={(e) => set("birthDate", e.target.value)} />
        </Field>
        <Field label="Birth time" hanzi="出生时间" htmlFor="pf-time" help="Local clock time where you were born.">
          <input id="pf-time" type="time" className={inputClass} disabled={timeUnknown} value={timeUnknown ? "" : v.birthTime ?? ""} onChange={(e) => set("birthTime", e.target.value)} />
          <label className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={timeUnknown} onChange={(e) => setTimeUnknown(e.target.checked)} /> I don&rsquo;t know my birth time
          </label>
        </Field>
      </div>

      <Field
        label="Birthplace" hanzi="出生地" htmlFor="pf-city"
        help={manual ? "Coordinates in decimal degrees; east and north are positive." : "Sets the time zone, and the longitude for True Solar Time if you turn it on in Settings."}
      >
        {manual ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <input aria-label="Latitude" className={inputClass} inputMode="decimal" placeholder="Latitude" value={v.birthLat ?? ""}
              onChange={(e) => set("birthLat", e.target.value === "" ? null : Number(e.target.value))} />
            <input aria-label="Longitude" className={inputClass} inputMode="decimal" placeholder="Longitude" value={v.birthLng ?? ""}
              onChange={(e) => set("birthLng", e.target.value === "" ? null : Number(e.target.value))} />
            <select aria-label="Time zone" className={inputClass} value={v.birthTz} onChange={(e) => set("birthTz", e.target.value)}>
              {ZONES.map((z) => <option key={z}>{z}</option>)}
            </select>
          </div>
        ) : (
          <CitySearch
            id="pf-city"
            initialText={v.birthCity ?? ""}
            onPick={(c) => setV((p) => ({ ...p, birthCity: cityLabel(c), birthLat: c.lat, birthLng: c.lng, birthTz: c.tz }))}
          />
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
          {!manual && v.birthCity ? <span>{v.birthTz} · {v.birthLat}, {v.birthLng}</span> : null}
          <button type="button" className="underline underline-offset-2 hover:text-ink" onClick={() => { setManual(!manual); if (!manual) set("birthCity", null); }}>
            {manual ? "Search for a city instead" : "Enter coordinates manually"}
          </button>
          {(v.birthLat !== null || v.birthCity) && (
            <button type="button" className="underline underline-offset-2 hover:text-ink" onClick={() => setV((p) => ({ ...p, birthCity: null, birthLat: null, birthLng: null }))}>
              I don&rsquo;t know my birthplace
            </button>
          )}
        </div>
      </Field>

      <Field label="Luck cycle direction" hanzi="大运顺逆" help="Classical BaZi runs luck pillars forward or backward using a male/female rule, and uses the same rule to read partner and children. Choose the calculation you want.">
        <Segmented name="Luck cycle direction" value={v.luckDirectionBasis} onChange={(x) => set("luckDirectionBasis", x)}
          options={[{ value: "M", label: "Male calculation 男命" }, { value: "F", label: "Female calculation 女命" }]} />
      </Field>

      {preview && (
        <div className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-4 text-sm" aria-live="polite">
          <p className="text-ink-soft">Your pillars (year · month · day · hour)</p>
          <p className="mt-1 text-2xl tracking-[0.15em]">
            <Zh serif>{[preview.pillars.year, preview.pillars.month, preview.pillars.day].map((p) => p.hanzi).join(" ")} {preview.pillars.hour?.hanzi ?? "··"}</Zh>
          </p>
          <p className="mt-1 text-xs text-ink-faint">
            {preview.tstApplied ? `True Solar Time ${formatOffsetBadge(preview.tstOffsetMinutes)} from the clock.` : input.schoolConfig.use_true_solar_time ? "True Solar Time not applied (no birthplace or birth time)." : "Uses clock time. True Solar Time is off in Settings."}
            {preview.shiftedFromGap ? " That clock time did not exist (daylight-saving change); it was moved forward." : ""}
          </p>
        </div>
      )}

      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 text-sm text-[var(--fire-fg)]">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
      )}

      <Button type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</Button>
    </form>
  );
}
