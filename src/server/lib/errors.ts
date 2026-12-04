import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function errorResponse(err: unknown): NextResponse {
  if (err instanceof AppError) {
    return NextResponse.json(
      { error: { code: err.code, message: err.message } },
      { status: err.status }
    );
  }

  if (err instanceof ZodError) {
    const first = err.issues[0];
    const field = first?.path.join(".") || "input";
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: `${field}: ${first?.message ?? "Invalid input"}`,
        },
      },
      { status: 400 }
    );
  }

  if (err instanceof SyntaxError) {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Malformed JSON body" } },
      { status: 400 }
    );
  }

  console.error("[API_ERROR]", err);
  return NextResponse.json(
    { error: { code: "INTERNAL_ERROR", message: "Unexpected server error" } },
    { status: 500 }
  );
}
