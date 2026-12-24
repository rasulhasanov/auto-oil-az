"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, Truck, Wrench, X } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { OrderMode } from "@/types/database";
import type { CompatibleOilOffer, DataSourceMode, Engine, Vehicle } from "@/types/domain";

interface OrderModalProps {
  vehicle: Vehicle;
  engine: Engine;
  offer: CompatibleOilOffer;
  dict: Dictionary;
  onClose: () => void;
}

interface OrderSuccess {
  id: string;
  whatsappUrl: string;
  source: DataSourceMode;
}

export function OrderModal({
  vehicle,
  engine,
  offer,
  dict,
  onClose,
}: OrderModalProps) {
  const [mode, setMode] = useState<OrderMode>("delivery");
  const [phone, setPhone] = useState("+994 ");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<OrderSuccess | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7) {
      setError(dict.orderModal.phoneError);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/order-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engine_id: engine.id,
          oil_id: offer.combo.primaryOilId,
          quantity_summary: offer.combo.summary,
          customer_phone: phone.trim(),
          mode,
        }),
      });

      const data = (await response.json()) as {
        id?: string;
        whatsappUrl?: string;
        source?: DataSourceMode;
        error?: string;
      };

      if (!response.ok || !data.id || !data.whatsappUrl) {
        setError(data.error ?? dict.orderModal.genericError);
        return;
      }

      setSuccess({
        id: data.id,
        whatsappUrl: data.whatsappUrl,
        source: data.source ?? "local-placeholder",
      });
    } catch {
      setError(dict.orderModal.genericError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              {dict.orderModal.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {dict.orderModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            aria-label={dict.orderModal.closeCta}
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary */}
        <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3.5 text-xs">
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">{dict.orderModal.summaryCar}</span>
            <span className="text-right font-semibold text-slate-900">
              {vehicle.make} {vehicle.model} ({engine.engine_code})
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">{dict.orderModal.summaryOil}</span>
            <span className="text-right font-semibold text-slate-900">
              {offer.brand} {offer.productName}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">{dict.orderModal.summaryCombo}</span>
            <span className="text-right font-bold text-slate-900">
              {offer.combo.summary} ({offer.combo.totalLiters}L)
            </span>
          </div>
          <div className="flex justify-between gap-3 border-t border-slate-200 pt-2 text-sm">
            <span className="font-semibold text-slate-700">
              {dict.orderModal.summaryTotal}
            </span>
            <span className="font-extrabold text-slate-950">
              {offer.combo.totalPriceAzn.toFixed(2)} ₼
            </span>
          </div>
        </div>

        {success ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h3 className="mt-2 text-base font-bold text-slate-950">
              {dict.orderModal.successTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-700">
              {dict.orderModal.successBody}
            </p>
            <p className="mt-2 font-mono text-xs font-semibold text-slate-600">
              {dict.orderModal.orderIdLabel}: {success.id.slice(0, 8)}
            </p>
            {success.source === "local-placeholder" && (
              <p className="mt-2 text-[11px] text-amber-800">
                {dict.orderModal.localStorageNote}
              </p>
            )}
            <div className="mt-4 flex flex-col gap-2">
              <a
                href={success.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                {dict.orderModal.openWhatsappCta}
              </a>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {dict.orderModal.closeCta}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700">
                {dict.orderModal.modeLabel}
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode("delivery")}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                    mode === "delivery"
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-400"
                  }`}
                >
                  <Truck className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">
                      {dict.orderModal.modeDelivery}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        mode === "delivery" ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {dict.orderModal.modeDeliveryDesc}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("shop_booking")}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                    mode === "shop_booking"
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-400"
                  }`}
                >
                  <Wrench className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">
                      {dict.orderModal.modeShop}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        mode === "shop_booking"
                          ? "text-slate-300"
                          : "text-slate-500"
                      }`}
                    >
                      {dict.orderModal.modeShopDesc}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                {dict.orderModal.phoneLabel}
              </span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={dict.orderModal.phonePlaceholder}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </label>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-70"
            >
              <MessageCircle className="h-4 w-4" />
              {isSubmitting
                ? dict.orderModal.submitting
                : dict.orderModal.submitCta}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
