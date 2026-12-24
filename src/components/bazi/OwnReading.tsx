"use client";

import { useState } from "react";
import { getSetting, setSetting } from "@/db/repo";
import { useData } from "../DataProvider";
import { Button, inputClass } from "../ui/form";
import { Zh } from "../ui/Zh";

/** 自断: the practitioner's own reading, kept with the profile. Give it a `key` that changes with `settingKey`. */
export function OwnReading({ settingKey, id, label }: { settingKey: string; id: string; label: string }) {
  const { client, write } = useData();
  const [saved, setSaved] = useState(() => client?.read((db) => getSetting<string>(db, settingKey)) ?? "");
  const [text, setText] = useState(saved);
  const save = async () => { await write((db) => setSetting(db, settingKey, text.trim())); setSaved(text.trim()); };
  return (
    <section aria-labelledby="own-reading" className="space-y-3">
      <h2 id="own-reading"><label htmlFor={id} className="flex items-baseline gap-2"><Zh serif className="text-xl">自断</Zh><span className="text-sm text-ink-soft">{label}</span></label></h2>
      <textarea id={id} rows={5} className={inputClass} value={text} onChange={(e) => setText(e.target.value)} placeholder="What you weigh differently, and what you expect to happen" />
      <Button variant="secondary" disabled={text.trim() === saved} onClick={() => void save()}>{text.trim() === saved && saved ? "Saved" : "Save reading"}</Button>
    </section>
  );
}
