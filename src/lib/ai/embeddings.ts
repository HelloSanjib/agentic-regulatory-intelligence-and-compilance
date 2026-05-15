import { OpenAIEmbeddings } from "@langchain/openai";
import { getOpenAiApiKey } from "@/lib/settings";

const fallbackDimensions = 256;

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function hashToken(token: string) {
  let hash = 0;
  for (let index = 0; index < token.length; index += 1) {
    hash = (hash << 5) - hash + token.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

function normalize(vector: number[]) {
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / magnitude);
}

function localEmbedding(text: string) {
  const vector = Array.from({ length: fallbackDimensions }, () => 0);
  for (const token of tokenize(text)) {
    vector[hashToken(token) % fallbackDimensions] += 1;
  }
  return normalize(vector);
}

async function client() {
  const apiKey = await getOpenAiApiKey();
  if (!apiKey) return null;
  return new OpenAIEmbeddings({
    apiKey,
    model: process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small"
  });
}

export async function embedDocuments(texts: string[]) {
  const embeddings = await client();
  if (!embeddings) return texts.map(localEmbedding);
  return embeddings.embedDocuments(texts);
}

export async function embedQuery(text: string) {
  const embeddings = await client();
  if (!embeddings) return localEmbedding(text);
  return embeddings.embedQuery(text);
}

export function cosineSimilarity(left: number[], right: number[]) {
  const length = Math.min(left.length, right.length);
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < length; index += 1) {
    dot += left[index] * right[index];
    leftMagnitude += left[index] * left[index];
    rightMagnitude += right[index] * right[index];
  }
  return dot / ((Math.sqrt(leftMagnitude) || 1) * (Math.sqrt(rightMagnitude) || 1));
}
