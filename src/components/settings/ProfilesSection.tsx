"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteProfile } from "@/db/repo";
import { useData } from "../DataProvider";
import { ProfileForm } from "../ProfileForm";
import { Button } from "../ui/form";

/** List, switch, edit and delete profiles. */
export function ProfilesSection() {
  const { profiles, activeProfile, setActiveProfileId, write } = useData();
  const [editing, setEditing] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <ul className="divide-y divide-hairline rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
        {profiles.map((p) => (
          <li key={p.id} className="px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{p.name} {p.id === activeProfile?.id && <span className="ml-2 text-xs text-cinnabar">active</span>}</p>
                <p className="text-xs text-ink-soft">
                  {p.birthDate} {p.birthTime ?? "(time unknown)"} · {p.birthCity ?? (p.birthLat !== null ? `${p.birthLat}, ${p.birthLng}` : "birthplace unknown")}
                </p>
              </div>
              {p.id !== activeProfile?.id && <Button variant="secondary" onClick={() => setActiveProfileId(p.id)}>Switch to</Button>}
              <Button variant="ghost" onClick={() => setEditing(editing === p.id ? null : p.id)}>{editing === p.id ? "Close" : "Edit"}</Button>
              {confirming === p.id ? (
                <span className="flex items-center gap-2 text-sm">
                  Delete {p.name} and their journal?
                  <Button variant="secondary" onClick={() => { void write((db) => deleteProfile(db, p.id)); setConfirming(null); }}>Delete</Button>
                  <Button variant="ghost" onClick={() => setConfirming(null)}>Cancel</Button>
                </span>
              ) : (
                <Button variant="ghost" onClick={() => setConfirming(p.id)}>Delete</Button>
              )}
            </div>
            {editing === p.id && (
              <div className="mt-5 border-t border-hairline pt-5">
                <ProfileForm initial={p} onSaved={() => setEditing(null)} />
              </div>
            )}
          </li>
        ))}
        {profiles.length === 0 && <li className="px-5 py-4 text-sm text-ink-soft">No profiles yet.</li>}
      </ul>
      <Link href="/welcome/" className="inline-block text-sm underline underline-offset-2">Add a profile</Link>
    </div>
  );
}
