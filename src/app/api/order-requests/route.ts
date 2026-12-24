import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOrderRequest, getCatalog } from "@/lib/data/repository";
import { getWhatsAppBusinessPhone } from "@/lib/env";
import { isOilCompatibleWithEngine, matchCompatibleOilOffers } from "@/lib/matching/compatibility";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

const orderRequestSchema = z.object({
  engine_id: z.string().uuid(),
  oil_id: z.string().uuid(),
  quantity_summary: z.string().trim().min(1).max(120),
  customer_phone: z
    .string()
    .trim()
    .refine((val) => val.replace(/\D/g, "").length >= 7, {
      message: "Customer phone must contain at least 7 digits",
    }),
  mode: z.enum(["delivery", "shop_booking"]),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = orderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const catalog = await getCatalog();
    const engine = catalog.engines.find((e) => e.id === parsed.data.engine_id);
    if (!engine) {
      return NextResponse.json({ error: "Engine not found" }, { status: 404 });
    }
    const vehicle = catalog.vehicles.find((v) => v.id === engine.vehicle_id);
    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }
    const oil = catalog.oils.find((o) => o.id === parsed.data.oil_id);
    if (!oil) {
      return NextResponse.json({ error: "Oil not found" }, { status: 404 });
    }

    // Strict server-side compatibility guard: never allow ordering an incompatible oil.
    if (!isOilCompatibleWithEngine(engine, oil)) {
      return NextResponse.json(
        { error: "Selected oil is not compatible with this engine" },
        { status: 422 },
      );
    }

    const offers = matchCompatibleOilOffers(engine, catalog.oils);
    const matchedOffer = offers.find(
      (offer) =>
        offer.combo.primaryOilId === oil.id ||
        offer.combo.items.some((item) => item.oilId === oil.id),
    );

    const { record, source } = await createOrderRequest(parsed.data);
    const vehicleName = `${vehicle.make} ${vehicle.model} (${vehicle.year_from}-${vehicle.year_to})`;
    const totalPriceAzn = matchedOffer ? matchedOffer.combo.totalPriceAzn : oil.price_azn;

    const whatsappUrl = buildWhatsAppOrderUrl({
      phoneDigits: getWhatsAppBusinessPhone(),
      orderId: record.id.slice(0, 8),
      vehicleName,
      engineLabel: engine.label,
      engineCode: engine.engine_code,
      oilName: `${oil.brand} ${oil.product_name}`,
      saeViscosity: oil.sae_viscosity,
      quantitySummary: record.quantity_summary,
      totalPriceAzn,
      sellerName: oil.seller_name,
      mode: record.mode,
      customerPhone: record.customer_phone,
    });

    return NextResponse.json(
      {
        id: record.id,
        status: record.status,
        source,
        whatsappUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Order request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
