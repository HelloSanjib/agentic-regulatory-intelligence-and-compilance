import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getUserFromRequest } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { isValidCsrf } from "@/lib/csrf";
import { rateLimit } from "@/lib/rate-limit";

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

export async function requireUser(req: NextRequest, permission?: string) {
  const user = await getUserFromRequest(req);
  if (!user || !user.active) throw new ApiError("Authentication required", 401);
  if (permission && !hasPermission(user.role.name, permission)) {
    throw new ApiError("Insufficient permissions", 403);
  }
  return user;
}

export function enforceRequestGuards(req: NextRequest, key = "global") {
  const identifier = `${key}:${req.headers.get("x-forwarded-for") ?? "local"}`;
  const limited = rateLimit(identifier);
  if (!limited.allowed) throw new ApiError("Rate limit exceeded", 429);
  if (!isValidCsrf(req)) throw new ApiError("Invalid CSRF token", 403);
}

export function parseJson<T extends z.ZodTypeAny>(schema: T, payload: unknown): z.infer<T> {
  const result = schema.safeParse(payload);
  if (!result.success) throw new ApiError(result.error.issues[0]?.message ?? "Invalid payload", 422);
  return result.data;
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
}
