import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import { AdminConflictError, deleteOil, updateOil } from "@/lib/data/repository";

const oilUpdateSchema = z.object({
  brand: z.string().trim().min(1).max(80).optional(),
  product_name: z.string().trim().min(1).max(120).optional(),
  sae_viscosity: z.string().trim().min(3).max(20).optional(),
  approvals: z.array(z.string().trim().min(1)).optional(),
  bottle_size_l: z.coerce.number().positive().max(250).optional(),
  price_azn: z.coerce.number().min(0).max(50000).optional(),
  seller_name: z.string().trim().min(1).max(120).optional(),
  in_stock: z.boolean().optional(),
  is_verified: z.boolean().optional(),
  is_promoted: z.boolean().optional(),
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

  const parsed = oilUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Yağ məlumatları düzgün deyil.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const updated = await updateOil(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Yağ tapılmadı." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update oil";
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
    const deleted = await deleteOil(id);
    if (!deleted) {
      return NextResponse.json({ error: "Yağ tapılmadı." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AdminConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    const message = error instanceof Error ? error.message : "Failed to delete oil";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
