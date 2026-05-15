import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";

const schema = z.object({
  openaiApiKey: z.string().optional()
});

export async function GET(req: NextRequest) {
  try {
    await requireUser(req, "admin:write");
    const [openaiSetting, aiInsightCount, workflowCount] = await Promise.all([
      prisma.systemSetting.findUnique({ where: { key: "openai_api_key" } }),
      prisma.aIInsight.count(),
      prisma.workflowRun.count()
    ]);
    return NextResponse.json({
      openaiConfigured: Boolean(openaiSetting?.value || process.env.OPENAI_API_KEY),
      maskedOpenaiKey: openaiSetting?.value ? `${openaiSetting.value.slice(0, 6)}...` : "",
      aiInsightCount,
      workflowCount
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    enforceRequestGuards(req, "admin-settings");
    const user = await requireUser(req, "admin:write");
    const payload = parseJson(schema, await req.json());
    if (payload.openaiApiKey !== undefined) {
      await prisma.systemSetting.upsert({
        where: { key: "openai_api_key" },
        update: {
          value: payload.openaiApiKey,
          secret: true,
          updatedBy: user.id
        },
        create: {
          key: "openai_api_key",
          value: payload.openaiApiKey,
          secret: true,
          updatedBy: user.id
        }
      });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
