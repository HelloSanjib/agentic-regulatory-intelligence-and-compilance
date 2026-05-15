import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, signAuthToken, verifyPassword } from "@/lib/auth";
import { CSRF_COOKIE_NAME, createCsrfToken } from "@/lib/csrf";
import { ApiError, handleApiError, parseJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(req: NextRequest) {
  try {
    const limited = rateLimit(`login:${req.headers.get("x-forwarded-for") ?? "local"}`, 10, 60_000);
    if (!limited.allowed) throw new ApiError("Too many login attempts", 429);
    const payload = parseJson(schema, await req.json());
    const user = await prisma.user.findUnique({
      where: { email: payload.email.toLowerCase() },
      include: { role: true, department: true }
    });
    if (!user || !(await verifyPassword(payload.password, user.passwordHash))) {
      throw new ApiError("Invalid credentials", 401);
    }

    const token = await signAuthToken({
      sub: user.id,
      email: user.email,
      role: user.role.name,
      departmentId: user.departmentId
    });
    const csrfToken = createCsrfToken();
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });
    await logAudit({
      actorId: user.id,
      action: "LOGIN",
      entityType: "USER",
      entityId: user.id,
      req
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.name,
        department: user.department?.name ?? null
      }
    });
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 12,
      path: "/"
    });
    response.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 12,
      path: "/"
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
