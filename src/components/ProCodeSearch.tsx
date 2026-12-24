"use client";

import { useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { Engine, Vehicle } from "@/types/domain";

interface ProCodeSearchProps {
  vehicles: Vehicle[];
  engines: Engine[];
  dict: Dictionary;
  onEngineSelected: (vehicle: Vehicle, engine: Engine) => void;
}

export function ProCodeSearch({
  vehicles,
  engines,
  dict,
  onEngineSelected,
}: ProCodeSearchProps) {
  const [query, setQuery] = useState("");

  const vehicleMap = useMemo(
    () => new Map(vehicles.map((v) => [v.id, v])),
    [vehicles],
  );

  const matches = useMemo(() => {
    const normalized = query.trim().toUpperCase();
    if (!normalized) return [];
    return engines
      .filter((e) => e.engine_code.toUpperCase().startsWith(normalized))
      .map((engine) => {
        const vehicle = vehicleMap.get(engine.vehicle_id);
        return vehicle ? { vehicle, engine } : null;
      })
      .filter((item): item is { vehicle: Vehicle; engine: Engine } => item !== null);
  }, [engines, query, vehicleMap]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-base font-bold text-slate-950 sm:text-lg">
        {dict.proCode.heading}
      </h2>
      <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
        {dict.proCode.subheading}
      </p>

      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.proCode.placeholder}
          className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 font-mono text-sm uppercase tracking-wide text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      </div>

      {!query.trim() && (
        <p className="mt-3 text-xs text-slate-500">{dict.proCode.emptyHint}</p>
      )}

      {query.trim() && matches.length === 0 && (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-600">
          {dict.proCode.noMatches}
        </p>
      )}

      {matches.length > 0 && (
        <div className="mt-4 space-y-2">
          {matches.map(({ vehicle, engine }) => (
            <button
              key={engine.id}
              type="button"
              onClick={() => onEngineSelected(vehicle, engine)}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition hover:border-amber-400 hover:bg-amber-50/40"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-950 px-2 py-0.5 font-mono text-xs font-bold text-amber-400">
                    {engine.engine_code}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {vehicle.make} {vehicle.model}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {engine.label} · {dict.fuelLabels[engine.fuel_type]} · {vehicle.year_from}–
                  {vehicle.year_to} · {engine.sae_viscosity} · {engine.capacity_liters}L
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-slate-900">
                <span className="hidden sm:inline">{dict.proCode.selectCta}</span>
                <ChevronRight className="h-4 w-4 text-amber-600" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
