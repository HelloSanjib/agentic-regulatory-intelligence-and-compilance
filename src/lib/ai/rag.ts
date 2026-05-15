import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { prisma } from "@/lib/prisma";
import { cosineSimilarity, embedDocuments, embedQuery } from "@/lib/ai/embeddings";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1200,
  chunkOverlap: 180
});

export async function chunkAndStore(regulationVersionId: string, text: string) {
  const chunks = await splitter.splitText(text);
  const embeddings = await embedDocuments(chunks);

  await prisma.documentChunk.deleteMany({ where: { regulationVersionId } });
  await prisma.documentChunk.createMany({
    data: chunks.map((content, chunkIndex) => ({
      regulationVersionId,
      chunkIndex,
      content,
      embedding: embeddings[chunkIndex]
    }))
  });

  return chunks.length;
}

export async function retrieveRelevantChunks(query: string, limit = 5) {
  const queryEmbedding = await embedQuery(query);
  const chunks = await prisma.documentChunk.findMany({
    include: {
      regulationVersion: {
        include: {
          regulation: true
        }
      }
    }
  });

  return chunks
    .map((chunk) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding as number[])
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}
