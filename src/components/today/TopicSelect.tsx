import { INTENTS, INTENT_INFO, type Intent } from "@/engine/intents";

/** Sets the focus topic for the page. */
export function TopicSelect({ intent, onSelect, label }: { intent: Intent; onSelect(i: Intent): void; label: string }) {
  return (
    <label className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
      <span>{label}</span>
      <select value={intent} onChange={(e) => onSelect(e.target.value as Intent)}
        className="min-w-0 max-w-full rounded-[var(--radius-card)] border border-ink-faint bg-paper-raised px-3 py-2 text-base font-medium">
        {INTENTS.map((i) => <option key={i} value={i}>{INTENT_INFO[i].label} · {INTENT_INFO[i].hanzi}</option>)}
      </select>
    </label>
  );
}
