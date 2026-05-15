import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { ApiError, handleApiError, parseJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  departmentId: z.string().optional()
});

export async function POST(req: NextRequest) {
  try {
    const limited = rateLimit(`signup:${req.headers.get("x-forwarded-for") ?? "local"}`, 6, 60_000);
    if (!limited.allowed) throw new ApiError("Too many signup attempts", 429);
    const payload = parseJson(schema, await req.json());
    const existing = await prisma.user.findUnique({
      where: { email: payload.email.toLowerCase() }
    });
    if (existing) throw new ApiError("Email already registered", 409);
    const employeeRole = await prisma.role.findUniqueOrThrow({ where: { name: "EMPLOYEE" } });
    const user = await prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email.toLowerCase(),
        passwordHash: await hashPassword(payload.password),
        roleId: employeeRole.id,
        departmentId: payload.departmentId
      }
    });
    await logAudit({
      actorId: user.id,
      action: "SIGNUP",
      entityType: "USER",
      entityId: user.id,
      req
    });
    return NextResponse.json({ id: user.id }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
