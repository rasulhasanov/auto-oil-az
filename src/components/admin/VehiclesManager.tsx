"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { Engine, Vehicle } from "@/types/domain";

interface VehiclesManagerProps {
  vehicles: Vehicle[];
  engines: Engine[];
  onVehiclesChange: (next: Vehicle[]) => void;
  onEnginesChange: (next: Engine[]) => void;
  onNotify: (message: string, kind?: "ok" | "error") => void;
}

interface VehicleFormState {
  make: string;
  model: string;
  year_from: string;
  year_to: string;
  generation: string;
}

const emptyForm: VehicleFormState = {
  make: "",
  model: "",
  year_from: "2020",
  year_to: "2025",
  generation: "",
};

export function VehiclesManager({
  vehicles,
  engines,
  onVehiclesChange,
  onEnginesChange,
  onNotify,
}: VehiclesManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<VehicleFormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (vehicle: Vehicle) => {
    setEditingId(vehicle.id);
    setForm({
      make: vehicle.make,
      model: vehicle.model,
      year_from: String(vehicle.year_from),
      year_to: String(vehicle.year_to),
      generation: vehicle.generation,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        make: form.make.trim(),
        model: form.model.trim(),
        year_from: Number(form.year_from),
        year_to: Number(form.year_to),
        generation: form.generation.trim(),
      };
      const url = editingId
        ? `/api/admin/vehicles/${editingId}`
        : "/api/admin/vehicles";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as Vehicle & { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Avtomobil yadda saxlanmadı.", "error");
        return;
      }

      if (editingId) {
        onVehiclesChange(vehicles.map((v) => (v.id === editingId ? data : v)));
        onNotify("Avtomobil yeniləndi.");
      } else {
        onVehiclesChange([data, ...vehicles]);
        onNotify("Yeni avtomobil əlavə edildi.");
      }
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch {
      onNotify("Şəbəkə xətası baş verdi.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (vehicle: Vehicle) => {
    const childCount = engines.filter((e) => e.vehicle_id === vehicle.id).length;
    const msg =
      childCount > 0
        ? `${vehicle.make} ${vehicle.model} və ona bağlı ${childCount} mühərrik silinsin?`
        : `${vehicle.make} ${vehicle.model} silinsin?`;
    if (!window.confirm(msg)) return;

    try {
      const res = await fetch(`/api/admin/vehicles/${vehicle.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Avtomobil silinmədi.", "error");
        return;
      }
      onVehiclesChange(vehicles.filter((v) => v.id !== vehicle.id));
      onEnginesChange(engines.filter((e) => e.vehicle_id !== vehicle.id));
      onNotify("Avtomobil silindi.");
    } catch {
      onNotify("Şəbəkə xətası baş verdi.", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          Yeni avtomobil
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">
              {editingId ? "Avtomobili redaktə et" : "Yeni avtomobil əlavə et"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Marka *</span>
              <input
                required
                value={form.make}
                onChange={(e) => setForm({ ...form, make: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Model *</span>
              <input
                required
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Başlama ili *</span>
              <input
                required
                type="number"
                min="1950"
                max="2100"
                value={form.year_from}
                onChange={(e) => setForm({ ...form, year_from: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Bitmə ili *</span>
              <input
                required
                type="number"
                min="1950"
                max="2100"
                value={form.year_to}
                onChange={(e) => setForm({ ...form, year_to: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Nəsil *</span>
              <input
                required
                value={form.generation}
                onChange={(e) => setForm({ ...form, generation: e.target.value })}
                placeholder="məs: Gen II"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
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
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Marka</th>
              <th className="px-3 py-3">Model</th>
              <th className="px-3 py-3">İllər</th>
              <th className="px-3 py-3">Nəsil</th>
              <th className="px-3 py-3">Mühərriklər</th>
              <th className="px-4 py-3 text-right">Əməliyyat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.map((vehicle) => {
              const count = engines.filter((e) => e.vehicle_id === vehicle.id).length;
              return (
                <tr key={vehicle.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-bold text-slate-950">{vehicle.make}</td>
                  <td className="px-3 py-3 font-medium text-slate-800">{vehicle.model}</td>
                  <td className="px-3 py-3 text-slate-600">
                    {vehicle.year_from}–{vehicle.year_to}
                  </td>
                  <td className="px-3 py-3 text-slate-600">{vehicle.generation}</td>
                  <td className="px-3 py-3">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {count}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(vehicle)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        aria-label="Redaktə et"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(vehicle)}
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
            {vehicles.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Hələ avtomobil əlavə edilməyib.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
