import { prisma } from "@/lib/prisma";

export async function getSetting(key: string) {
  const setting = await prisma.systemSetting.findUnique({ where: { key } });
  return setting?.value ?? null;
}

export async function getOpenAiApiKey() {
  return (await getSetting("openai_api_key")) ?? process.env.OPENAI_API_KEY ?? "";
}
