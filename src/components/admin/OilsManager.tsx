"use client";

import { useMemo, useState, type FormEvent } from "react";
import { BadgeCheck, Megaphone, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { Oil } from "@/types/domain";

interface OilsManagerProps {
  oils: Oil[];
  onChange: (next: Oil[]) => void;
  onNotify: (message: string, kind?: "ok" | "error") => void;
}

interface OilFormState {
  brand: string;
  product_name: string;
  sae_viscosity: string;
  approvals: string;
  bottle_size_l: string;
  price_azn: string;
  seller_name: string;
  in_stock: boolean;
  is_verified: boolean;
  is_promoted: boolean;
}

const emptyForm: OilFormState = {
  brand: "",
  product_name: "",
  sae_viscosity: "5W-30",
  approvals: "",
  bottle_size_l: "4",
  price_azn: "",
  seller_name: "",
  in_stock: true,
  is_verified: true,
  is_promoted: false,
};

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

export function OilsManager({ oils, onChange, onNotify }: OilsManagerProps) {
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<OilFormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return oils;
    return oils.filter(
      (o) =>
        o.brand.toLowerCase().includes(q) ||
        o.product_name.toLowerCase().includes(q) ||
        o.seller_name.toLowerCase().includes(q) ||
        o.sae_viscosity.toLowerCase().includes(q) ||
        o.approvals.some((a) => a.toLowerCase().includes(q)),
    );
  }, [oils, query]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (oil: Oil) => {
    setEditingId(oil.id);
    setForm({
      brand: oil.brand,
      product_name: oil.product_name,
      sae_viscosity: oil.sae_viscosity,
      approvals: oil.approvals.join(", "),
      bottle_size_l: String(oil.bottle_size_l),
      price_azn: String(oil.price_azn),
      seller_name: oil.seller_name,
      in_stock: oil.in_stock,
      is_verified: oil.is_verified,
      is_promoted: oil.is_promoted,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        brand: form.brand.trim(),
        product_name: form.product_name.trim(),
        sae_viscosity: form.sae_viscosity.trim(),
        approvals: parseApprovals(form.approvals),
        bottle_size_l: Number(form.bottle_size_l),
        price_azn: Number(form.price_azn),
        seller_name: form.seller_name.trim(),
        in_stock: form.in_stock,
        is_verified: form.is_verified,
        is_promoted: form.is_promoted,
      };

      const url = editingId ? `/api/admin/oils/${editingId}` : "/api/admin/oils";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as Oil & { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Yağ yadda saxlanmadı.", "error");
        return;
      }

      if (editingId) {
        onChange(oils.map((o) => (o.id === editingId ? data : o)));
        onNotify("Yağ məlumatı yeniləndi.");
      } else {
        onChange([data, ...oils]);
        onNotify("Yeni yağ / brend əlavə edildi.");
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

  const handleToggle = async (
    oil: Oil,
    field: "in_stock" | "is_verified" | "is_promoted",
  ) => {
    try {
      const res = await fetch(`/api/admin/oils/${oil.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: !oil[field] }),
      });
      const data = (await res.json()) as Oil & { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Yeniləmə alınmadı.", "error");
        return;
      }
      onChange(oils.map((o) => (o.id === oil.id ? data : o)));
    } catch {
      onNotify("Şəbəkə xətası baş verdi.", "error");
    }
  };

  const handleDelete = async (oil: Oil) => {
    if (!window.confirm(`${oil.brand} ${oil.product_name} (${oil.bottle_size_l}L) silinsin?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/oils/${oil.id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Silinmə alınmadı.", "error");
        return;
      }
      onChange(oils.filter((o) => o.id !== oil.id));
      onNotify("Yağ silindi.");
    } catch {
      onNotify("Şəbəkə xətası baş verdi.", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Brend, məhsul, satıcı və ya təsdiq axtar..."
            className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          Yeni yağ / brend
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">
              {editingId ? "Yağı redaktə et" : "Yeni yağ / brend əlavə et"}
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
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Brend *</span>
              <input
                required
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="məs: DemoOil Alpha"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Məhsul adı *</span>
              <input
                required
                value={form.product_name}
                onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                placeholder="məs: Pro Synt 5W-30"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">SAE Özlülük *</span>
              <input
                required
                value={form.sae_viscosity}
                onChange={(e) => setForm({ ...form, sae_viscosity: e.target.value })}
                placeholder="5W-30"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm uppercase"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-slate-700">
                Təsdiqlər (vergüllə ayırın)
              </span>
              <input
                value={form.approvals}
                onChange={(e) => setForm({ ...form, approvals: e.target.value })}
                placeholder="API-SP, ACEA-C3"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Qab həcmi (L) *</span>
              <input
                required
                type="number"
                step="0.1"
                min="0.1"
                value={form.bottle_size_l}
                onChange={(e) => setForm({ ...form, bottle_size_l: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Qiymət (AZN) *</span>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.price_azn}
                onChange={(e) => setForm({ ...form, price_azn: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-slate-700">Satıcı / Distribyutor *</span>
              <input
                required
                value={form.seller_name}
                onChange={(e) => setForm({ ...form, seller_name: e.target.value })}
                placeholder="məs: Bakı Demo Distribyutor 1"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
            <div className="flex flex-wrap items-end gap-3 sm:col-span-2">
              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={form.in_stock}
                  onChange={(e) => setForm({ ...form, in_stock: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                Stokda var
              </label>
              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={form.is_verified}
                  onChange={(e) => setForm({ ...form, is_verified: e.target.checked })}
                  className="h-4 w-4 accent-emerald-600"
                />
                Rəsmi Distribyutor
              </label>
              <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={form.is_promoted}
                  onChange={(e) => setForm({ ...form, is_promoted: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                Reklam / Tövsiyə
              </label>
            </div>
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
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Brend / Məhsul</th>
              <th className="px-3 py-3">SAE / Təsdiqlər</th>
              <th className="px-3 py-3">Qab & Qiymət</th>
              <th className="px-3 py-3">Satıcı</th>
              <th className="px-3 py-3">Status (1 klik)</th>
              <th className="px-4 py-3 text-right">Əməliyyat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((oil) => (
              <tr key={oil.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-950">{oil.brand}</p>
                  <p className="text-slate-600">{oil.product_name}</p>
                </td>
                <td className="px-3 py-3">
                  <span className="inline-block rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-400">
                    {oil.sae_viscosity}
                  </span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {oil.approvals.map((a) => (
                      <span
                        key={a}
                        className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <p className="font-bold text-slate-950">{oil.price_azn.toFixed(2)} ₼</p>
                  <p className="text-slate-500">{oil.bottle_size_l} L</p>
                </td>
                <td className="px-3 py-3 text-slate-700">{oil.seller_name}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggle(oil, "in_stock")}
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                        oil.in_stock
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {oil.in_stock ? "Stokda" : "Bitib"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggle(oil, "is_verified")}
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                        oil.is_verified
                          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <BadgeCheck className="h-3 w-3" />
                      Rəsmi
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggle(oil, "is_promoted")}
                      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                        oil.is_promoted
                          ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Megaphone className="h-3 w-3" />
                      Reklam
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(oil)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                      aria-label="Redaktə et"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(oil)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      aria-label="Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Axtarışa uyğun yağ tapılmadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
