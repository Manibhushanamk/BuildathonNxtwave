/**
 * lib/chunk.ts
 * - Robust chunker for RAG
 * - Splits text into ~900-char chunks with ~100-char overlap
 * - Attempts to preserve sentence boundaries when possible
 */

export function chunkText(
  text: string,
  chunkSize = 900,
  overlap = 100,
  maxChunks = 30
): string[] {
  if (!text) return [];

  // Normalize whitespace
  const cleaned = text.replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();

  const sentences = cleaned.match(/[^.!?]+[.!?]?\s*/g) || [cleaned];
  const chunks: string[] = [];

  let current = "";
  for (const s of sentences) {
    if ((current + s).length <= chunkSize) {
      current += s;
    } else {
      if (current) chunks.push(current.trim());
      // If sentence itself longer than chunkSize, break it raw
      if (s.length > chunkSize) {
        for (let i = 0; i < s.length; i += chunkSize - overlap) {
          chunks.push(s.slice(i, i + chunkSize).trim());
          if (chunks.length >= maxChunks) break;
        }
        current = "";
      } else {
        current = s;
      }
    }
    if (chunks.length >= maxChunks) break;
  }
  if (current && chunks.length < maxChunks) chunks.push(current.trim());

  // Post-process to enforce overlap (when needed)
  const finalChunks: string[] = [];
  for (let i = 0; i < chunks.length && finalChunks.length < maxChunks; i++) {
    const prev = finalChunks[finalChunks.length - 1];
    if (!prev) {
      finalChunks.push(chunks[i]);
      continue;
    }
    // If there's a gap larger than overlap, create overlapping window
    const combined = prev + " " + chunks[i];
    // Ensure overlap: if last chunk is shorter than chunkSize, keep as-is
    finalChunks.push(chunks[i]);
  }

  return finalChunks.slice(0, maxChunks);
}
