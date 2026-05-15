import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";
import { logAudit } from "@/lib/audit";

const createSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  regulationId: z.string(),
  departmentId: z.string(),
  assignedUserId: z.string().optional(),
  dueDate: z.string(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
});

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "tasks:read");
    const status = req.nextUrl.searchParams.get("status");
    const departmentId = req.nextUrl.searchParams.get("departmentId");
    const tasks = await prisma.task.findMany({
      where: {
        ...(status ? { status: status as never } : {}),
        ...(departmentId ? { departmentId } : {})
      },
      include: {
        regulation: true,
        department: true,
        assignedUser: true,
        comments: true,
        evidenceFiles: true
      },
      orderBy: { dueDate: "asc" }
    });
    return NextResponse.json(tasks);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    enforceRequestGuards(req, "tasks");
    const user = await requireUser(req, "tasks:write");
    const payload = parseJson(createSchema, await req.json());
    const task = await prisma.task.create({
      data: {
        ...payload,
        dueDate: new Date(payload.dueDate)
      }
    });
    await logAudit({
      actorId: user.id,
      action: "TASK_CREATED",
      entityType: "TASK",
      entityId: task.id,
      metadata: { title: task.title },
      req
    });
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
