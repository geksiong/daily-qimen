"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useData } from "./DataProvider";
import { LocationPicker } from "./LocationPicker";
import { usePreferences } from "./PreferencesProvider";
import { ProfileForm } from "./ProfileForm";
import { Seal } from "./ui/Seal";
import { Zh } from "./ui/Zh";
import { Button, Segmented } from "./ui/form";

const STEPS = [
  { hanzi: "须知", english: "Before you begin" },
  { hanzi: "命盘", english: "Your birth details" },
  { hanzi: "所在", english: "Where you are now" },
  { hanzi: "模式", english: "How much detail" },
] as const;

/** First-run flow (UI_UX §3a): disclaimer → profile → current location → mode. */
export function Onboarding() {
  const router = useRouter();
  const { client, setActiveProfileId, profiles } = useData();
  const { mode, setMode } = usePreferences();
  const [step, setStep] = useState(0);
  const s = STEPS[step]!;

  return (
    <div className="ink-settle mx-auto max-w-xl">
      <div className="mb-10 flex items-center gap-4">
        <Seal text="奇" label="Daily Qimen" size="lg" />
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-faint">Step {step + 1} of {STEPS.length}</p>
          <h1 className="mt-1 flex items-baseline gap-3">
            <Zh serif className="text-3xl font-semibold tracking-[0.12em]">{s.hanzi}</Zh>
            <span className="text-lg text-ink-soft">{s.english}</span>
          </h1>
        </div>
      </div>
      <ol aria-hidden className="mb-10 grid grid-cols-4 gap-2">
        {STEPS.map((_, i) => <li key={i} className={`h-0.5 ${i <= step ? "bg-ink" : "bg-hairline"}`} />)}
      </ol>

      {step === 0 && (
        <div className="space-y-5 text-ink-soft">
          <p className="text-ink">
            Daily Qimen combines BaZi, the Tong Shu almanac and Qimen Dunjia into one daily guide. Every calculation runs on this device and
            your data never leaves it unless you export it.
          </p>
          <p>
            For reflection and entertainment. It is not medical, legal or financial advice. Some methods are still being verified against
            classical references, and every school choice can be changed in Settings.
          </p>
          {profiles.length > 0 && <p className="text-sm">You already have {profiles.length} profile{profiles.length > 1 ? "s" : ""}; this adds another.</p>}
          <Button onClick={() => setStep(1)}>I understand, continue</Button>
        </div>
      )}

      {step === 1 && (
        <ProfileForm
          submitLabel="Save and continue"
          onSaved={(p) => {
            setActiveProfileId(p.id);
            void client?.requestPersistence();
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <div className="space-y-6">
          <p className="text-ink-soft">
            Today&rsquo;s hours are worked out for where you are, using your local clock. You can change the place, or turn on True Solar Time, any time in Settings.
          </p>
          <LocationPicker />
          <div className="flex gap-3">
            <Button onClick={() => setStep(3)}>Continue</Button>
            <Button variant="ghost" onClick={() => setStep(3)}>Skip for now</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <Segmented
            name="Display mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "advisor", label: <>Advisor <Zh>简</Zh></> },
              { value: "practitioner", label: <>Practitioner <Zh>详</Zh></> },
            ]}
          />
          <p className="text-sm text-ink-soft">
            {mode === "advisor"
              ? "Plain-English guidance with Chinese terms alongside. Good if you are new to these systems."
              : "Chinese terms first, the full Qimen plate and every school setting. For students and practitioners."}
          </p>
          <Button onClick={() => router.push("/")}>Go to today <Zh>今日</Zh></Button>
        </div>
      )}
    </div>
  );
}
