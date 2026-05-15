import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  body: z.string().min(2)
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    enforceRequestGuards(req, "comments");
    const user = await requireUser(req, "tasks:write");
    const payload = parseJson(schema, await req.json());
    const comment = await prisma.comment.create({
      data: {
        taskId: params.id,
        authorId: user.id,
        body: payload.body
      },
      include: { author: true }
    });
    await logAudit({
      actorId: user.id,
      action: "TASK_COMMENTED",
      entityType: "TASK",
      entityId: params.id,
      metadata: { commentId: comment.id },
      req
    });
    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
