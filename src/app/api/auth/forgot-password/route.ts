import { createHash, randomBytes } from "crypto";
import { addMinutes } from "date-fns";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, parseJson } from "@/lib/api";
import { createNotification, isEmailConfigured } from "@/lib/notifications";

const schema = z.object({
  email: z.string().email()
});

export async function POST(req: NextRequest) {
  try {
    const payload = parseJson(schema, await req.json());
    const user = await prisma.user.findUnique({ where: { email: payload.email.toLowerCase() } });
    let developmentResetToken: string | undefined;
    if (user) {
      const token = randomBytes(24).toString("hex");
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: createHash("sha256").update(token).digest("hex"),
          expiresAt: addMinutes(new Date(), 30)
        }
      });
      await createNotification({
        userId: user.id,
        type: "INFO",
        title: "Password reset requested",
        message: `Use this reset token within 30 minutes: ${token}`,
        sendEmail: true
      });
      if (!isEmailConfigured() && process.env.NODE_ENV !== "production") {
        developmentResetToken = token;
      }
    }
    return NextResponse.json({ ok: true, developmentResetToken });
  } catch (error) {
    return handleApiError(error);
  }
}
