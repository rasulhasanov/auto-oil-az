import Link from "next/link";
import { AlertTriangle, Droplets, Lock, PackageCheck, ShieldCheck, Wallet } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { DataSourceMode } from "@/types/domain";

interface HeaderProps {
  dict: Dictionary;
  source: DataSourceMode;
}

export function Header({ dict, source }: HeaderProps) {
  return (
    <header className="bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-4 pb-6 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-sm">
              <Droplets className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight sm:text-xl">
                {dict.brand}
              </h1>
              <p className="text-xs text-slate-400">Bakı · OEM Uyğun Yağ Bazarı</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300"
            >
              <Lock className="h-3 w-3" />
              Admin
            </Link>
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-amber-400">
              AZ
            </span>
          </div>
        </div>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {dict.tagline}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-200">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 ring-1 ring-slate-800">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            {dict.trustBadges.verified}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 ring-1 ring-slate-800">
            <PackageCheck className="h-3.5 w-3.5 text-amber-400" />
            {dict.trustBadges.exactCombo}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 ring-1 ring-slate-800">
            <Wallet className="h-3.5 w-3.5 text-sky-400" />
            {dict.trustBadges.aznPrices}
          </span>
        </div>
      </div>

      {source === "local-placeholder" && (
        <div className="border-t border-amber-500/30 bg-amber-500/15">
          <div className="mx-auto flex max-w-5xl items-start gap-2.5 px-4 py-2.5 text-xs text-amber-100 sm:px-6">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <span className="font-semibold text-amber-300">
                {dict.placeholderBannerTitle}:
              </span>{" "}
              {dict.placeholderBannerBody}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
