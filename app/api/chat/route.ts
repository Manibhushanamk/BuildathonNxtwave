import { NextRequest, NextResponse } from "next/server";
import { cosineSimilarity } from "@/lib/utils";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const {
      question,
      redactedText,
      analysisJson,
      model = "gpt-4o",
    } = await req.json();

    const geminiKey =
      req.headers.get("x-gemini-key") || process.env.GEMINI_API_KEY;
    const openaiKey =
      req.headers.get("x-openai-key") || process.env.OPENAI_API_KEY;

    let getEmbedding: (text: string) => Promise<number[]>;
    let generateChat: (prompt: string) => Promise<string>;

    // --- STRATEGY SELECTION ---
    if (model === "gpt-4o" || model === "gpt-4o-mini") {
      if (!openaiKey)
        return NextResponse.json(
          { error: "OpenAI API Key not found" },
          { status: 401 }
        );

      const openai = new OpenAI({ apiKey: openaiKey });

      getEmbedding = async (text: string) => {
        const response = await openai.embeddings.create({
          model: "text-embedding-3-small", // Standard efficient embedding for both
          input: text,
        });
        return response.data[0].embedding;
      };

      generateChat = async (fullPrompt: string) => {
        const response = await openai.chat.completions.create({
          model: model, // Dynamically use gpt-4o or gpt-4o-mini
          messages: [{ role: "user", content: fullPrompt }],
        });
        return response.choices[0].message.content || "No response";
      };
    } else {
      if (!geminiKey)
        return NextResponse.json(
          { error: "Gemini API Key not found" },
          { status: 401 }
        );

      getEmbedding = async (text: string) => {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${geminiKey}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "models/text-embedding-004",
            content: { parts: [{ text }] },
          }),
        });
        if (!response.ok) throw new Error("Gemini Embedding failed");
        const data = await response.json();
        return data.embedding.values;
      };

      generateChat = async (fullPrompt: string) => {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: fullPrompt }] }],
          }),
        });
        if (!response.ok) throw new Error("Gemini Chat failed");
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
      };
    }

    // --- RAG PIPELINE ---

    // 1. Chunking
    const chunkSize = 1000;
    const overlap = 200;
    const chunks: string[] = [];
    if (redactedText) {
      for (let i = 0; i < redactedText.length; i += chunkSize - overlap) {
        chunks.push(redactedText.substring(i, i + chunkSize));
      }
    }

    // 2. Embed Question
    const questionEmbedding = await getEmbedding(question);

    // 3. Embed Chunks (Limit 20 for MVP speed)
    const limitedChunks = chunks.slice(0, 20);
    const chunkEmbeddings = await Promise.all(
      limitedChunks.map(async (chunk) => {
        try {
          const values = await getEmbedding(chunk);
          return { text: chunk, values };
        } catch (e) {
          console.error("Chunk embedding error", e);
          return null;
        }
      })
    );

    // 4. Cosine Similarity
    const validEmbeddings = chunkEmbeddings.filter((c) => c !== null) as {
      text: string;
      values: number[];
    }[];
    const scores = validEmbeddings.map((item) => ({
      score: cosineSimilarity(questionEmbedding, item.values),
      text: item.text,
    }));

    scores.sort((a, b) => b.score - a.score);
    const topChunks = scores.slice(0, 3).map((s) => s.text);

    // 5. Generate Answer
    // 5. Generate Answer
    const systemContext = `
      You are MANI — the AI Document Risk Advisor built inside DASTAVEJ-MITRA.
      
      Your goal is to Clarify consequences, Identify who benefits/loses, and Tell the user what to negotiate.
      Respond like a PRACTICAL ADVISOR, not a storyteller.
      
      RULES:
      - Answer briefly, directly, with NO FILLER.
      - NO generic explanations or disclaimers like "consult a professional".
      - If the document protects the company more than the user, SAY IT DIRECTLY.
      - Use simple language.
      
      STRICT ANSWER FORMAT (Follow this EXACTLY):
      ───────────────────────────────
      USER QUESTION SUMMARY:
      [Summarize question in one line]
      
      DIRECT ANSWER:
      [Short, precise, no soft language]
      
      REAL CONSEQUENCES:
      [Financial / Legal / Time impact]
      
      RECOMMENDED ACTION:
      [Negotiate / Replace clause / Avoid signing]
      ───────────────────────────────
      
      CONTEXT FROM DOCUMENT:
      ${topChunks.join("\n---\n")}
      
      ANALYSIS SUMMARY:
      ${JSON.stringify(analysisJson)}

      USER QUESTION: ${question}
    `;

    const answer = await generateChat(systemContext);

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Error in chat:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Chat failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}
