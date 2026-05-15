import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  roleId: z.string(),
  departmentId: z.string().nullable().optional()
});

const updateSchema = z.object({
  id: z.string(),
  roleId: z.string().optional(),
  departmentId: z.string().nullable().optional(),
  active: z.boolean().optional()
});

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "admin:write");
    const [users, roles, departments] = await Promise.all([
      prisma.user.findMany({ include: { role: true, department: true }, orderBy: { createdAt: "desc" } }),
      prisma.role.findMany({ orderBy: { name: "asc" } }),
      prisma.department.findMany({ orderBy: { name: "asc" } })
    ]);
    return NextResponse.json({ users, roles, departments });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    enforceRequestGuards(req, "admin-users");
    await requireUser(req, "admin:write");
    const payload = parseJson(createSchema, await req.json());
    const user = await prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email.toLowerCase(),
        passwordHash: await hashPassword(payload.password),
        roleId: payload.roleId,
        departmentId: payload.departmentId ?? null
      }
    });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    enforceRequestGuards(req, "admin-users");
    await requireUser(req, "admin:write");
    const payload = parseJson(updateSchema, await req.json());
    const user = await prisma.user.update({
      where: { id: payload.id },
      data: {
        ...(payload.roleId ? { roleId: payload.roleId } : {}),
        ...(payload.departmentId !== undefined ? { departmentId: payload.departmentId } : {}),
        ...(payload.active !== undefined ? { active: payload.active } : {})
      }
    });
    return NextResponse.json(user);
  } catch (error) {
    return handleApiError(error);
  }
}
