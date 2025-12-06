import { NextRequest, NextResponse } from "next/server";
import pdf from "pdf-parse";
import mammoth from "mammoth";
import { redactPII } from "@/lib/redact";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    let rawText = "";
    const buffer = Buffer.from(await file.arrayBuffer());

    // --- STRATEGY SELECTION BASED ON FILE TYPE ---
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    // 1. PDF
    if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
      const data = await pdf(buffer);
      rawText = data.text;
    }
    // 2. DOCX (Word)
    else if (
      fileType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith(".docx")
    ) {
      const result = await mammoth.extractRawText({ buffer });
      rawText = result.value;
      if (result.messages.length > 0) {
        console.warn("Mammoth messages:", result.messages);
      }
    }
    // 3. TXT (Plain Text)
    else if (fileType === "text/plain" || fileName.endsWith(".txt")) {
      rawText = buffer.toString("utf-8");
    }
    // 4. Unsupported
    else {
      return NextResponse.json(
        { error: "Unsupported file type. Please upload PDF, DOCX, or TXT." },
        { status: 400 }
      );
    }

    // --- PROCESSING ---
    if (!rawText.trim()) {
      return NextResponse.json(
        { error: "No text could be extracted from the document." },
        { status: 400 }
      );
    }

    const redactedText = redactPII(rawText);

    return NextResponse.json({ rawText, redactedText });
  } catch (error) {
    console.error("Error processing document:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to process document: ${msg}` },
      { status: 500 }
    );
  }
}
