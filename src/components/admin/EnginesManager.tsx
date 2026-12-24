"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { FuelType, MarketRegion } from "@/types/database";
import type { Engine, Vehicle } from "@/types/domain";

interface EnginesManagerProps {
  vehicles: Vehicle[];
  engines: Engine[];
  onChange: (next: Engine[]) => void;
  onNotify: (message: string, kind?: "ok" | "error") => void;
}

interface EngineFormState {
  vehicle_id: string;
  label: string;
  engine_code: string;
  power_hp: string;
  fuel_type: FuelType;
  has_dpf_gpf: "true" | "false" | "unknown";
  market: MarketRegion;
  sae_viscosity: string;
  approvals: string;
  capacity_liters: string;
  oil_filter_pn: string;
}

function parseApprovals(input: string): string[] {
  return Array.from(
    new Set(
      input
        .split(/[;,]+/)
        .map((s) => s.trim().toUpperCase())
        .filter((s) => s.length > 0),
    ),
  );
}

const FUEL_LABELS: Record<FuelType, string> = {
  petrol: "Benzin",
  diesel: "Dizel",
  hybrid: "Hibrid",
  lpg: "LPG",
};

export function EnginesManager({
  vehicles,
  engines,
  onChange,
  onNotify,
}: EnginesManagerProps) {
  const [vehicleFilter, setVehicleFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<EngineFormState>({
    vehicle_id: vehicles[0]?.id ?? "",
    label: "",
    engine_code: "",
    power_hp: "",
    fuel_type: "petrol",
    has_dpf_gpf: "false",
    market: "Global",
    sae_viscosity: "5W-30",
    approvals: "",
    capacity_liters: "4.5",
    oil_filter_pn: "",
  });

  const vehicleMap = useMemo(
    () => new Map(vehicles.map((v) => [v.id, v])),
    [vehicles],
  );

  const filtered = useMemo(() => {
    if (!vehicleFilter) return engines;
    return engines.filter((e) => e.vehicle_id === vehicleFilter);
  }, [engines, vehicleFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      vehicle_id: vehicleFilter || vehicles[0]?.id || "",
      label: "",
      engine_code: "",
      power_hp: "",
      fuel_type: "petrol",
      has_dpf_gpf: "false",
      market: "Global",
      sae_viscosity: "5W-30",
      approvals: "",
      capacity_liters: "4.5",
      oil_filter_pn: "",
    });
    setFormOpen(true);
  };

  const openEdit = (engine: Engine) => {
    setEditingId(engine.id);
    setForm({
      vehicle_id: engine.vehicle_id,
      label: engine.label,
      engine_code: engine.engine_code,
      power_hp: engine.power_hp ? String(engine.power_hp) : "",
      fuel_type: engine.fuel_type,
      has_dpf_gpf:
        engine.has_dpf_gpf === true
          ? "true"
          : engine.has_dpf_gpf === false
            ? "false"
            : "unknown",
      market: engine.market,
      sae_viscosity: engine.sae_viscosity,
      approvals: engine.approvals.join(", "),
      capacity_liters: String(engine.capacity_liters),
      oil_filter_pn: engine.oil_filter_pn ?? "",
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        vehicle_id: form.vehicle_id,
        label: form.label.trim(),
        engine_code: form.engine_code.trim().toUpperCase(),
        power_hp: form.power_hp.trim() ? Number(form.power_hp) : null,
        fuel_type: form.fuel_type,
        has_dpf_gpf:
          form.has_dpf_gpf === "true"
            ? true
            : form.has_dpf_gpf === "false"
              ? false
              : null,
        market: form.market,
        sae_viscosity: form.sae_viscosity.trim(),
        approvals: parseApprovals(form.approvals),
        capacity_liters: Number(form.capacity_liters),
        oil_filter_pn: form.oil_filter_pn.trim() || null,
      };
      const url = editingId
        ? `/api/admin/engines/${editingId}`
        : "/api/admin/engines";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as Engine & { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Mühərrik yadda saxlanmadı.", "error");
        return;
      }
      if (editingId) {
        onChange(engines.map((eng) => (eng.id === editingId ? data : eng)));
        onNotify("Mühərrik yeniləndi.");
      } else {
        onChange([data, ...engines]);
        onNotify("Yeni mühərrik əlavə edildi.");
      }
      setFormOpen(false);
      setEditingId(null);
    } catch {
      onNotify("Şəbəkə xətası baş verdi.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (engine: Engine) => {
    if (!window.confirm(`${engine.label} (${engine.engine_code}) silinsin?`)) return;
    try {
      const res = await fetch(`/api/admin/engines/${engine.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Mühərrik silinmədi.", "error");
        return;
      }
      onChange(engines.filter((e) => e.id !== engine.id));
      onNotify("Mühərrik silindi.");
    } catch {
      onNotify("Şəbəkə xətası baş verdi.", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <select
          value={vehicleFilter}
          onChange={(e) => setVehicleFilter(e.target.value)}
          className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 sm:max-w-xs"
        >
          <option value="">Bütün avtomobillər</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.make} {v.model} ({v.year_from}–{v.year_to})
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={vehicles.length === 0}
          onClick={openCreate}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Yeni mühərrik
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">
              {editingId ? "Mühərriki redaktə et" : "Yeni mühərrik əlavə et"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Avtomobil *</span>
              <select
                required
                value={form.vehicle_id}
                onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.make} {v.model} ({v.year_from}–{v.year_to})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Adı (Label) *</span>
              <input
                required
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="məs: 2.0 Dizel"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Mühərrik kodu *</span>
              <input
                required
                value={form.engine_code}
                onChange={(e) => setForm({ ...form, engine_code: e.target.value })}
                placeholder="məs: DEMO-A16"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs uppercase"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Yanacaq *</span>
              <select
                value={form.fuel_type}
                onChange={(e) =>
                  setForm({ ...form, fuel_type: e.target.value as FuelType })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="petrol">Benzin</option>
                <option value="diesel">Dizel</option>
                <option value="hybrid">Hibrid</option>
                <option value="lpg">LPG</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">DPF / GPF</span>
              <select
                value={form.has_dpf_gpf}
                onChange={(e) =>
                  setForm({
                    ...form,
                    has_dpf_gpf: e.target.value as "true" | "false" | "unknown",
                  })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="false">Xeyr</option>
                <option value="true">Bəli</option>
                <option value="unknown">Bilinmir</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Bazar</span>
              <select
                value={form.market}
                onChange={(e) =>
                  setForm({ ...form, market: e.target.value as MarketRegion })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="Global">Global</option>
                <option value="EU">EU</option>
                <option value="US">US</option>
                <option value="Korea">Korea</option>
                <option value="Japan">Japan</option>
                <option value="China">China</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Güc (a.g.)</span>
              <input
                type="number"
                min="1"
                value={form.power_hp}
                onChange={(e) => setForm({ ...form, power_hp: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">SAE Özlülük *</span>
              <input
                required
                value={form.sae_viscosity}
                onChange={(e) => setForm({ ...form, sae_viscosity: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm uppercase"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Həcm (L) *</span>
              <input
                required
                type="number"
                step="0.1"
                min="0.1"
                value={form.capacity_liters}
                onChange={(e) => setForm({ ...form, capacity_liters: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Yağ filtri P/N</span>
              <input
                value={form.oil_filter_pn}
                onChange={(e) => setForm({ ...form, oil_filter_pn: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">
                Təsdiqlər (vergüllə)
              </span>
              <input
                value={form.approvals}
                onChange={(e) => setForm({ ...form, approvals: e.target.value })}
                placeholder="DEMO-API-SP, DEMO-OEM-A1"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs"
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
            >
              Ləğv et
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-lg bg-slate-950 px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Saxlanılır..." : editingId ? "Yenilə" : "Əlavə et"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Avtomobil</th>
              <th className="px-3 py-3">Mühərrik & Kod</th>
              <th className="px-3 py-3">Spec (SAE / Həcm)</th>
              <th className="px-3 py-3">Təsdiqlər</th>
              <th className="px-3 py-3">Filtr P/N</th>
              <th className="px-4 py-3 text-right">Əməliyyat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((engine) => {
              const vehicle = vehicleMap.get(engine.vehicle_id);
              return (
                <tr key={engine.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {vehicle ? `${vehicle.make} ${vehicle.model}` : "—"}
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-bold text-slate-950">{engine.label}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">
                        {engine.engine_code}
                      </span>{" "}
                      · {FUEL_LABELS[engine.fuel_type]} · {engine.market}
                      {engine.has_dpf_gpf === true ? " · DPF/GPF" : ""}
                    </p>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-400">
                      {engine.sae_viscosity}
                    </span>
                    <span className="ml-1.5 font-semibold text-slate-800">
                      {engine.capacity_liters} L
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {engine.approvals.map((a) => (
                        <span
                          key={a}
                          className="rounded bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-900"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px] text-slate-600">
                    {engine.oil_filter_pn ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(engine)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        aria-label="Redaktə et"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(engine)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        aria-label="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Bu filtr üzrə mühərrik tapılmadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
