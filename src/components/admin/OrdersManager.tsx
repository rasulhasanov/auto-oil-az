"use client";

import { useMemo } from "react";
import { Phone, Truck, Wrench } from "lucide-react";
import type { OrderStatus } from "@/types/database";
import type { Engine, Oil, OrderRequestRecord, Vehicle } from "@/types/domain";

interface OrdersManagerProps {
  orders: OrderRequestRecord[];
  vehicles: Vehicle[];
  engines: Engine[];
  oils: Oil[];
  onChange: (next: OrderRequestRecord[]) => void;
  onNotify: (message: string, kind?: "ok" | "error") => void;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  completed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-rose-100 text-rose-800",
};

export function OrdersManager({
  orders,
  vehicles,
  engines,
  oils,
  onChange,
  onNotify,
}: OrdersManagerProps) {
  const vehicleMap = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles]);
  const engineMap = useMemo(() => new Map(engines.map((e) => [e.id, e])), [engines]);
  const oilMap = useMemo(() => new Map(oils.map((o) => [o.id, o])), [oils]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as OrderRequestRecord & { error?: string };
      if (!res.ok) {
        onNotify(data.error ?? "Status yenilənmədi.", "error");
        return;
      }
      onChange(orders.map((o) => (o.id === orderId ? data : o)));
      onNotify("Sifariş statusu yeniləndi.");
    } catch {
      onNotify("Şəbəkə xətası baş verdi.", "error");
    }
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[780px] text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Sorğu / Tarix</th>
            <th className="px-3 py-3">Avtomobil & Mühərrik</th>
            <th className="px-3 py-3">Seçilmiş Yağ</th>
            <th className="px-3 py-3">Xidmət & Telefon</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order) => {
            const engine = engineMap.get(order.engine_id);
            const vehicle = engine ? vehicleMap.get(engine.vehicle_id) : undefined;
            const oil = oilMap.get(order.oil_id);
            return (
              <tr key={order.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 whitespace-nowrap">
                  <p className="font-mono font-bold text-slate-900">
                    #{order.id.slice(0, 8)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {new Date(order.created_at).toLocaleString("az-AZ")}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <p className="font-semibold text-slate-900">
                    {vehicle ? `${vehicle.make} ${vehicle.model}` : "Silinmiş avtomobil"}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {engine ? `${engine.label} (${engine.engine_code})` : order.engine_id.slice(0, 8)}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <p className="font-semibold text-slate-900">
                    {oil ? `${oil.brand} ${oil.product_name}` : order.oil_id.slice(0, 8)}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Qablaşdırma: <strong>{order.quantity_summary}</strong>
                  </p>
                </td>
                <td className="px-3 py-3">
                  <p className="inline-flex items-center gap-1 font-medium text-slate-800">
                    {order.mode === "delivery" ? (
                      <>
                        <Truck className="h-3.5 w-3.5 text-amber-600" />
                        Çatdırılma
                      </>
                    ) : (
                      <>
                        <Wrench className="h-3.5 w-3.5 text-sky-600" />
                        Yağdəyişmə servisi
                      </>
                    )}
                  </p>
                  <a
                    href={`tel:${order.customer_phone.replace(/\s+/g, "")}`}
                    className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-emerald-700 hover:underline"
                  >
                    <Phone className="h-3 w-3" />
                    {order.customer_phone}
                  </a>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value as OrderStatus)
                    }
                    className={`rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-bold focus:outline-none ${STATUS_BADGE[order.status]}`}
                  >
                    <option value="pending">Gözləyir (pending)</option>
                    <option value="confirmed">Təsdiqləndi (confirmed)</option>
                    <option value="completed">Tamamlandı (completed)</option>
                    <option value="cancelled">Ləğv edildi (cancelled)</option>
                  </select>
                </td>
              </tr>
            );
          })}
          {orders.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                Hələ heç bir WhatsApp sifariş sorğusu yoxdur.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
