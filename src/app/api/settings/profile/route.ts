import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2)
});

export async function PATCH(req: NextRequest) {
  try {
    enforceRequestGuards(req, "settings");
    const user = await requireUser(req);
    const payload = parseJson(schema, await req.json());
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name: payload.name }
    });
    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
