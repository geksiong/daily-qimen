/// <reference lib="webworker" />
/**
 * Runs the date finder off the main thread (~1,080 Qimen charts for 90 days; ARCHITECTURE §1a).
 * Usage: new Worker(new URL("../workers/dateFinder.worker.ts", import.meta.url), { type: "module" })
 */
import { findDates, type FindDatesInput, type FindDatesResult } from "@/engine/dateFinder";

export type DateFinderRequest = { id: number; input: Omit<FindDatesInput, "onProgress"> };
export type DateFinderMessage =
  | { id: number; kind: "progress"; done: number; total: number }
  | { id: number; kind: "result"; result: FindDatesResult }
  | { id: number; kind: "error"; message: string };

declare const self: DedicatedWorkerGlobalScope;

self.onmessage = (e: MessageEvent<DateFinderRequest>) => {
  const { id, input } = e.data;
  const post = (m: DateFinderMessage) => self.postMessage(m);
  try {
    const result = findDates({ ...input, onProgress: (done, total) => post({ id, kind: "progress", done, total }) });
    post({ id, kind: "result", result });
  } catch (err) {
    post({ id, kind: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
