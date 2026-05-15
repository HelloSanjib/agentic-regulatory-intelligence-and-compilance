import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "audit:read");
    const logs = await prisma.auditLog.findMany({
      include: { actor: true },
      orderBy: { createdAt: "desc" },
      take: 200
    });
    return NextResponse.json(logs);
  } catch (error) {
    return handleApiError(error);
  }
}
