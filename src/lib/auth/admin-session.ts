import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminCredentials, getAdminSessionSecret } from "@/lib/env";

export const ADMIN_SESSION_COOKIE = "autooil_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

interface SessionPayload {
  username: string;
  exp: number;
}

export function safeEqualString(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a, "utf8").digest();
  const digestB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(digestA, digestB);
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload, "utf8").digest("base64url");
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const creds = getAdminCredentials();
  if (!creds) return false;
  const userMatch = safeEqualString(username.trim(), creds.username);
  const passMatch = safeEqualString(password, creds.password);
  return userMatch && passMatch;
}

export function createAdminSessionToken(username: string, nowMs: number = Date.now()): string {
  const secret = getAdminSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is required in production.");
  }

  const payload: SessionPayload = {
    username,
    exp: nowMs + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null,
  nowMs: number = Date.now(),
): SessionPayload | null {
  if (!token) return null;
  const secret = getAdminSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSignature = signPayload(encodedPayload, secret);
  if (!safeEqualString(signature, expectedSignature)) {
    return null;
  }

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof (parsed as SessionPayload).username !== "string" ||
      typeof (parsed as SessionPayload).exp !== "number"
    ) {
      return null;
    }

    const payload = parsed as SessionPayload;
    if (!Number.isFinite(payload.exp) || payload.exp <= nowMs) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ username: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const verified = verifyAdminSessionToken(token);
  if (!verified) return null;
  return { username: verified.username };
}

export function setAdminSessionCookie(response: NextResponse, username: string): void {
  const token = createAdminSessionToken(username);
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdminApiSession(): Promise<{ username: string } | NextResponse> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "İcazəsiz giriş. Zəhmət olmasa admin panelə daxil olun." },
      { status: 401 },
    );
  }
  return session;
}
