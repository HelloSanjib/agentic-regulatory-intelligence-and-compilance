import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, requireUser } from "@/lib/api";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    enforceRequestGuards(req, "approve");
    const user = await requireUser(req, "tasks:approve");
    const task = await prisma.task.update({
      where: { id: params.id },
      data: {
        status: "APPROVED",
        approvedById: user.id,
        approvedAt: new Date()
      }
    });
    await logAudit({
      actorId: user.id,
      action: "TASK_APPROVED",
      entityType: "TASK",
      entityId: task.id,
      req
    });
    return NextResponse.json(task);
  } catch (error) {
    return handleApiError(error);
  }
}
