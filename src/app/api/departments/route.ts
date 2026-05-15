import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2),
  description: z.string().min(4)
});

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "departments:read");
    const departments = await prisma.department.findMany({
      include: {
        users: true,
        tasks: true,
        regulations: { include: { regulation: true } }
      },
      orderBy: { name: "asc" }
    });
    return NextResponse.json(departments);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    enforceRequestGuards(req, "departments");
    await requireUser(req, "admin:write");
    const payload = parseJson(schema, await req.json());
    const department = await prisma.department.create({ data: payload });
    return NextResponse.json(department, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
