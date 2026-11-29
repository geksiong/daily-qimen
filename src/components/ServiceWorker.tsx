"use client";

import { useEffect } from "react";

/** Registers public/sw.js in production builds only (dev reloads must never be served from cache). */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {
      /* offline support is an enhancement; the app works without it */
    });
  }, []);
  return null;
}
