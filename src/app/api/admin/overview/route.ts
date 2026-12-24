import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import { getCatalog, listOrderRequests } from "@/lib/data/repository";

export async function GET() {
  const auth = await requireAdminApiSession();
  if (auth instanceof NextResponse) return auth;

  try {
    const [catalog, orders] = await Promise.all([
      getCatalog(),
      listOrderRequests(),
    ]);
    return NextResponse.json({
      source: catalog.source,
      vehicles: catalog.vehicles,
      engines: catalog.engines,
      oils: catalog.oils,
      orders,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load admin overview";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
