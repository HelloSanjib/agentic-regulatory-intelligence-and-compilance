import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, requireUser } from "@/lib/api";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    enforceRequestGuards(req, "notifications");
    const user = await requireUser(req);
    const ownedNotification = await prisma.notification.findFirstOrThrow({
      where: { id: params.id, userId: user.id }
    });
    const notification = await prisma.notification.update({
      where: { id: ownedNotification.id },
      data: { readAt: new Date() }
    });
    return NextResponse.json(notification);
  } catch (error) {
    return handleApiError(error);
  }
}
