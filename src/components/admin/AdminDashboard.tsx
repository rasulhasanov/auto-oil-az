"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Car,
  ClipboardList,
  Droplets,
  ExternalLink,
  LogOut,
  RotateCcw,
  Wrench,
} from "lucide-react";
import type {
  DataSourceMode,
  Engine,
  Oil,
  OrderRequestRecord,
  Vehicle,
} from "@/types/domain";
import { EnginesManager } from "./EnginesManager";
import { OilsManager } from "./OilsManager";
import { OrdersManager } from "./OrdersManager";
import { VehiclesManager } from "./VehiclesManager";

type AdminTab = "oils" | "vehicles" | "engines" | "orders";

interface AdminDashboardProps {
  username: string;
  source: DataSourceMode;
  initialVehicles: Vehicle[];
  initialEngines: Engine[];
  initialOils: Oil[];
  initialOrders: OrderRequestRecord[];
}

export function AdminDashboard({
  username,
  source,
  initialVehicles,
  initialEngines,
  initialOils,
  initialOrders,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("oils");
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [engines, setEngines] = useState(initialEngines);
  const [oils, setOils] = useState(initialOils);
  const [orders, setOrders] = useState(initialOrders);
  const [notice, setNotice] = useState<{ message: string; kind: "ok" | "error" } | null>(
    null,
  );

  const notify = (message: string, kind: "ok" | "error" = "ok") => {
    setNotice({ message, kind });
    setTimeout(() => {
      setNotice((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleResetLocal = async () => {
    if (
      !window.confirm(
        "Lokal kataloqu ilkin demo vəziyyətinə qaytarmaq istəyirsiniz? Bütün lokal kataloq dəyişiklikləri sıfırlanacaq.",
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/reset-local", { method: "POST" });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      notify(data.error ?? "Sıfırlama uğursuz oldu.", "error");
      return;
    }
    const overviewRes = await fetch("/api/admin/overview");
    if (overviewRes.ok) {
      const data = (await overviewRes.json()) as {
        vehicles: Vehicle[];
        engines: Engine[];
        oils: Oil[];
        orders: OrderRequestRecord[];
      };
      setVehicles(data.vehicles);
      setEngines(data.engines);
      setOils(data.oils);
      setOrders(data.orders);
      notify("Kataloq ilkin demo məlumatlarına qaytarıldı.");
    }
  };

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;

  const tabs: Array<{ id: AdminTab; label: string; count: number; icon: typeof Droplets }> = [
    { id: "oils", label: "Yağlar & Brendlər", count: oils.length, icon: Droplets },
    { id: "vehicles", label: "Avtomobillər", count: vehicles.length, icon: Car },
    { id: "engines", label: "Mühərriklər", count: engines.length, icon: Wrench },
    { id: "orders", label: "Sifarişlər", count: orders.length, icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold sm:text-lg">
                AutoOil AZ — Admin Panel
              </h1>
              <p className="text-[11px] text-slate-400">
                İstifadəçi: <span className="text-slate-200">{username}</span> ·{" "}
                {source === "supabase" ? "Supabase Postgres" : "Lokal JSON (.local-data/)"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Sayta bax
            </Link>
            {source === "local-placeholder" && (
              <button
                type="button"
                onClick={handleResetLocal}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Demo sıfırla
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-800 px-3 text-xs font-semibold text-white hover:bg-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıxış
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {notice && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              notice.kind === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {notice.message}
          </div>
        )}

        {/* KPI cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Avtomobillər</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-950">{vehicles.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Mühərriklər</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-950">{engines.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Yağ SKU-ları</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-950">{oils.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Gözləyən sifarişlər</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">
              {pendingOrdersCount}
            </p>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-slate-200/80 p-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold whitespace-nowrap transition ${
                  active
                    ? "bg-white text-slate-950 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-amber-100 text-amber-900" : "bg-slate-300/70 text-slate-700"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        {activeTab === "oils" && (
          <OilsManager oils={oils} onChange={setOils} onNotify={notify} />
        )}
        {activeTab === "vehicles" && (
          <VehiclesManager
            vehicles={vehicles}
            engines={engines}
            onVehiclesChange={setVehicles}
            onEnginesChange={setEngines}
            onNotify={notify}
          />
        )}
        {activeTab === "engines" && (
          <EnginesManager
            vehicles={vehicles}
            engines={engines}
            onChange={setEngines}
            onNotify={notify}
          />
        )}
        {activeTab === "orders" && (
          <OrdersManager
            orders={orders}
            vehicles={vehicles}
            engines={engines}
            oils={oils}
            onChange={setOrders}
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}
