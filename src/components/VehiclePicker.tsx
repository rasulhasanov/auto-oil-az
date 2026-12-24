"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronRight, MessageCircle, RotateCcw } from "lucide-react";
import type { Dictionary } from "@/i18n";
import { buildWhatsAppInquiryUrl } from "@/lib/whatsapp";
import type { Engine, Vehicle } from "@/types/domain";

interface VehiclePickerProps {
  vehicles: Vehicle[];
  engines: Engine[];
  whatsappPhone: string;
  dict: Dictionary;
  onEngineSelected: (vehicle: Vehicle, engine: Engine) => void;
}

type DpfChoice = "yes" | "no" | "unsure" | "";

export function VehiclePicker({
  vehicles,
  engines,
  whatsappPhone,
  dict,
  onEngineSelected,
}: VehiclePickerProps) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [engineGroupKey, setEngineGroupKey] = useState("");
  const [dpfChoice, setDpfChoice] = useState<DpfChoice>("");
  const [marketChoice, setMarketChoice] = useState("");
  const [engineIdChoice, setEngineIdChoice] = useState("");

  const makes = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.make))).sort(),
    [vehicles],
  );

  const models = useMemo(() => {
    if (!make) return [];
    return Array.from(
      new Set(vehicles.filter((v) => v.make === make).map((v) => v.model)),
    ).sort();
  }, [vehicles, make]);

  const vehicleYears = useMemo(() => {
    if (!make || !model) return [];
    return vehicles
      .filter((v) => v.make === make && v.model === model)
      .sort((a, b) => b.year_from - a.year_from);
  }, [vehicles, make, model]);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === vehicleId) ?? null,
    [vehicles, vehicleId],
  );

  const engineGroups = useMemo(() => {
    if (!selectedVehicle) return [];
    const vehicleEngines = engines.filter((e) => e.vehicle_id === selectedVehicle.id);
    const map = new Map<string, Engine[]>();
    for (const eng of vehicleEngines) {
      const key = `${eng.label}|${eng.fuel_type}`;
      const list = map.get(key);
      if (list) list.push(eng);
      else map.set(key, [eng]);
    }
    return Array.from(map.entries()).map(([key, items]) => ({
      key,
      label: items[0]?.label ?? "",
      fuelType: items[0]?.fuel_type ?? "petrol",
      items,
    }));
  }, [engines, selectedVehicle]);

  const groupEngines = useMemo(() => {
    if (!engineGroupKey) return [];
    return engineGroups.find((g) => g.key === engineGroupKey)?.items ?? [];
  }, [engineGroups, engineGroupKey]);

  const needsDpf = useMemo(() => {
    const vals = new Set(groupEngines.map((e) => String(e.has_dpf_gpf)));
    return groupEngines.length > 1 && vals.has("true") && vals.has("false");
  }, [groupEngines]);

  const afterDpf = useMemo(() => {
    if (!needsDpf) return groupEngines;
    if (dpfChoice === "yes") return groupEngines.filter((e) => e.has_dpf_gpf === true);
    if (dpfChoice === "no") return groupEngines.filter((e) => e.has_dpf_gpf === false);
    return groupEngines;
  }, [groupEngines, needsDpf, dpfChoice]);

  const needsMarket = useMemo(() => {
    if (needsDpf && dpfChoice !== "yes" && dpfChoice !== "no") return false;
    const distinctMarkets = new Set(afterDpf.map((e) => e.market));
    return afterDpf.length > 1 && distinctMarkets.size > 1;
  }, [afterDpf, needsDpf, dpfChoice]);

  const afterMarket = useMemo(() => {
    if (!needsMarket) return afterDpf;
    if (!marketChoice) return afterDpf;
    return afterDpf.filter((e) => e.market === marketChoice);
  }, [afterDpf, needsMarket, marketChoice]);

  const marketOptions = useMemo(
    () => Array.from(new Set(afterDpf.map((e) => e.market))),
    [afterDpf],
  );

  const needsEngineCode = useMemo(() => {
    if (needsDpf && dpfChoice !== "yes" && dpfChoice !== "no") return false;
    if (needsMarket && !marketChoice) return false;
    return afterMarket.length > 1;
  }, [afterMarket, needsDpf, dpfChoice, needsMarket, marketChoice]);

  const resolvedEngine = useMemo(() => {
    if (dpfChoice === "unsure") return null;
    if (needsDpf && dpfChoice !== "yes" && dpfChoice !== "no") return null;
    if (needsMarket && !marketChoice) return null;
    if (afterMarket.length === 1) return afterMarket[0] ?? null;
    if (engineIdChoice) {
      return afterMarket.find((e) => e.id === engineIdChoice) ?? null;
    }
    return null;
  }, [afterMarket, dpfChoice, engineIdChoice, marketChoice, needsDpf, needsMarket]);

  const handleReset = () => {
    setMake("");
    setModel("");
    setVehicleId("");
    setEngineGroupKey("");
    setDpfChoice("");
    setMarketChoice("");
    setEngineIdChoice("");
  };

  const handleMakeChange = (value: string) => {
    setMake(value);
    setModel("");
    setVehicleId("");
    setEngineGroupKey("");
    setDpfChoice("");
    setMarketChoice("");
    setEngineIdChoice("");
  };

  const handleModelChange = (value: string) => {
    setModel(value);
    setVehicleId("");
    setEngineGroupKey("");
    setDpfChoice("");
    setMarketChoice("");
    setEngineIdChoice("");
  };

  const handleVehicleChange = (value: string) => {
    setVehicleId(value);
    setEngineGroupKey("");
    setDpfChoice("");
    setMarketChoice("");
    setEngineIdChoice("");
  };

  const handleEngineGroupChange = (value: string) => {
    setEngineGroupKey(value);
    setDpfChoice("");
    setMarketChoice("");
    setEngineIdChoice("");

    const group = engineGroups.find((g) => g.key === value);
    if (selectedVehicle && group && group.items.length === 1 && group.items[0]) {
      onEngineSelected(selectedVehicle, group.items[0]);
    }
  };

  const dpfSafeEngine = useMemo(
    () => groupEngines.find((e) => e.has_dpf_gpf === true) ?? null,
    [groupEngines],
  );

  const dpfInquiryUrl = selectedVehicle
    ? buildWhatsAppInquiryUrl(
        whatsappPhone,
        `Salam! ${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.year_from}-${selectedVehicle.year_to}) — ${groupEngines[0]?.label ?? ""} avtomobilimdə DPF/GPF olub-olmadığından əmin deyiləm. Düzgün yağı dəqiqləşdirməyə kömək edə bilərsiniz?`,
      )
    : "#";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-950 sm:text-lg">
            {dict.picker.heading}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
            {dict.picker.subheading}
          </p>
        </div>
        {(make || model || vehicleId) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {dict.picker.reset}
          </button>
        )}
      </div>

      {/* 4-tap primary selector */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            1. {dict.picker.make}
          </span>
          <select
            value={make}
            onChange={(e) => handleMakeChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="">{dict.picker.makePlaceholder}</option>
            {makes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            2. {dict.picker.model}
          </span>
          <select
            value={model}
            disabled={!make}
            onChange={(e) => handleModelChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">{dict.picker.modelPlaceholder}</option>
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            3. {dict.picker.yearGeneration}
          </span>
          <select
            value={vehicleId}
            disabled={!model}
            onChange={(e) => handleVehicleChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">{dict.picker.yearGenerationPlaceholder}</option>
            {vehicleYears.map((v) => (
              <option key={v.id} value={v.id}>
                {v.year_from}–{v.year_to} · {v.generation}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            4. {dict.picker.engineFuel}
          </span>
          <select
            value={engineGroupKey}
            disabled={!vehicleId}
            onChange={(e) => handleEngineGroupChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          >
            <option value="">{dict.picker.engineFuelPlaceholder}</option>
            {engineGroups.map((g) => (
              <option key={g.key} value={g.key}>
                {g.label} — {dict.fuelLabels[g.fuelType]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Conditional disambiguation fields — hidden unless this engine splits */}
      {(needsDpf || needsMarket || needsEngineCode) && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
            {dict.picker.conditionalTitle}
          </p>

          {needsDpf && (
            <div className="mt-3">
              <p className="text-sm font-semibold text-slate-900">
                {dict.picker.dpfQuestion}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { id: "yes", label: dict.picker.dpfYes },
                    { id: "no", label: dict.picker.dpfNo },
                    { id: "unsure", label: dict.picker.dpfUnsure },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setDpfChoice(option.id);
                      setMarketChoice("");
                      setEngineIdChoice("");
                    }}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-semibold transition sm:text-center ${
                      dpfChoice === option.id
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-300 bg-white text-slate-800 hover:border-slate-400"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {dpfChoice === "unsure" && (
                <div className="mt-3 rounded-xl border border-amber-300 bg-white p-3.5 text-xs text-slate-700">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="font-bold text-slate-900">
                        {dict.picker.dpfUnsureTitle}
                      </p>
                      <p className="mt-1 leading-relaxed">{dict.picker.dpfUnsureBody}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {dpfSafeEngine && selectedVehicle && (
                          <button
                            type="button"
                            onClick={() => {
                              setDpfChoice("yes");
                              onEngineSelected(selectedVehicle, dpfSafeEngine);
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            {dict.picker.dpfPickSafeCta}
                          </button>
                        )}
                        <a
                          href={dpfInquiryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {dict.picker.dpfAskWhatsappCta}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {needsMarket && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-900">
                {dict.picker.marketQuestion}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {marketOptions.map((mkt) => (
                  <button
                    key={mkt}
                    type="button"
                    onClick={() => {
                      setMarketChoice(mkt);
                      setEngineIdChoice("");
                    }}
                    className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                      marketChoice === mkt
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-300 bg-white text-slate-800 hover:border-slate-400"
                    }`}
                  >
                    {dict.marketLabels[mkt]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {needsEngineCode && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-900">
                {dict.picker.engineCodeQuestion}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {afterMarket.map((eng) => (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => setEngineIdChoice(eng.id)}
                    className={`flex min-h-[48px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      engineIdChoice === eng.id
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-300 bg-white text-slate-800 hover:border-slate-400"
                    }`}
                  >
                    <span>
                      <span className="font-mono">{eng.engine_code}</span>
                      {eng.power_hp ? ` · ${eng.power_hp} a.g.` : ""}
                    </span>
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                      {eng.sae_viscosity}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {resolvedEngine && selectedVehicle && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => onEngineSelected(selectedVehicle, resolvedEngine)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
              >
                {dict.picker.showOilsCta}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
