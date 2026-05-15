import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireUser(req, "regulations:read");
    const regulation = await prisma.regulation.findUniqueOrThrow({
      where: { id: params.id },
      include: {
        currentVersion: true,
        versions: { orderBy: { versionNumber: "desc" } },
        departments: { include: { department: true } },
        insights: { orderBy: { createdAt: "desc" } },
        tasks: {
          include: {
            department: true,
            assignedUser: true,
            comments: { include: { author: true } },
            evidenceFiles: true
          }
        },
        workflows: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { steps: true }
        }
      }
    });
    return NextResponse.json(regulation);
  } catch (error) {
    return handleApiError(error);
  }
}
