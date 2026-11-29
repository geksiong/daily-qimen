"use client";

import { useState } from "react";
import { cityLabel } from "@/lib/cities";
import { CitySearch } from "./CitySearch";
import { useData, type AppLocation } from "./DataProvider";
import { Button } from "./ui/form";

/** Sets settings.current_location: where "now" is evaluated (D9). */
export function LocationPicker({ onSaved }: { onSaved?(loc: AppLocation): void }) {
  const { location, locationIsSet, saveLocation } = useData();
  const [status, setStatus] = useState<string | null>(null);

  const save = async (loc: AppLocation) => {
    await saveLocation(loc);
    setStatus(`Saved: ${loc.label ?? "current position"}`);
    onSaved?.(loc);
  };

  const useDevice = () => {
    if (!("geolocation" in navigator)) { setStatus("This browser cannot share its location."); return; }
    setStatus("Asking for your position…");
    navigator.geolocation.getCurrentPosition(
      (pos) => void save({
        label: "My location",
        lat: Math.round(pos.coords.latitude * 100) / 100, // ~1 km is plenty for True Solar Time
        lng: Math.round(pos.coords.longitude * 100) / 100,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
      () => setStatus("Location permission was declined. Search for your city instead."),
      { maximumAge: 3_600_000, timeout: 15_000 },
    );
  };

  return (
    <div className="space-y-3">
      <CitySearch
        initialText={locationIsSet ? location.label ?? "" : ""}
        placeholder="Search for the city you are in"
        onPick={(c) => void save({ label: cityLabel(c), lat: c.lat, lng: c.lng, tz: c.tz })}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={useDevice}>Use my location</Button>
        <span className="text-xs text-ink-soft">Your position stays on this device and is rounded to about 1 km.</span>
      </div>
      {status ? <p aria-live="polite" className="text-sm text-ink-soft">{status}</p> : null}
    </div>
  );
}
