import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import { createVehicle } from "@/lib/data/repository";

const vehicleCreateSchema = z
  .object({
    make: z.string().trim().min(1).max(80),
    model: z.string().trim().min(1).max(100),
    year_from: z.coerce.number().int().min(1950).max(2100),
    year_to: z.coerce.number().int().min(1950).max(2100),
    generation: z.string().trim().min(1).max(80),
  })
  .refine((d) => d.year_to >= d.year_from, {
    message: "Bitmə ili başlama ilindən kiçik ola bilməz.",
    path: ["year_to"],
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

  const parsed = vehicleCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Məlumatlar düzgün doldurulmayıb.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const vehicle = await createVehicle(parsed.data);
    return NextResponse.json(vehicle, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create vehicle";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
