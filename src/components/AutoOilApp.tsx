"use client";

import { useMemo, useRef, useState } from "react";
import { getDictionary } from "@/i18n";
import { matchCompatibleOilOffers } from "@/lib/matching/compatibility";
import type {
  CatalogData,
  CompatibleOilOffer,
  Engine,
  Vehicle,
} from "@/types/domain";
import { LookupTabs, type LookupTabId } from "./LookupTabs";
import { OilResultsList } from "./OilResultsList";
import { OrderModal } from "./OrderModal";
import { ProCodeSearch } from "./ProCodeSearch";
import { VehiclePicker } from "./VehiclePicker";
import { VinLookupTab } from "./VinLookupTab";

interface AutoOilAppProps {
  catalog: CatalogData;
  whatsappPhone: string;
}

export function AutoOilApp({ catalog, whatsappPhone }: AutoOilAppProps) {
  const dict = getDictionary("az");
  const [activeTab, setActiveTab] = useState<LookupTabId>("vehicle");
  const [selected, setSelected] = useState<{
    vehicle: Vehicle;
    engine: Engine;
  } | null>(null);
  const [orderingOffer, setOrderingOffer] = useState<CompatibleOilOffer | null>(
    null,
  );
  const resultsRef = useRef<HTMLDivElement>(null);

  const compatibleOffers = useMemo(() => {
    if (!selected) return [];
    return matchCompatibleOilOffers(selected.engine, catalog.oils);
  }, [catalog.oils, selected]);

  const handleEngineSelected = (vehicle: Vehicle, engine: Engine) => {
    setSelected({ vehicle, engine });
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="space-y-4">
        <LookupTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          dict={dict}
        />

        {activeTab === "vehicle" && (
          <VehiclePicker
            vehicles={catalog.vehicles}
            engines={catalog.engines}
            whatsappPhone={whatsappPhone}
            dict={dict}
            onEngineSelected={handleEngineSelected}
          />
        )}

        {activeTab === "proCode" && (
          <ProCodeSearch
            vehicles={catalog.vehicles}
            engines={catalog.engines}
            dict={dict}
            onEngineSelected={handleEngineSelected}
          />
        )}

        {activeTab === "vin" && (
          <VinLookupTab
            dict={dict}
            onFallbackToVehiclePicker={() => setActiveTab("vehicle")}
          />
        )}
      </div>

      <div ref={resultsRef}>
        {selected && (
          <OilResultsList
            vehicle={selected.vehicle}
            engine={selected.engine}
            offers={compatibleOffers}
            dict={dict}
            onOrder={(offer) => setOrderingOffer(offer)}
            onBackToSelection={() => {
              setSelected(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </div>

      {selected && orderingOffer && (
        <OrderModal
          vehicle={selected.vehicle}
          engine={selected.engine}
          offer={orderingOffer}
          dict={dict}
          onClose={() => setOrderingOffer(null)}
        />
      )}

      <footer className="mt-12 border-t border-slate-200 pt-5 text-center text-xs text-slate-500">
        {dict.footer.note}
      </footer>
    </main>
  );
}
