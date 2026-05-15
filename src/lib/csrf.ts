import { randomBytes, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

export const CSRF_COOKIE_NAME = "regintel_csrf";

export function createCsrfToken() {
  return randomBytes(24).toString("hex");
}

export function isValidCsrf(req: NextRequest) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return true;
  const cookieToken = req.cookies.get(CSRF_COOKIE_NAME)?.value;
  const headerToken = req.headers.get("x-csrf-token");
  if (!cookieToken || !headerToken) return false;
  const left = Buffer.from(cookieToken);
  const right = Buffer.from(headerToken);
  return left.length === right.length && timingSafeEqual(left, right);
}
