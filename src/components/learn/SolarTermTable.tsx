"use client";

import { useEffect, useState } from "react";
import { JU_TABLE, SOLAR_TERM_ENGLISH, SOLAR_TERM_NAMES, SOLAR_TERM_PINYIN, dunOfTermIndex } from "@/engine/lookupTables";
import { instantToWall } from "@/engine/solarTime";
import { solarTermsInYear, type SolarTermInfo } from "@/engine/tymeAdapter";
import { HanziPinyin, RefTable } from "./primitives";

/** The 24 solar terms with this year's dates in the viewer's zone (computed client-side so the export never goes stale). */
export function SolarTermTable() {
  const [rows, setRows] = useState<{ year: number; zone: string; terms: SolarTermInfo[] } | null>(null);
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const year = instantToWall(Date.now(), zone).year;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client clock
    setRows({ year, zone, terms: solarTermsInYear(year) });
  }, []);
  const fmt = (ms: number, zone: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone }).format(ms);

  return (
    <RefTable
      caption={rows ? `Start times in ${rows.year}, shown in ${rows.zone}. Jie (节) terms begin a BaZi month.` : "Loading this year's dates…"}
      head={["Term", "English", "Starts", "Type", "Qimen Dun", "Ju (upper · middle · lower)"]}
    >
      {(rows?.terms ?? SOLAR_TERM_NAMES.map((name, index) => ({ name, index, startEpochMs: NaN }))).map((t) => {
        const i = t.index;
        return (
          <tr key={`${t.name}-${t.startEpochMs}`}>
            <td><HanziPinyin hanzi={SOLAR_TERM_NAMES[i]!} pinyin={SOLAR_TERM_PINYIN[i]!} /></td>
            <td>{SOLAR_TERM_ENGLISH[i]}</td>
            <td className="tabular-nums text-ink-soft">{rows && !Number.isNaN(t.startEpochMs) ? fmt(t.startEpochMs, rows.zone) : "…"}</td>
            <td className="text-ink-soft">{i % 2 === 1 ? "节 Jie" : "气 Qi"}</td>
            <td><span lang="zh-Hans">{dunOfTermIndex(i) === "yang" ? "阳遁" : "阴遁"}</span></td>
            <td className="tabular-nums">{JU_TABLE[SOLAR_TERM_NAMES[i]!].join(" · ")}</td>
          </tr>
        );
      })}
    </RefTable>
  );
}
