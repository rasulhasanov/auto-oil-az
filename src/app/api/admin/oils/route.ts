import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import { createOil } from "@/lib/data/repository";

const oilCreateSchema = z.object({
  brand: z.string().trim().min(1).max(80),
  product_name: z.string().trim().min(1).max(120),
  sae_viscosity: z.string().trim().min(3).max(20),
  approvals: z.array(z.string().trim().min(1)).default([]),
  bottle_size_l: z.coerce.number().positive().max(250),
  price_azn: z.coerce.number().min(0).max(50000),
  seller_name: z.string().trim().min(1).max(120),
  in_stock: z.boolean().default(true),
  is_verified: z.boolean().default(false),
  is_promoted: z.boolean().default(false),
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

  const parsed = oilCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Yağ məlumatları düzgün deyil.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const oil = await createOil(parsed.data);
    return NextResponse.json(oil, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create oil";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
