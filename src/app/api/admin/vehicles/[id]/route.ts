import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import {
  AdminConflictError,
  deleteVehicle,
  updateVehicle,
} from "@/lib/data/repository";

const vehicleUpdateSchema = z
  .object({
    make: z.string().trim().min(1).max(80).optional(),
    model: z.string().trim().min(1).max(100).optional(),
    year_from: z.coerce.number().int().min(1950).max(2100).optional(),
    year_to: z.coerce.number().int().min(1950).max(2100).optional(),
    generation: z.string().trim().min(1).max(80).optional(),
  })
  .refine(
    (d) =>
      d.year_from === undefined ||
      d.year_to === undefined ||
      d.year_to >= d.year_from,
    {
      message: "Bitmə ili başlama ilindən kiçik ola bilməz.",
      path: ["year_to"],
    },
  );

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

  const parsed = vehicleUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Məlumatlar düzgün doldurulmayıb.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const updated = await updateVehicle(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Avtomobil tapılmadı." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update vehicle";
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
    const deleted = await deleteVehicle(id);
    if (!deleted) {
      return NextResponse.json({ error: "Avtomobil tapılmadı." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AdminConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    const message = error instanceof Error ? error.message : "Failed to delete vehicle";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
