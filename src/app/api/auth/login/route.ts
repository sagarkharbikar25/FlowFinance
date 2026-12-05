import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, AppError } from "@/server/lib/errors";
import { assertRateLimit } from "@/server/lib/ratelimit";
import {
  SESSION_COOKIE,
  createSessionToken,
  verifyAdminCredentials,
} from "@/server/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    assertRateLimit(`login:${ip}`, 15, 60_000);

    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    if (!verifyAdminCredentials(email, password)) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    const token = createSessionToken(email.trim().toLowerCase());
    const response = NextResponse.json({
      data: { access_token: token, email: email.trim().toLowerCase() },
    });

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (err) {
    return errorResponse(err);
  }
}
