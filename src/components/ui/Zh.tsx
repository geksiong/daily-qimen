import type { ComponentPropsWithoutRef } from "react";

/**
 * Wraps a Chinese run so fonts, line-breaking and screen readers treat it as Simplified Chinese (UI §0.4).
 * Short runs (terms like 日主, 真太阳时) never break between characters; long runs (e.g. 宜/忌 lists) wrap normally.
 */
export function Zh({ serif = false, className = "", children, ...rest }: ComponentPropsWithoutRef<"span"> & { serif?: boolean }) {
  const short = typeof children === "string" && [...children].length <= 6;
  return (
    <span lang="zh-Hans" className={`${serif ? "font-zh-serif" : "font-zh"} ${short ? "whitespace-nowrap" : ""} ${className}`} {...rest}>
      {children}
    </span>
  );
}
