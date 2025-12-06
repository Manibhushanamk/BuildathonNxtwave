import { NextRequest, NextResponse } from "next/server";
import pdf from "pdf-parse";
import { redactPII } from "@/lib/redact";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const data = await pdf(buffer);
    const rawText = data.text;
    const redactedText = redactPII(rawText);

    return NextResponse.json({ rawText, redactedText });
  } catch (error) {
    console.error("Error processing PDF:", error);
    return NextResponse.json(
      { error: "Failed to process PDF" },
      { status: 500 }
    );
  }
}
