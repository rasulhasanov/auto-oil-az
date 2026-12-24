import { NextRequest, NextResponse } from "next/server";
import { getCatalog, searchEnginesByCode } from "@/lib/data/repository";
import { matchCompatibleOilOffers } from "@/lib/matching/compatibility";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const engineId = searchParams.get("engineId")?.trim();
    const code = searchParams.get("code")?.trim();

    if (code) {
      const result = await searchEnginesByCode(code);
      return NextResponse.json(result);
    }

    const catalog = await getCatalog();

    if (engineId) {
      const engine = catalog.engines.find((e) => e.id === engineId);
      if (!engine) {
        return NextResponse.json(
          { error: "Engine not found" },
          { status: 404 },
        );
      }
      const vehicle = catalog.vehicles.find((v) => v.id === engine.vehicle_id);
      if (!vehicle) {
        return NextResponse.json(
          { error: "Vehicle not found" },
          { status: 404 },
        );
      }
      const offers = matchCompatibleOilOffers(engine, catalog.oils);
      return NextResponse.json({
        source: catalog.source,
        vehicle,
        engine,
        offers,
      });
    }

    return NextResponse.json(catalog);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lookup failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
