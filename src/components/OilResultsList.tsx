"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { CompatibleOilOffer, Engine, Vehicle } from "@/types/domain";
import { OilResultCard } from "./OilResultCard";

interface OilResultsListProps {
  vehicle: Vehicle;
  engine: Engine;
  offers: CompatibleOilOffer[];
  dict: Dictionary;
  onOrder: (offer: CompatibleOilOffer) => void;
  onBackToSelection: () => void;
}

type SortMode = "recommended" | "cheapest";

export function OilResultsList({
  vehicle,
  engine,
  offers,
  dict,
  onOrder,
  onBackToSelection,
}: OilResultsListProps) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("recommended");

  const visibleOffers = useMemo(() => {
    const filtered = verifiedOnly ? offers.filter((o) => o.isVerified) : offers;
    if (sortMode === "cheapest") {
      return [...filtered].sort((a, b) => {
        if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
        return a.combo.totalPriceAzn - b.combo.totalPriceAzn;
      });
    }
    return filtered;
  }, [offers, sortMode, verifiedOnly]);

  return (
    <section className="mt-6 space-y-4">
      {/* Selected vehicle & exact technical specification header */}
      <div className="rounded-2xl border border-slate-200 bg-slate-950 p-4 text-white shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-amber-400">
              {vehicle.make} {vehicle.model} · {vehicle.year_from}–{vehicle.year_to} ({vehicle.generation})
            </p>
            <h2 className="mt-1 text-lg font-bold sm:text-xl">
              {engine.label} — {dict.fuelLabels[engine.fuel_type]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onBackToSelection}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {dict.results.changeVehicleCta}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-900 p-3 ring-1 ring-slate-800">
            <p className="text-[11px] text-slate-400">{dict.results.viscosityLabel}</p>
            <p className="mt-0.5 text-base font-extrabold text-amber-400">
              {engine.sae_viscosity}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 ring-1 ring-slate-800">
            <p className="text-[11px] text-slate-400">{dict.results.capacityLabel}</p>
            <p className="mt-0.5 text-base font-extrabold text-white">
              {engine.capacity_liters} L
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 ring-1 ring-slate-800">
            <p className="text-[11px] text-slate-400">{dict.results.engineCodeLabel}</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-white">
              {engine.engine_code}
            </p>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 ring-1 ring-slate-800">
            <p className="text-[11px] text-slate-400">{dict.results.filterPnLabel}</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-white">
              {engine.oil_filter_pn ?? "—"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-slate-400">
            {dict.results.approvalsLabel}:
          </span>
          {engine.approvals.map((approval) => (
            <span
              key={approval}
              className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/30"
            >
              {approval}
            </span>
          ))}
        </div>

        <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>{dict.results.strictRuleNote}</span>
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold text-slate-900">
          {visibleOffers.length} {dict.results.matchedCountSuffix}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            {dict.results.filterVerifiedOnly}
          </label>
          <select
            aria-label={dict.results.sortLabel}
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:outline-none"
          >
            <option value="recommended">{dict.results.sortRecommended}</option>
            <option value="cheapest">{dict.results.sortCheapest}</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {visibleOffers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h3 className="text-base font-bold text-slate-900">
            {dict.results.noCompatibleTitle}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 sm:text-sm">
            {dict.results.noCompatibleBody}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOffers.map((offer) => (
            <OilResultCard
              key={offer.offerKey}
              offer={offer}
              capacityLiters={engine.capacity_liters}
              dict={dict}
              onOrder={onOrder}
            />
          ))}
        </div>
      )}
    </section>
  );
}
