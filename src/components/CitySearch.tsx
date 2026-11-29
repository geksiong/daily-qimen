"use client";

import { useEffect, useId, useState } from "react";
import { cityLabel, loadCities, searchCities, type City, type CityIndex } from "@/lib/cities";
import { inputClass } from "./ui/form";

/** Accessible combobox over the bundled city list (ARIA 1.2 combobox pattern). */
export function CitySearch({ id, initialText = "", onPick, placeholder = "Search for a city" }: {
  id?: string; initialText?: string; onPick(c: City): void; placeholder?: string;
}) {
  const listId = useId();
  const [index, setIndex] = useState<CityIndex | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [text, setText] = useState(initialText);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const ensureLoaded = () => {
    if (index || loadError) return;
    loadCities().then(setIndex).catch((e: Error) => setLoadError(e.message));
  };
  useEffect(() => { setText(initialText); }, [initialText]); // eslint-disable-line react-hooks/set-state-in-effect -- sync external value

  const results = index && open ? searchCities(index, text) : [];
  const pick = (c: City) => {
    setText(cityLabel(c));
    setOpen(false);
    onPick(c);
  };

  return (
    <div className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className={inputClass}
        placeholder={index || loadError ? placeholder : "Loading cities…"}
        value={text}
        onFocus={ensureLoaded}
        onChange={(e) => { setText(e.target.value); setOpen(true); setActive(0); ensureLoaded(); }}
        onKeyDown={(e) => {
          if (!results.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter") { e.preventDefault(); pick(results[active]!); }
          else if (e.key === "Escape") setOpen(false);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {loadError ? <p className="mt-1 text-xs text-ink-soft">City list unavailable ({loadError}). Enter coordinates manually instead.</p> : null}
      {results.length > 0 && (
        <ul id={listId} role="listbox" className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-[var(--radius-card)] border border-hairline bg-paper-raised py-1 text-sm shadow-sm">
          {results.map((c, i) => (
            <li
              key={`${c.name}-${c.lat}-${c.lng}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(c); }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3 py-2 ${i === active ? "bg-hairline/60" : ""}`}
            >
              <span className="text-ink">{c.name}</span>
              <span className="text-ink-soft">{c.region && c.region !== c.name ? `, ${c.region}` : ""}, {c.country}</span>
              <span className="ml-2 text-xs text-ink-faint">{c.tz}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
