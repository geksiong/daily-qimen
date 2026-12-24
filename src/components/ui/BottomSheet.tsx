"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

const BTN = "grid size-11 place-items-center text-ink-soft hover:text-ink";

/**
 * Detail for whatever was just tapped, on stacked layouts (UI_UX §0.8). Not modal: the page above stays usable, so one can tap
 * from item to item and compare. Sits above the tab bar.
 */
export function BottomSheet({ label, itemName, onPrevious, onNext, onClose, children }: {
  label: string; itemName: string; onPrevious(): void; onNext(): void; onClose(): void; children: ReactNode;
}) {
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [label]);
  return (
    <>
      {/* Room to scroll the end of the page clear of the sheet. */}
      <div aria-hidden className="h-[45dvh]" />
      <section data-sheet aria-label={label} className="mb-0! fixed inset-x-0 bottom-[calc(var(--tabbar-h,0px))] z-10 flex max-h-[45dvh] flex-col border-t border-ink-faint bg-paper-raised shadow-[0_-8px_24px_rgb(0_0_0/0.12)] lg:left-52">
        <div className="flex items-center justify-between border-b border-hairline px-1">
          <div className="flex">
            <button type="button" className={BTN} aria-label={`Previous ${itemName}`} onClick={onPrevious}><ChevronLeft size={20} aria-hidden /></button>
            <button type="button" className={BTN} aria-label={`Next ${itemName}`} onClick={onNext}><ChevronRight size={20} aria-hidden /></button>
          </div>
          <span aria-hidden className="text-xs text-ink-soft">{label}</span>
          <button type="button" className={BTN} aria-label="Close details" onClick={onClose}><X size={20} aria-hidden /></button>
        </div>
        <div ref={body} className="overflow-y-auto overscroll-contain px-4 py-3">{children}</div>
      </section>
    </>
  );
}

/** Scrolls just enough that a tapped item is not left behind the sheet or the bars at the top. */
export function keepInView(el: Element | null | undefined, frames = 10) {
  requestAnimationFrame(() => {
    const sheet = document.querySelector("[data-sheet]");
    // The first tap may get here before the sheet has been drawn.
    if (el && !sheet && frames > 0) return keepInView(el, frames - 1);
    if (!el || !sheet) return;
    const box = el.getBoundingClientRect(), floor = sheet.getBoundingClientRect().top - 8;
    // Where the bars end once stuck; one may still be further down the page.
    const ceiling = [...document.querySelectorAll<HTMLElement>("[data-topbar]")].reduce((sum, x) => sum + x.offsetHeight, 8);
    const by = box.top < ceiling || box.height > floor - ceiling ? box.top - ceiling : box.bottom > floor ? box.bottom - floor : 0;
    if (by) window.scrollBy({ top: by, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
}
