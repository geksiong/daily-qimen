"use client";

import { useRef } from "react";
import type { Profile } from "@/db/repo";
import { ELEMENT_INFO } from "@/engine/glossary";
import type { SchoolConfig } from "@/engine/schoolConfig";
import { formatOffsetBadge } from "@/lib/format";
import { Button } from "../ui/form";
import { Zh } from "../ui/Zh";
import { SchoolSettings } from "./SchoolSettings";

const BAZI_KEYS = ["bazi_zi_hour", "bazi_yong_shen_method", "bazi_transformations"] as const;
const QIMEN_KEYS = [
  "qimen_layout", "qimen_ju_method", "qimen_center_borrow",
  "qimen_deity_pair", "qimen_fei_pan_direction", "qimen_void_basis", "qimen_horse_basis",
] as const;

function chartSettingsSummary(page: "bazi" | "qimen", cfg: SchoolConfig): string {
  if (page === "bazi") {
    const method = { strength: "扶抑", tiao_hou: "调候", ge_ju: "格局", manual: "自定" }[cfg.bazi_yong_shen_method];
    const elements = cfg.bazi_yong_shen_method === "manual" ? cfg.bazi_manual_favourable.map((e) => ELEMENT_INFO[e].hanzi).join("") : "";
    return [cfg.bazi_zi_hour === "split" ? "早晚子" : "子初换日", `${method}${elements}`, cfg.bazi_transformations === "display_only" ? "合化仅示" : "论化"].join(" · ");
  }

  return [
    cfg.qimen_layout === "zhuan_pan" ? "转盘" : "飞盘",
    cfg.qimen_ju_method === "zhi_run" ? "置闰" : "拆补",
    { kun_2: "寄坤", gen_8: "寄艮", yang_2_yin_8: "阳坤阴艮", by_dun: "阳艮阴坤" }[cfg.qimen_center_borrow],
    cfg.qimen_layout === "zhuan_pan"
      ? { always_bai_hu_xuan_wu: "白虎玄武", yang_gou_chen_zhu_que: "阳勾陈朱雀", yin_gou_chen_zhu_que: "阴勾陈朱雀" }[cfg.qimen_deity_pair]
      : cfg.qimen_fei_pan_direction === "follow_dun" ? "阳顺阴逆" : "皆顺",
    { by_chart: "空亡随盘", always_day: "日空", hour: "时空" }[cfg.qimen_void_basis],
    { by_chart: "驿马随盘", always_day: "日马", hour: "时马" }[cfg.qimen_horse_basis],
  ].join(" · ");
}

export function ChartSettings({ page, profile, solarApplied, solarOffsetMinutes, solarUnavailableReason, onSettingsChange }: {
  page: "bazi" | "qimen";
  profile: Profile;
  solarApplied: boolean;
  solarOffsetMinutes?: number;
  solarUnavailableReason?: string;
  onSettingsChange?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const keys: readonly (keyof SchoolConfig)[] = page === "bazi" ? BAZI_KEYS : QIMEN_KEYS;
  const cfg = profile.schoolConfig;
  const solarStatus = solarApplied ? `on${solarOffsetMinutes === undefined ? "" : ` · ${formatOffsetBadge(solarOffsetMinutes)}`}` : "off";

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <span title={solarUnavailableReason ?? "True Solar Time offset from the local clock"} className="whitespace-nowrap rounded-full border border-hairline px-2 py-0.5 text-xs text-ink-soft">
        <Zh>真太阳时</Zh> {solarStatus}
      </span>
      <Zh className="min-w-0 text-ink-soft">{chartSettingsSummary(page, cfg)}</Zh>
      <Button variant="ghost" className="px-1 py-0.5 underline underline-offset-2" onClick={() => dialog.current?.showModal()}>change</Button>

      <dialog ref={dialog} aria-labelledby={`${page}-settings-title`}
        className="m-auto max-h-[min(90vh,52rem)] w-[min(44rem,calc(100vw-2rem))] overflow-y-auto rounded-[var(--radius-card)] border border-hairline bg-paper p-0 text-ink backdrop:bg-black/40">
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id={`${page}-settings-title`} className="text-lg font-medium">{page === "bazi" ? "BaZi" : "Qimen"} chart settings</h2>
              <p className="mt-1 text-sm text-ink-soft">Changes update this chart and are saved to {profile.name}&rsquo;s profile.</p>
              {solarUnavailableReason && <p className="mt-1 text-xs text-ink-soft">True Solar Time is off here: {solarUnavailableReason}.</p>}
            </div>
            <Button variant="ghost" onClick={() => dialog.current?.close()} aria-label="Close settings">Close</Button>
          </div>
          <SchoolSettings profile={profile} settingKeys={keys} onSettingsChange={onSettingsChange} />
        </div>
      </dialog>
    </div>
  );
}
