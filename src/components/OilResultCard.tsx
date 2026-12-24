"use client";

import {
  BadgeCheck,
  CheckCircle2,
  Megaphone,
  MessageCircle,
  Package,
  Store,
  XCircle,
} from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { CompatibleOilOffer } from "@/types/domain";

interface OilResultCardProps {
  offer: CompatibleOilOffer;
  capacityLiters: number;
  dict: Dictionary;
  onOrder: (offer: CompatibleOilOffer) => void;
}

export function OilResultCard({
  offer,
  capacityLiters,
  dict,
  onOrder,
}: OilResultCardProps) {
  const breakdownText = offer.combo.items
    .map((item) => {
      const sizeStr = Number.isInteger(item.bottleSizeL)
        ? `${item.bottleSizeL}L`
        : `${item.bottleSizeL}L`;
      return `${item.count}×${sizeStr} (${item.subtotalAzn.toFixed(0)}₼)`;
    })
    .join(" + ");

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ${
        offer.isPromoted && offer.inStock
          ? "border-amber-300 ring-1 ring-amber-200"
          : "border-slate-200"
      } ${!offer.inStock ? "opacity-75" : ""}`}
    >
      {/* Top badges */}
      <div className="flex flex-wrap items-center gap-1.5">
        {offer.isPromoted && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
            <Megaphone className="h-3 w-3" />
            {dict.results.promotedBadge}
          </span>
        )}
        {offer.isVerified ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
            <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
            {dict.results.verifiedBadge}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {dict.results.unverifiedLabel}
          </span>
        )}
        <span
          className={`ml-auto inline-flex items-center gap-1 text-[11px] font-semibold ${
            offer.inStock ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {offer.inStock ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <XCircle className="h-3.5 w-3.5" />
          )}
          {offer.inStock ? dict.results.inStock : dict.results.outOfStock}
        </span>
      </div>

      {/* Product title & specs */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {offer.brand}
          </p>
          <h3 className="text-base font-bold text-slate-950 sm:text-lg">
            {offer.productName}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-md bg-slate-950 px-2 py-0.5 text-xs font-bold text-amber-400">
              {offer.saeViscosity}
            </span>
            {offer.approvals.map((app) => (
              <span
                key={app}
                className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700"
              >
                {app}
              </span>
            ))}
          </div>
          <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-slate-600">
            <Store className="h-3.5 w-3.5 text-slate-400" />
            <span>
              {dict.results.sellerLabel}:{" "}
              <strong className="font-semibold text-slate-800">
                {offer.sellerName}
              </strong>
            </span>
          </p>
        </div>

        {/* Price + combo box */}
        <div className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:min-w-[215px] sm:items-end">
          <div className="flex w-full items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <Package className="h-3.5 w-3.5 text-amber-600" />
              {dict.results.comboLabel}
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-950">
              {offer.combo.summary}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 sm:text-right">
            {dict.results.totalVolumePrefix}: {offer.combo.totalLiters}L (
            {dict.results.neededVolumePrefix}: {capacityLiters}L
            {offer.combo.excessLiters > 0
              ? `, +${offer.combo.excessLiters}L ${dict.results.excessLabel}`
              : ""}
            )
          </p>
          <p className="text-[11px] font-medium text-slate-500 sm:text-right">
            {breakdownText}
          </p>
          <div className="mt-1 flex w-full items-baseline justify-between border-t border-slate-200 pt-2 sm:flex-col sm:items-end sm:gap-0">
            <span className="text-[11px] font-medium text-slate-500">
              {dict.results.totalPriceLabel}
            </span>
            <span className="text-xl font-extrabold text-slate-950">
              {offer.combo.totalPriceAzn.toFixed(2)} ₼
            </span>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-4">
        <button
          type="button"
          disabled={!offer.inStock}
          onClick={() => onOrder(offer)}
          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            offer.inStock
              ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
              : "cursor-not-allowed bg-slate-200 text-slate-500"
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          {offer.inStock
            ? dict.results.orderWhatsappCta
            : dict.results.outOfStockCta}
        </button>
      </div>
    </article>
  );
}
