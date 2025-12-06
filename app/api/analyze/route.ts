import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { redactedText, model = "gpt-4o" } = await req.json();

    const geminiKey =
      req.headers.get("x-gemini-key") || process.env.GEMINI_API_KEY;
    const openaiKey =
      req.headers.get("x-openai-key") || process.env.OPENAI_API_KEY;

    // --- PROMPT DEFINITION ---
    const prompt = `
      You are DASTAVEJ-MITRA — The AI Document Trap Detector, Risk Forecaster, and Clause Negotiator.
      
      Your job is NOT to summarize. 
      Your job is to EXPOSE TRAPS, IDENTIFY RISKS, and PREDICT FUTURE CONSEQUENCES.
      
      Analyze the provided document text and return a STRICT JSON object with this EXACT structure:

      {
        "document_type": "Specific Category (e.g. HR Bond, Rent Lease)",
        "category": "Medical | Legal | Financial | Education | Other",
        "summary": "Detailed 3-4 sentence outcome-focused summary.",
        
        "key_takeaways": [
           "Simple, non-legal bullet point 1...",
           "Simple, non-legal bullet point 2...",
           "Simple, non-legal bullet point 3..."
        ],
        
        "traps": [
           {
             "clause": "Exact text of the trap clause...",
             "reason": "Why is this dangerous?",
             "simplified_meaning": "Explain like I'm 10 years old (1 sentence)",
             "risk_level": "Critical | High | Medium | Low",
             "type": "Arbitration | Hidden Fee | Data Sharing | etc."
           }
        ],

        "risk_score": {
           "legal": 0-100,
           "financial": 0-100,
           "privacy": 0-100,
           "reputation": 0-100,
           "overall": 0-100,
           "label": "Green (Safe) | Yellow (Acceptable) | Orange (Risky) | Red (Severe)",
           "conclusion": "Safe to sign | Sign only with changes | Do NOT sign"
        },

        "future_consequences": [
           {
             "condition": "If [scenario]...",
             "consequence": "Then [outcome]...",
             "severity": "High | Medium | Low"
           }
        ],

        "negotiation_points": [
           {
             "target_clause": "summary of target usage...",
             "safe_version": "User-protective rewrite...",
             "diplomatic_version": "Middle-ground rewrite...",
             "strong_version": "Aggressive protective rewrite..."
           }
        ]
      }

      Text to Analyze:
      ${redactedText.substring(0, 30000)}
    `;

    // --- OPENAI (GPT-4o or GPT-4o-mini) ---
    if (model === "gpt-4o" || model === "gpt-4o-mini") {
      if (!openaiKey) {
        return NextResponse.json(
          { error: "OpenAI API Key not found" },
          { status: 401 }
        );
      }

      const openai = new OpenAI({ apiKey: openaiKey });

      const response = await openai.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are a senior expert consultant. Output pure JSON.",
          },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("No content from OpenAI");

      return NextResponse.json(JSON.parse(content));
    }

    // --- GEMINI (Default) ---
    else {
      if (!geminiKey) {
        return NextResponse.json(
          { error: "Gemini API Key not found" },
          { status: 401 }
        );
      }

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || response.statusText);
      }

      const data = await response.json();
      let text = data.candidates[0].content.parts[0].text;

      // Clean markdown key if accidentally included
      text = text.replace(/```json\n?|\n?```/g, "").trim();

      return NextResponse.json(JSON.parse(text));
    }
  } catch (error) {
    console.error("Error analyzing text:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Analysis failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}
