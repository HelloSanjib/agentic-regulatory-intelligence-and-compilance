import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";
import { compareRegulationText } from "@/lib/comparison";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "regulations:read");
    const previousVersionId = req.nextUrl.searchParams.get("previousVersionId");
    const nextVersionId = req.nextUrl.searchParams.get("nextVersionId");
    if (!previousVersionId || !nextVersionId) {
      return NextResponse.json({ error: "Both version ids are required" }, { status: 422 });
    }
    const [previousVersion, nextVersion] = await Promise.all([
      prisma.regulationVersion.findUniqueOrThrow({ where: { id: previousVersionId } }),
      prisma.regulationVersion.findUniqueOrThrow({ where: { id: nextVersionId } })
    ]);
    return NextResponse.json(
      compareRegulationText(previousVersion.extractedText, nextVersion.extractedText)
    );
  } catch (error) {
    return handleApiError(error);
  }
}
