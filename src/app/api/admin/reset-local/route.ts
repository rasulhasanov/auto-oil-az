import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/admin-session";
import { resetLocalCatalog } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/env";

export async function POST() {
  const auth = await requireAdminApiSession();
  if (auth instanceof NextResponse) return auth;

  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Sıfırlama yalnız lokal rejimdə mümkündür." },
      { status: 400 },
    );
  }

  try {
    await resetLocalCatalog();
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to reset catalog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
