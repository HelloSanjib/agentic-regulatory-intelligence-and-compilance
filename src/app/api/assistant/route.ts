import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { enforceRequestGuards, handleApiError, parseJson, requireUser } from "@/lib/api";
import { retrieveRelevantChunks } from "@/lib/ai/rag";
import { answerQuestion } from "@/lib/ai/llm";

const schema = z.object({
  question: z.string().min(3)
});

export async function POST(req: NextRequest) {
  try {
    enforceRequestGuards(req, "assistant");
    await requireUser(req, "assistant:use");
    const payload = parseJson(schema, await req.json());
    const chunks = await retrieveRelevantChunks(payload.question, 4);
    const context = chunks
      .map(
        ({ chunk }) =>
          `[${chunk.regulationVersion.regulation.title} v${chunk.regulationVersion.versionNumber} / chunk ${
            chunk.chunkIndex + 1
          }]\n${chunk.content}`
      )
      .join("\n\n");
    const answer = await answerQuestion(payload.question, context);
    return NextResponse.json({
      answer,
      citations: chunks.map(({ chunk, score }) => ({
        regulationId: chunk.regulationVersion.regulationId,
        title: chunk.regulationVersion.regulation.title,
        version: chunk.regulationVersion.versionNumber,
        chunkIndex: chunk.chunkIndex,
        score: Number(score.toFixed(3))
      }))
    });
  } catch (error) {
    return handleApiError(error);
  }
}
