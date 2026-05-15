import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, requireUser } from "@/lib/api";
import { checksum, parseDocument } from "@/lib/document-parser";
import { processRegulation } from "@/lib/ai/agents";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    enforceRequestGuards(req, "upload");
    const user = await requireUser(req, "regulations:write");
    const formData = await req.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") ?? "");
    const regulator = String(formData.get("regulator") ?? "");
    const sourceReference = String(formData.get("sourceReference") ?? "");
    const existingRegulationId = formData.get("regulationId");
    if (!(file instanceof File) || !title || !regulator || !sourceReference) {
      return NextResponse.json({ error: "Missing upload fields" }, { status: 422 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const extractedText = await parseDocument(buffer, file.name);
    const uploadsDir = path.join(process.cwd(), "storage", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    const storedName = `${randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const filePath = path.join(uploadsDir, storedName);
    await writeFile(filePath, buffer);

    const regulation = existingRegulationId
      ? await prisma.regulation.findUniqueOrThrow({ where: { id: String(existingRegulationId) } })
      : await prisma.regulation.create({
          data: {
            title,
            regulator,
            sourceReference
          }
        });
    const versionCount = await prisma.regulationVersion.count({
      where: { regulationId: regulation.id }
    });
    const version = await prisma.regulationVersion.create({
      data: {
        regulationId: regulation.id,
        versionNumber: versionCount + 1,
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        filePath,
        extractedText,
        checksum: checksum(buffer)
      }
    });
    await prisma.regulation.update({
      where: { id: regulation.id },
      data: {
        title,
        regulator,
        sourceReference,
        currentVersionId: version.id
      }
    });
    await logAudit({
      actorId: user.id,
      action: existingRegulationId ? "REGULATION_VERSION_UPLOADED" : "REGULATION_UPLOADED",
      entityType: "REGULATION",
      entityId: regulation.id,
      metadata: { fileName: file.name, version: version.versionNumber },
      req
    });
    await processRegulation(regulation.id, version.id);
    return NextResponse.json({ regulationId: regulation.id }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
