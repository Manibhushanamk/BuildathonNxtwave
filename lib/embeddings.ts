/**
 * lib/embeddings.ts
 * - Provider-agnostic embeddings helper with in-memory caching (TTL)
 * - Default provider: OpenAI text-embedding-3-small
 * - If LLM_PROVIDER === 'gemini', will attempt to use Gemini embedding API
 *
 * Note: In-memory cache is ephemeral (suitable for Vercel preview/cold start). Use Redis for production persistence.
 */

import OpenAI from "openai";
import crypto from "crypto";

type EmbRecord = {
  id: string;
  chunk: string;
  embedding: number[];
  createdAt: number;
};

const CACHE = new Map<string, EmbRecord[]>();
const TTL = 1000 * 60 * 30; // 30 minutes

const PROVIDER = (process.env.LLM_PROVIDER || "openai").toLowerCase();

function now() {
  return Date.now();
}

export function simpleChunk(text: string, size = 900, overlap = 100) {
  // reuse chunker logic lightly
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += size - overlap) {
    chunks.push(text.slice(i, i + size));
    if (chunks.length >= 30) break;
  }
  return chunks;
}

export async function getEmbeddingsForDoc(docId: string, text: string) {
  const cached = CACHE.get(docId);
  if (cached && now() - cached[0].createdAt < TTL) return cached;

  const chunks = simpleChunk(text);
  const records: EmbRecord[] = [];

  if (PROVIDER === "gemini") {
    // Gemini path
    const { GoogleGenerativeAI } = await import("@google/generative-ai").catch(
      () => ({ GoogleGenerativeAI: undefined })
    );
    if (!GoogleGenerativeAI)
      throw new Error(
        "Gemini requested but @google/generative-ai not installed"
      );
    const gen = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
    const model = gen.getGenerativeModel({ model: "embedding-001" });
    for (const chunk of chunks) {
      const res = await model.embedContent(chunk);
      const embedding = res.embedding?.values ?? [];
      records.push({
        id: crypto.randomUUID(),
        chunk,
        embedding,
        createdAt: now(),
      });
    }
  } else {
    // OpenAI path
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    // OpenAI batch embeddings: split into reasonable batches if needed
    for (const chunk of chunks) {
      const r = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: chunk,
      });
      const embedding = r.data?.[0]?.embedding ?? [];
      records.push({
        id: crypto.randomUUID(),
        chunk,
        embedding,
        createdAt: now(),
      });
    }
  }

  CACHE.set(docId, records);
  return records;
}

export function cosine(a: number[], b: number[]) {
  let dot = 0,
    na = 0,
    nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += (a[i] || 0) * (b[i] || 0);
    na += (a[i] || 0) ** 2;
    nb += (b[i] || 0) ** 2;
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-12);
}
