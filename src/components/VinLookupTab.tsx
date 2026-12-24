"use client";

import { ArrowLeft, ScanLine } from "lucide-react";
import type { Dictionary } from "@/i18n";

interface VinLookupTabProps {
  dict: Dictionary;
  onFallbackToVehiclePicker: () => void;
}

export function VinLookupTab({
  dict,
  onFallbackToVehiclePicker,
}: VinLookupTabProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-slate-950 sm:text-lg">
          {dict.vin.heading}
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
          {dict.vin.comingSoonBadge}
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-600 sm:text-sm">
        {dict.vin.subheading}
      </p>

      <div className="relative mt-4">
        <ScanLine className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          disabled
          placeholder={dict.vin.placeholder}
          className="h-12 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 pl-10 pr-4 font-mono text-sm text-slate-500"
        />
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
        {dict.vin.notice}
      </div>

      <button
        type="button"
        onClick={onFallbackToVehiclePicker}
        className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.vin.fallbackCta}
      </button>
    </div>
  );
}
