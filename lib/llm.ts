/**
 * lib/llm.ts
 * Provider-agnostic LLM wrapper.
 * - Defaults to OpenAI (process.env.LLM_PROVIDER !== 'gemini')
 * - If LLM_PROVIDER === 'gemini', tries Gemini via @google/generative-ai (if available)
 *
 * Notes:
 * - Uses OPENAI_API_KEY or GEMINI_API_KEY from environment.
 * - Do NOT hardcode keys.
 */

import OpenAI from "openai";

const PROVIDER = (process.env.LLM_PROVIDER || "openai").toLowerCase();

export async function generateChatCompletion(
  messages: { role: string; content: string }[],
  opts: { model?: string; max_tokens?: number } = {}
) {
  if (PROVIDER === "gemini") {
    // Lazy import to avoid hard dependency unless requested
    const { GoogleGenerativeAI } = await import("@google/generative-ai").catch(
      () => ({ GoogleGenerativeAI: undefined })
    );
    if (!GoogleGenerativeAI)
      throw new Error(
        "Gemini provider requested but @google/generative-ai is not installed."
      );
    const gen = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
    const modelName = opts.model || "gemini-pro";
    const model = gen.getGenerativeModel({ model: modelName });
    const prompt = messages
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n\n");
    const result = await model.generateContent(prompt);
    const r = result.response;
    const txt = r.text();
    return { text: txt };
  } else {
    // OpenAI path
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: opts.model || "gpt-4o",
      messages: messages.map((m) => ({
        role: m.role as any,
        content: m.content,
      })),
      max_tokens: opts.max_tokens ?? 800,
    });
    const text = response.choices?.[0]?.message?.content ?? "";
    return { text };
  }
}

export async function generateJSONCompletion(
  systemPrompt: string,
  userPrompt: string,
  opts: { model?: string; max_tokens?: number } = {}
) {
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
  const r = await generateChatCompletion(messages, opts);
  // Attempt parse
  try {
    // Strip code fences if present
    const cleaned = r.text.replace(/```json\n?|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error("LLM returned non-JSON or unparsable JSON");
  }
}
