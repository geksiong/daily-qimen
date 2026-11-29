import type { ComponentPropsWithoutRef } from "react";

/** Wraps a Chinese run so fonts, line-breaking and screen readers treat it as Simplified Chinese (UI §0.4). */
export function Zh({ serif = false, className = "", ...rest }: ComponentPropsWithoutRef<"span"> & { serif?: boolean }) {
  return <span lang="zh-Hans" className={`${serif ? "font-zh-serif" : "font-zh"} ${className}`} {...rest} />;
}
