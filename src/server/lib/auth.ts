import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { AppError } from "./errors";

export const SESSION_COOKIE = "flowfinance_session";
const SESSION_TTL_SEC = 60 * 60 * 24; // 24 hours

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new AppError(
      500,
      "MISCONFIGURED_ENV",
      "Missing environment variable: AUTH_SECRET"
    );
  }
  return secret;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const expectedEmail = process.env.ADMIN_EMAIL ?? "admin@flowfinance.in";
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword) {
    throw new AppError(
      500,
      "MISCONFIGURED_ENV",
      "Missing environment variable: ADMIN_PASSWORD"
    );
  }
  return (
    safeEqual(email.trim().toLowerCase(), expectedEmail.trim().toLowerCase()) &&
    safeEqual(password, expectedPassword)
  );
}

export function createSessionToken(email: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = Buffer.from(JSON.stringify({ sub: email, exp })).toString(
    "base64url"
  );
  const sig = createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { sub: string } | null {
  try {
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;
    const expectedSig = createHmac("sha256", getAuthSecret())
      .update(payload)
      .digest("base64url");
    if (!safeEqual(sig, expectedSig)) return null;

    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { sub?: string; exp?: number };

    if (!decoded.sub || !decoded.exp) return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return { sub: decoded.sub };
  } catch {
    return null;
  }
}

export async function requireAuth(request: Request): Promise<{ userId: string }> {
  const authHeader = request.headers.get("authorization");
  let token: string | undefined;

  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(SESSION_COOKIE)?.value;
  }

  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  return { userId: session.sub };
}
