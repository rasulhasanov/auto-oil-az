import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import { createEngine } from "@/lib/data/repository";

const engineCreateSchema = z.object({
  vehicle_id: z.string().uuid(),
  label: z.string().trim().min(1).max(120),
  engine_code: z.string().trim().min(1).max(60),
  power_hp: z.coerce.number().int().positive().max(2000).nullable().optional(),
  fuel_type: z.enum(["petrol", "diesel", "hybrid", "lpg"]),
  has_dpf_gpf: z.boolean().nullable().optional(),
  market: z.enum(["US", "EU", "Korea", "Japan", "China", "Global"]),
  sae_viscosity: z.string().trim().min(3).max(20),
  approvals: z.array(z.string().trim().min(1)).default([]),
  capacity_liters: z.coerce.number().positive().max(30),
  oil_filter_pn: z.string().trim().max(80).nullable().optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireAdminApiSession();
  if (auth instanceof NextResponse) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = engineCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Mühərrik məlumatları düzgün deyil.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const engine = await createEngine({
      ...parsed.data,
      power_hp: parsed.data.power_hp ?? null,
      has_dpf_gpf: parsed.data.has_dpf_gpf ?? null,
      oil_filter_pn:
        parsed.data.oil_filter_pn && parsed.data.oil_filter_pn.length > 0
          ? parsed.data.oil_filter_pn
          : null,
    });
    return NextResponse.json(engine, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create engine";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
