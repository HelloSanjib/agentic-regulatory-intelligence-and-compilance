import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AUTH_COOKIE_NAME,
  signAuthToken,
  verifyAuthToken,
  type AuthTokenPayload
} from "@/lib/auth-token";

export { AUTH_COOKIE_NAME, signAuthToken, verifyAuthToken, type AuthTokenPayload };

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function getUserFromRequest(req: NextRequest) {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const payload = await verifyAuthToken(token);
    return prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true, department: true }
    });
  } catch {
    return null;
  }
}
