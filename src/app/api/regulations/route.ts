import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "regulations:read");
    const regulations = await prisma.regulation.findMany({
      include: {
        departments: { include: { department: true } },
        tasks: true,
        currentVersion: true
      },
      orderBy: { updatedAt: "desc" }
    });
    return NextResponse.json(regulations);
  } catch (error) {
    return handleApiError(error);
  }
}
