import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, requireUser } from "@/lib/api";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    enforceRequestGuards(req, "evidence-verify");
    const user = await requireUser(req, "tasks:approve");
    const evidence = await prisma.evidenceFile.update({
      where: { id: params.id },
      data: { verified: true }
    });
    await logAudit({
      actorId: user.id,
      action: "EVIDENCE_VERIFIED",
      entityType: "EVIDENCE",
      entityId: evidence.id,
      req
    });
    return NextResponse.json(evidence);
  } catch (error) {
    return handleApiError(error);
  }
}
