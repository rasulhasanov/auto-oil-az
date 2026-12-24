import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import {
  AdminConflictError,
  deleteEngine,
  updateEngine,
} from "@/lib/data/repository";

const engineUpdateSchema = z.object({
  vehicle_id: z.string().uuid().optional(),
  label: z.string().trim().min(1).max(120).optional(),
  engine_code: z.string().trim().min(1).max(60).optional(),
  power_hp: z.coerce.number().int().positive().max(2000).nullable().optional(),
  fuel_type: z.enum(["petrol", "diesel", "hybrid", "lpg"]).optional(),
  has_dpf_gpf: z.boolean().nullable().optional(),
  market: z.enum(["US", "EU", "Korea", "Japan", "China", "Global"]).optional(),
  sae_viscosity: z.string().trim().min(3).max(20).optional(),
  approvals: z.array(z.string().trim().min(1)).optional(),
  capacity_liters: z.coerce.number().positive().max(30).optional(),
  oil_filter_pn: z.string().trim().max(80).nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApiSession();
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = engineUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Mühərrik məlumatları düzgün deyil.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const payload = {
      ...parsed.data,
      ...(parsed.data.oil_filter_pn !== undefined
        ? {
            oil_filter_pn:
              parsed.data.oil_filter_pn && parsed.data.oil_filter_pn.length > 0
                ? parsed.data.oil_filter_pn
                : null,
          }
        : {}),
    };
    const updated = await updateEngine(id, payload);
    if (!updated) {
      return NextResponse.json({ error: "Mühərrik tapılmadı." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update engine";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApiSession();
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
  try {
    const deleted = await deleteEngine(id);
    if (!deleted) {
      return NextResponse.json({ error: "Mühərrik tapılmadı." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AdminConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    const message = error instanceof Error ? error.message : "Failed to delete engine";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
