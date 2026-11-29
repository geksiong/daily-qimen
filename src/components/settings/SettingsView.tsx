"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { getSetting, setSetting } from "@/db/repo";
import { useData } from "../DataProvider";
import { DisplaySettings } from "../DisplaySettings";
import { LocationPicker } from "../LocationPicker";
import { Segmented } from "../ui/form";
import { Zh } from "../ui/Zh";
import { ProfilesSection } from "./ProfilesSection";
import { SchoolSettings } from "./SchoolSettings";

function Section({ hanzi, english, children }: { hanzi: string; english: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-baseline gap-2">
        <Zh serif className="text-xl">{hanzi}</Zh><span className="text-sm text-ink-soft">{english}</span>
      </h2>
      {children}
    </section>
  );
}

export function SettingsView() {
  const { status, activeProfile, location, locationIsSet, client, write } = useData();
  const dayStart = (client ? client.read((db) => getSetting<"zi_2300" | "midnight">(db, "scrubber_day_start")) : null) ?? "zi_2300";

  if (status !== "ready") return <p className="text-sm text-ink-soft">Loading…</p>;
  return (
    <div className="space-y-12">
      <Section hanzi="档案" english="Profiles"><ProfilesSection /></Section>

      <Section hanzi="所在" english="Current location">
        <p className="text-sm text-ink-soft">
          {locationIsSet ? <>Hours are worked out for <strong className="text-ink">{location.label}</strong> ({location.tz}).</> : <>Not set: using this device&rsquo;s time zone ({location.tz}) without True Solar Time.</>}
        </p>
        <LocationPicker />
      </Section>

      <Section hanzi="流派" english="School settings">
        <p className="text-sm text-ink-soft">Not sure what these mean? Each option is explained in <Link href="/learn/" className="underline underline-offset-2">Learn</Link>.</p>
        {activeProfile ? <SchoolSettings profile={activeProfile} /> : <p className="text-sm text-ink-soft">Create a profile first.</p>}
      </Section>

      <Section hanzi="显示" english="Display">
        <DisplaySettings />
        <div className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised px-5 py-5">
          <p className="text-sm font-medium">Timeline day starts <Zh className="font-normal text-ink-soft">日界</Zh></p>
          <p className="mt-1 text-sm text-ink-soft">The two-hour timeline can start with Zi at 23:00 the night before, or at midnight with Zi split in two.</p>
          <div className="mt-3">
            <Segmented name="Timeline day starts" value={dayStart}
              onChange={(v) => void write((db) => setSetting(db, "scrubber_day_start", v))}
              options={[{ value: "zi_2300", label: <>23:00 <Zh>子初</Zh></> }, { value: "midnight", label: <>Midnight <Zh>零点</Zh></> }]} />
          </div>
        </div>
      </Section>

      <Section hanzi="关于" english="About">
        <div className="space-y-2 text-sm text-ink-soft">
          <p>For reflection and entertainment. Not medical, legal or financial advice. Everything is calculated and stored on this device.</p>
          <p>
            Storage: {client?.persistent ? "saved in this browser" : "not available in this browser window; data will be lost when it closes"}.
            Back up from the <Link href="/journal/" className="underline underline-offset-2">Journal</Link>.
          </p>
          <p>
            Calendar calculations by <a className="underline underline-offset-2" href="https://github.com/6tail/tyme4ts" rel="noreferrer">tyme4ts</a> (MIT).
            City data from <a className="underline underline-offset-2" href="https://www.geonames.org" rel="noreferrer">GeoNames</a>, licensed under{" "}
            <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a>.
          </p>
        </div>
      </Section>
    </div>
  );
}
