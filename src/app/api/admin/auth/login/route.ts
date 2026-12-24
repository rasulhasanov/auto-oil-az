import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { setAdminSessionCookie, verifyAdminCredentials } from "@/lib/auth/admin-session";
import { getAdminCredentials } from "@/lib/env";

const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Yanlış JSON sorğusu." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "İstifadəçi adı və şifrə daxil edin." },
      { status: 400 },
    );
  }

  if (!getAdminCredentials()) {
    return NextResponse.json(
      { error: "Admin giriş məlumatları serverdə tənzimlənməyib." },
      { status: 503 },
    );
  }

  const isValid = verifyAdminCredentials(parsed.data.username, parsed.data.password);
  if (!isValid) {
    return NextResponse.json(
      { error: "İstifadəçi adı və ya şifrə yanlışdır." },
      { status: 401 },
    );
  }

  const username = parsed.data.username.trim();
  const response = NextResponse.json({ ok: true, username });
  setAdminSessionCookie(response, username);
  return response;
}
