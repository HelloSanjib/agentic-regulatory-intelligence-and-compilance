import { createHash } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { ApiError, handleApiError, parseJson } from "@/lib/api";

const schema = z.object({
  token: z.string().min(16),
  password: z.string().min(8)
});

export async function POST(req: NextRequest) {
  try {
    const payload = parseJson(schema, await req.json());
    const tokenHash = createHash("sha256").update(payload.token).digest("hex");
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { tokenHash }
    });
    if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
      throw new ApiError("Reset token is invalid or expired", 400);
    }
    await prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash: await hashPassword(payload.password) }
    });
    await prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() }
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
