import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

/** What is being read, always in view, with a step back and forward (UI_UX §0.8). A null step is at the end of its range. */
export function ContextBar({ label, unit, onPrevious, onNext, children, actions }: {
  label: string; unit: string; onPrevious: (() => void) | null; onNext: (() => void) | null; children: ReactNode; actions?: ReactNode;
}) {
  const btn = "grid size-11 shrink-0 place-items-center text-ink-soft hover:text-ink disabled:opacity-30";
  return (
    <div data-topbar role="group" aria-label={label} className="sticky top-[var(--header-h,3.5rem)] z-10 -mx-4 flex items-center border-b border-hairline bg-paper-raised px-1 text-sm lg:-mx-10 lg:px-7">
      <button type="button" className={btn} aria-label={`Previous ${unit}`} disabled={!onPrevious} onClick={onPrevious ?? undefined}><ChevronLeft size={20} aria-hidden /></button>
      <p className="min-w-0 flex-1 truncate text-center" aria-live="polite">{children}</p>
      <button type="button" className={btn} aria-label={`Next ${unit}`} disabled={!onNext} onClick={onNext ?? undefined}><ChevronRight size={20} aria-hidden /></button>
      {actions}
    </div>
  );
}

export function BarAction({ onClick, children }: { onClick(): void; children: ReactNode }) {
  return <button type="button" className="min-h-11 shrink-0 px-3 underline underline-offset-2" onClick={onClick}>{children}</button>;
}
