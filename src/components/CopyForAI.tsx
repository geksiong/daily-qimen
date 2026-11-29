"use client";

import { Copy } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { buildPayload, buildPrompt, type ExportScreen } from "@/engine/aiExporter";
import type { Intent } from "@/engine/intents";
import { computeNatal } from "@/engine/natal";
import { useData } from "./DataProvider";
import { Button } from "./ui/form";
import { Zh } from "./ui/Zh";

/** "Copy prompt for AI" button + dialog (UI_UX §4.1): preview, redact name (on), include birth data (off). */
export function CopyForAI({ screen, intent, question: initialQuestion = "", payload, tstOffsetMinutes }: {
  screen: ExportScreen; intent: Intent; question?: string; payload: Record<string, unknown>; tstOffsetMinutes?: number;
}) {
  const { activeProfile, location } = useData();
  const dialog = useRef<HTMLDialogElement>(null);
  const [question, setQuestion] = useState(initialQuestion);
  const [redactName, setRedactName] = useState(true);
  const [includeBirth, setIncludeBirth] = useState(false);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const [open, setOpen] = useState(false);

  const text = useMemo(() => {
    if (!open || !activeProfile) return "";
    const natal = computeNatal({
      date: activeProfile.birthDate, time: activeProfile.birthTime, zone: activeProfile.birthTz,
      longitude: activeProfile.birthLng, luckDirectionBasis: activeProfile.luckDirectionBasis,
    }, activeProfile.schoolConfig);
    const p = buildPayload({
      screen, intent, generatedAtUtc: new Date().toISOString(), config: activeProfile.schoolConfig,
      location: { city: location.label, tz: location.tz, tstOffsetMinutes },
      profile: {
        name: activeProfile.name,
        birth: { date: activeProfile.birthDate, time: activeProfile.birthTime, tz: activeProfile.birthTz, lat: activeProfile.birthLat, lng: activeProfile.birthLng },
        natal,
      },
      extra: payload,
    }, { redactName, includeBirthData: includeBirth });
    return buildPrompt(question, p);
  }, [open, activeProfile, screen, intent, location.label, location.tz, tstOffsetMinutes, payload, redactName, includeBirth, question]);

  if (!activeProfile) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("done");
    } catch {
      setCopied("failed"); // e.g. insecure context; the preview stays selectable
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => { setQuestion(initialQuestion); setCopied("idle"); setOpen(true); dialog.current?.showModal(); }}>
        <Copy aria-hidden className="h-4 w-4" strokeWidth={1.5} /> Copy for AI
      </Button>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        aria-labelledby="ai-title"
        className="m-auto w-[min(48rem,calc(100vw-2rem))] rounded-[var(--radius-card)] border border-hairline bg-paper p-0 text-ink backdrop:bg-black/40"
      >
        <div className="space-y-4 p-5">
          <h2 id="ai-title" className="flex items-baseline gap-2 text-lg font-medium">Copy prompt for AI <Zh className="text-sm text-ink-soft">导出给AI</Zh></h2>
          <p className="text-sm text-ink-soft">
            The copied text includes chart data derived from your birth details. Paste it into the AI assistant of your choice; nothing is sent from this app.
          </p>
          <label className="block text-sm">
            <span className="font-medium">Your question</span>
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={2}
              className="mt-1 w-full rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-2 text-sm" />
          </label>
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={redactName} onChange={(e) => setRedactName(e.target.checked)} /> Redact name</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={includeBirth} onChange={(e) => setIncludeBirth(e.target.checked)} /> Include raw birth date, time and place</label>
          </div>
          <textarea readOnly value={text} aria-label="Prompt preview" rows={14}
            className="w-full rounded-[var(--radius-card)] border border-hairline bg-paper-raised p-3 font-mono text-xs" onFocus={(e) => e.currentTarget.select()} />
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => void copy()}>{copied === "done" ? "Copied" : "Copy to clipboard"}</Button>
            <Button variant="ghost" onClick={() => dialog.current?.close()}>Close</Button>
            {copied === "failed" && <span className="text-sm text-ink-soft">Clipboard unavailable here. Select the preview and copy it manually.</span>}
          </div>
        </div>
      </dialog>
    </>
  );
}
