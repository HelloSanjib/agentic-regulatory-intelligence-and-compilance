import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";
import { logAudit } from "@/lib/audit";

const updateSchema = z.object({
  status: z.enum(["PENDING", "IN_REVIEW", "APPROVED", "REJECTED", "OVERDUE", "ESCALATED"]).optional(),
  assignedUserId: z.string().nullable().optional(),
  dueDate: z.string().optional()
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    enforceRequestGuards(req, "tasks");
    const user = await requireUser(req, "tasks:write");
    const payload = parseJson(updateSchema, await req.json());
    const task = await prisma.task.update({
      where: { id: params.id },
      data: {
        ...(payload.status ? { status: payload.status } : {}),
        ...(payload.assignedUserId !== undefined ? { assignedUserId: payload.assignedUserId } : {}),
        ...(payload.dueDate ? { dueDate: new Date(payload.dueDate) } : {})
      }
    });
    await logAudit({
      actorId: user.id,
      action: "TASK_UPDATED",
      entityType: "TASK",
      entityId: task.id,
      metadata: payload,
      req
    });
    return NextResponse.json(task);
  } catch (error) {
    return handleApiError(error);
  }
}
