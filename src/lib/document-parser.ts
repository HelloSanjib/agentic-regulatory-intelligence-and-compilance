import { createHash } from "crypto";
import mammoth from "mammoth";
import pdf from "pdf-parse";
import { normalizeText } from "@/lib/utils";

export async function parseDocument(buffer: Buffer, fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (extension === "pdf") {
    const result = await pdf(buffer);
    return normalizeText(result.text);
  }
  if (extension === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return normalizeText(result.value);
  }
  if (extension === "txt") {
    return normalizeText(buffer.toString("utf8"));
  }
  throw new Error("Unsupported document format");
}

export function checksum(buffer: Buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}
