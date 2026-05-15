import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, requireUser } from "@/lib/api";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    enforceRequestGuards(req, "evidence");
    const user = await requireUser(req, "tasks:write");
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Evidence file is required" }, { status: 422 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const evidenceDir = path.join(process.cwd(), "storage", "evidence");
    await mkdir(evidenceDir, { recursive: true });
    const storedName = `${randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const filePath = path.join(evidenceDir, storedName);
    await writeFile(filePath, buffer);
    const evidence = await prisma.evidenceFile.create({
      data: {
        taskId: params.id,
        uploadedById: user.id,
        fileName: file.name,
        filePath,
        mimeType: file.type || "application/octet-stream",
        fileSize: buffer.length
      }
    });
    await logAudit({
      actorId: user.id,
      action: "EVIDENCE_UPLOADED",
      entityType: "TASK",
      entityId: params.id,
      metadata: { evidenceId: evidence.id, fileName: evidence.fileName },
      req
    });
    return NextResponse.json(evidence, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
