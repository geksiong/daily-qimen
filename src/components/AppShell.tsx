"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { NAV_LABELS } from "@/content/navLabels";
import { useData } from "./DataProvider";
import { usePreferences } from "./PreferencesProvider";
import { Seal } from "./ui/Seal";
import { Zh } from "./ui/Zh";

const NAV = [
  { href: "/", label: NAV_LABELS.nav_today },
  { href: "/bazi/", label: NAV_LABELS.nav_bazi },
  { href: "/qimen/", label: NAV_LABELS.nav_qimen },
  { href: "/date-finder/", label: NAV_LABELS.nav_dates },
  { href: "/journal/", label: NAV_LABELS.nav_journal },
  { href: "/bone-weight/", label: { hanzi: "称骨", english: "Bone Weight" } },
  { href: "/learn/", label: NAV_LABELS.nav_learn },
  { href: "/settings/", label: NAV_LABELS.nav_settings },
] as const;
const MOBILE_PRIMARY = NAV.slice(0, 4);
const MOBILE_MORE = NAV.slice(4);

function isActive(pathname: string, href: string): boolean {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return href === "/" ? p === "/" : p.startsWith(href);
}

function ModeToggle() {
  const { mode, setMode } = usePreferences();
  const opt = (m: "advisor" | "practitioner", en: string, zh: string) => (
    <button
      type="button"
      onClick={() => setMode(m)}
      aria-pressed={mode === m}
      aria-label={`${en} mode`}
      title={`${en} mode`}
      className={`whitespace-nowrap px-3 py-1 text-xs transition-colors ${mode === m ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}
    >
      <span className="hidden sm:inline">{en} </span>
      <Zh className="sm:ml-0.5 sm:opacity-80">{zh}</Zh>
    </button>
  );
  return (
    <div role="group" aria-label="Display mode" className="flex overflow-hidden rounded-[var(--radius-card)] border border-hairline">
      {opt("advisor", "Advisor", "简")}
      {opt("practitioner", "Practitioner", "详")}
    </div>
  );
}

function ProfileSwitcher() {
  const { profiles, activeProfile, setActiveProfileId } = useData();
  if (profiles.length < 2 || !activeProfile) return null;
  return (
    <select
      aria-label="Active profile"
      value={activeProfile.id}
      onChange={(e) => setActiveProfileId(e.target.value)}
      className="max-w-36 truncate rounded-[var(--radius-card)] border border-hairline bg-paper-raised px-2 py-1 text-xs"
    >
      {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = usePreferences();
  const options = [
    { value: "system", label: "System", Icon: Monitor },
    { value: "light", label: "Light", Icon: Sun },
    { value: "dark", label: "Dark", Icon: Moon },
  ] as const;
  return (
    <div role="group" aria-label="Theme" className="flex overflow-hidden rounded-[var(--radius-card)] border border-hairline">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => setTheme(value)}
          aria-label={`${label} theme`}
          aria-pressed={theme === value}
          title={`${label} theme`}
          className={`flex items-center gap-1.5 px-2 py-1 text-xs transition-colors ${theme === value ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}
        >
          <Icon size={16} aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = MOBILE_MORE.some(({ href }) => isActive(pathname, href));

  useEffect(() => {
    if (!moreOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMoreOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [moreOpen]);

  // Sticky bars and sheets sit against these. The header wraps on narrow screens, so its height is measured.
  const headerRef = useRef<HTMLElement>(null), tabsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = document.documentElement.style;
    const measure = () => {
      root.setProperty("--header-h", `${headerRef.current?.offsetHeight ?? 0}px`);
      root.setProperty("--tabbar-h", `${tabsRef.current?.offsetHeight ?? 0}px`);
    };
    const observer = new ResizeObserver(measure);
    for (const el of [headerRef.current, tabsRef.current]) if (el) observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
      {/* Sidebar ≥1024px */}
      <aside className="hidden border-r border-hairline lg:flex lg:flex-col lg:gap-10 lg:px-6 lg:py-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Daily Qimen, home">
          <Seal text="奇" label="Daily Qimen" size="md" />
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-wide">Daily Qimen</span>
            <Zh className="block text-xs tracking-[0.2em] text-ink-soft">每日奇门</Zh>
          </span>
        </Link>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {NAV.map(({ href, label }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-baseline gap-3 border-l-2 py-2 pl-3 transition-colors ${
                  active ? "border-cinnabar text-ink" : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                <Zh serif className="text-lg">{label.hanzi}</Zh>
                <span className="text-sm">{label.english}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header ref={headerRef} data-topbar className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-paper/95 px-4 py-3 backdrop-blur lg:px-10">
          <Link href="/" className="flex items-center gap-2 lg:hidden" aria-label="Daily Qimen, home">
            <Seal text="奇" label="Daily Qimen" size="sm" />
            <span className="text-sm font-semibold">Daily Qimen</span>
          </Link>
          <span className="hidden lg:block" />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <ProfileSwitcher />
            <ModeToggle />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-8 lg:px-10 lg:pb-16">{children}</main>

        <footer className="hidden px-10 pb-8 text-xs text-ink-faint lg:block">
          For reflection and entertainment. Not medical, legal or financial advice.
        </footer>
      </div>

      {moreOpen && <button type="button" aria-label="Close More menu" onClick={() => setMoreOpen(false)} className="fixed inset-0 z-20 bg-black/35 lg:hidden" />}

      {/* Four primary destinations and a menu for the rest, below 1024px. */}
      <nav
        ref={tabsRef}
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-hairline bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {MOBILE_PRIMARY.map(({ href, label }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMoreOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 ${active ? "text-ink" : "text-ink-faint"}`}
            >
              {active && <span aria-hidden className="absolute top-0 h-0.5 w-8 bg-cinnabar" />}
              <Zh serif className="text-base leading-none">{label.hanzi}</Zh>
              <span className="text-[0.65rem]">{label.english}</span>
            </Link>
          );
        })}
        <button type="button" aria-expanded={moreOpen} aria-controls="mobile-more-navigation" onClick={() => setMoreOpen((open) => !open)}
          className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 ${moreOpen || moreActive ? "text-ink" : "text-ink-faint"}`}>
          {(moreOpen || moreActive) && <span aria-hidden className="absolute top-0 h-0.5 w-8 bg-cinnabar" />}
          <Zh serif className="text-base leading-none">更多</Zh>
          <span className="text-[0.65rem]">More</span>
        </button>
        <div id="mobile-more-navigation" className={`${moreOpen ? "absolute" : "hidden"} inset-x-0 bottom-full max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-t-[var(--radius-card)] border-t border-hairline bg-paper-raised p-4 shadow-lg`}>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-ink-faint">More destinations</p>
          <div className="grid gap-1 sm:grid-cols-2">
            {MOBILE_MORE.map(({ href, label }) => {
              const active = isActive(pathname, href);
              return <Link key={href} href={href} onClick={() => setMoreOpen(false)} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-[var(--radius-card)] border-l-2 px-3 py-3 ${active ? "border-cinnabar bg-paper text-ink" : "border-transparent text-ink-soft hover:bg-paper hover:text-ink"}`}>
                <Zh serif className="text-lg">{label.hanzi}</Zh><span className="text-sm">{label.english}</span>
              </Link>;
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
