import { Fragment } from "react";
import { BONE_WEIGHT_BRANCHES, BONE_WEIGHT_STEMS, DAY_WEIGHTS, HOUR_WEIGHTS, MONTH_WEIGHTS, YEAR_WEIGHTS } from "@/content/boneWeightTables";
import { RefTable } from "./primitives";

const format = (weight: number) => `${(weight / 10).toFixed(1)} 两`;
const yearName = (index: number) => `${BONE_WEIGHT_STEMS[index % 10]}${BONE_WEIGHT_BRANCHES[index % 12]}`;
const hours = ["23:00–01:00", "01:00–03:00", "03:00–05:00", "05:00–07:00", "07:00–09:00", "09:00–11:00", "11:00–13:00", "13:00–15:00", "15:00–17:00", "17:00–19:00", "19:00–21:00", "21:00–23:00"];

export function BoneWeightTables() {
  return <div className="space-y-3">
    <details className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised" open>
      <summary className="cursor-pointer px-4 py-3 font-medium">Year weights · 60 stem and branch pairs</summary>
      <RefTable head={["Year pair", "Weight", "Year pair", "Weight"]}>
        {Array.from({ length: 30 }, (_, index) => <tr key={index}>
          <td lang="zh-Hans">{yearName(index)}</td><td>{format(YEAR_WEIGHTS[index])}</td>
          <td lang="zh-Hans">{yearName(index + 30)}</td><td>{format(YEAR_WEIGHTS[index + 30])}</td>
        </tr>)}
      </RefTable>
    </details>
    <details className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
      <summary className="cursor-pointer px-4 py-3 font-medium">Lunar month weights · 1–12</summary>
      <RefTable head={["Lunar month", "Weight"]}>
        {MONTH_WEIGHTS.map((weight, index) => <tr key={index}><td>{index + 1}</td><td>{format(weight)}</td></tr>)}
      </RefTable>
    </details>
    <details className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
      <summary className="cursor-pointer px-4 py-3 font-medium">Lunar day weights · 1–30</summary>
      <RefTable head={["Lunar day", "Weight", "Lunar day", "Weight", "Lunar day", "Weight"]}>
        {Array.from({ length: 10 }, (_, index) => <tr key={index}>
          {[index, index + 10, index + 20].map((day) => <Fragment key={day}><td>{day + 1}</td><td>{format(DAY_WEIGHTS[day])}</td></Fragment>)}
        </tr>)}
      </RefTable>
    </details>
    <details className="rounded-[var(--radius-card)] border border-hairline bg-paper-raised">
      <summary className="cursor-pointer px-4 py-3 font-medium">Birth hour weights · 12 two-hour periods</summary>
      <RefTable head={["Hour branch", "Local clock", "Weight"]}>
        {HOUR_WEIGHTS.map((weight, index) => <tr key={index}><td lang="zh-Hans">{BONE_WEIGHT_BRANCHES[index]}</td><td>{hours[index]}</td><td>{format(weight)}</td></tr>)}
      </RefTable>
    </details>
  </div>;
}
