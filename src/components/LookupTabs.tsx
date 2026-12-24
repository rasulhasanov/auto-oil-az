"use client";

import { Car, ScanLine, Wrench } from "lucide-react";
import type { Dictionary } from "@/i18n";

export type LookupTabId = "vehicle" | "proCode" | "vin";

interface LookupTabsProps {
  activeTab: LookupTabId;
  onChange: (tab: LookupTabId) => void;
  dict: Dictionary;
}

export function LookupTabs({ activeTab, onChange, dict }: LookupTabsProps) {
  const tabs: Array<{ id: LookupTabId; label: string; icon: typeof Car }> = [
    { id: "vehicle", label: dict.tabs.vehicle, icon: Car },
    { id: "proCode", label: dict.tabs.proCode, icon: Wrench },
    { id: "vin", label: dict.tabs.vin, icon: ScanLine },
  ];

  return (
    <div
      role="tablist"
      className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-200/80 p-1.5"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center text-[11px] font-semibold leading-tight transition sm:flex-row sm:gap-2 sm:text-xs ${
              isActive
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
