import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";

export async function POST(req: NextRequest) {
  try {
    const analysis = await req.json();

    const doc = new PDFDocument();
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));

    doc
      .font("Helvetica-Bold")
      .fontSize(24)
      .text("Dastavej-Mitra", { align: "center" });
    doc
      .fontSize(10)
      .font("Helvetica")
      .text("The Privacy-First Document Guardian", { align: "center" });
    doc.moveDown(2);

    doc
      .font("Helvetica-Bold")
      .fontSize(18)
      .text("Document Analysis Report", { align: "center" });
    doc
      .fontSize(10)
      .font("Helvetica")
      .text(`Generated on: ${new Date().toLocaleDateString()}`, {
        align: "center",
      });
    doc.moveDown(2);

    // Document Type
    doc.rect(50, doc.y, 500, 30).fill("#f3f4f6");
    doc
      .fillColor("black")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text(`Document Type: ${analysis.document_type}`, 60, doc.y - 20);
    doc.moveDown(2);

    // Summary
    doc
      .fillColor("black")
      .font("Helvetica-Bold")
      .fontSize(14)
      .text("Executive Summary");
    doc.moveDown(0.5);
    doc
      .font("Helvetica")
      .fontSize(11)
      .text(analysis.summary, { align: "justify", lineGap: 2 });
    doc.moveDown(2);

    // Key Takeaways
    if (analysis.key_takeaways && analysis.key_takeaways.length > 0) {
      doc
        .fillColor("#059669") // Emerald
        .font("Helvetica-Bold")
        .fontSize(12)
        .text("Quick Understanding:");
      doc.moveDown(0.5);

      analysis.key_takeaways.forEach((pt: string) => {
        doc.fillColor("black").font("Helvetica").fontSize(10).text(`• ${pt}`);
        doc.moveDown(0.3);
      });
      doc.moveDown(2);
    }
    // Risk Score
    if (analysis.risk_score) {
      doc
        .rect(50, doc.y, 500, 60)
        .fill(analysis.risk_score.overall > 75 ? "#fef2f2" : "#f0fdf4");
      doc
        .fillColor(analysis.risk_score.overall > 75 ? "#dc2626" : "#16a34a")
        .font("Helvetica-Bold")
        .fontSize(16)
        .text(
          `${analysis.risk_score.label} (${analysis.risk_score.overall}/100)`,
          60,
          doc.y - 45
        );

      doc
        .fillColor("black")
        .font("Helvetica")
        .fontSize(12)
        .text(analysis.risk_score.conclusion, 60, doc.y + 5);

      doc.moveDown(4);
    }

    // Traps
    if (Array.isArray(analysis.traps) && analysis.traps.length > 0) {
      doc
        .font("Helvetica-Bold")
        .fontSize(14)
        .fillColor("#dc2626")
        .text("WARNING: Detected Traps");
      doc.moveDown(0.5);

      analysis.traps.forEach((trap: any) => {
        doc
          .fillColor("black")
          .font("Helvetica-Bold")
          .fontSize(11)
          .text(`[${trap.risk_level} Risk] ${trap.type}`);

        doc
          .font("Helvetica-Oblique")
          .fontSize(10)
          .text(`"${trap.clause}"`, { indent: 10, oblique: true });

        doc
          .font("Helvetica")
          .fontSize(10)
          .text(`Reason: ${trap.reason}`, { indent: 10, align: "justify" });

        if (trap.simplified_meaning) {
          doc.moveDown(0.2);
          doc
            .fillColor("#4b5563") // Gray-600
            .font("Helvetica-Oblique")
            .fontSize(9)
            .text(`Common Person Explanation: ${trap.simplified_meaning}`, {
              indent: 10,
              align: "justify",
            });
        }

        doc.moveDown(1);
      });
      doc.moveDown(1);
    }

    // Future Consequences
    if (
      Array.isArray(analysis.future_consequences) &&
      analysis.future_consequences.length > 0
    ) {
      doc
        .font("Helvetica-Bold")
        .fontSize(14)
        .fillColor("#7c3aed") // Purple
        .text("Future Consequences Simulation");
      doc.moveDown(0.5);

      analysis.future_consequences.forEach((fut: any) => {
        doc
          .fillColor("black")
          .font("Helvetica-Bold")
          .fontSize(11)
          .text(`IF: ${fut.condition}`);
        doc
          .font("Helvetica")
          .fontSize(10)
          .text(`THEN: ${fut.consequence}`, { indent: 15 });
        doc.moveDown(0.5);
      });
    }

    // Footer
    const bottom = doc.page.height - 50;
    doc
      .fillColor("black")
      .fontSize(8)
      .text(
        "Disclaimer: This analysis is AI-generated and does not constitute legal advice. Please consult a professional.",
        50,
        bottom,
        { align: "center", width: 500 }
      );
    doc.end();

    const pdfBuffer = await new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
    });

    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="summary.pdf"',
      },
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "PDF generation failed" },
      { status: 500 }
    );
  }
}
