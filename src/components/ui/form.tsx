import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Zh } from "./Zh";

export const inputClass =
  "w-full rounded-[var(--radius-card)] border border-hairline bg-paper-raised px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-ink-faint disabled:opacity-50";

export function Field({ label, hanzi, help, error, htmlFor, children }: {
  label: string; hanzi?: string; help?: ReactNode; error?: string | null; htmlFor?: string; children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="flex items-baseline gap-2 text-sm font-medium">
        {label} {hanzi ? <Zh className="font-normal text-ink-soft">{hanzi}</Zh> : null}
      </label>
      {children}
      {help ? <p className="text-xs text-ink-soft">{help}</p> : null}
      {error ? <p role="alert" className="text-xs text-[var(--fire-fg)]">{error}</p> : null}
    </div>
  );
}

export function Button({ variant = "primary", className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const v = {
    primary: "bg-ink text-paper hover:opacity-90",
    secondary: "border border-hairline text-ink hover:border-ink-faint",
    ghost: "text-ink-soft hover:text-ink",
  }[variant];
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-card)] px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${v} ${className}`}
      {...rest}
    />
  );
}

export function Segmented<T extends string>({ name, value, options, onChange }: {
  name: string; value: T; options: { value: T; label: ReactNode }[]; onChange(v: T): void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label
          key={o.value}
          className={`cursor-pointer rounded-[var(--radius-card)] border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus ${
            value === o.value ? "border-ink bg-ink text-paper" : "border-hairline text-ink-soft hover:text-ink"
          }`}
        >
          <input type="radio" className="sr-only" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          {o.label}
        </label>
      ))}
    </div>
  );
}
