import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import PDFDocument from "pdfkit";

type ExportSection = { title?: string; content?: string; bullets?: string[] };
type ExportDocument = {
  title?: string;
  candidate?: { name?: string; headline?: string; contact?: string };
  summary?: string;
  sections?: ExportSection[];
};

function cleanDocument(value: unknown): ExportDocument {
  if (!value || typeof value !== "object") {
    throw new Error("A generated document is required.");
  }

  const document = value as ExportDocument;
  const sections = Array.isArray(document.sections)
    ? document.sections.filter((section) => section && typeof section.content === "string")
    : [];

  if (!sections.length && !document.summary) {
    throw new Error("The generated document has no content to export.");
  }

  return { ...document, sections };
}

async function createPdf(document: ExportDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ margin: 54 });
    const chunks: Buffer[] = [];

    pdf.on("data", (chunk: Buffer) => chunks.push(chunk));
    pdf.on("end", () => resolve(Buffer.concat(chunks)));
    pdf.on("error", reject);

    pdf.fillColor("#0f766e").rect(54, 45, 487, 6).fill();
    pdf.fillColor("#172033").fontSize(22).font("Helvetica-Bold").text(document.candidate?.name || document.title || "Career document");
    if (document.candidate?.headline) {
      pdf.moveDown(0.25).fillColor("#0f766e").fontSize(10).font("Helvetica-Bold").text(document.candidate.headline.toUpperCase());
    }
    if (document.candidate?.contact) {
      pdf.moveDown(0.2).fillColor("#475569").fontSize(9.5).font("Helvetica").text(document.candidate.contact);
    }
    if (document.summary) {
      pdf.moveDown().fillColor("#0f766e").fontSize(10).font("Helvetica-Bold").text("PROFESSIONAL PROFILE");
      pdf.moveDown(0.25).fillColor("#334155").fontSize(10.5).font("Helvetica").text(document.summary, { lineGap: 4 });
    }
    for (const section of document.sections || []) {
      pdf.moveDown().fillColor("#0f766e").fontSize(11).font("Helvetica-Bold").text((section.title || "Section").toUpperCase());
      pdf.moveDown(0.3).fillColor("#334155").fontSize(10.5).font("Helvetica");
      if (section.bullets?.length) {
        for (const bullet of section.bullets) pdf.text(`• ${bullet}`, { lineGap: 3, indent: 10 });
      } else {
        pdf.text(section.content || "", { lineGap: 3 });
      }
    }
    pdf.end();
  });
}

async function createDocx(document: ExportDocument): Promise<Buffer> {
  const children = [
    new Paragraph({ text: document.candidate?.name || document.title || "Career document", heading: HeadingLevel.TITLE }),
    ...(document.candidate?.headline ? [new Paragraph({ children: [new TextRun({ text: document.candidate.headline, bold: true, color: "0F766E" })] })] : []),
    ...(document.candidate?.contact ? [new Paragraph({ children: [new TextRun(document.candidate.contact)] })] : []),
    ...(document.summary ? [new Paragraph({ text: "Professional Profile", heading: HeadingLevel.HEADING_1 }), new Paragraph({ children: [new TextRun(document.summary)] })] : []),
    ...(document.sections || []).flatMap((section) => [
      new Paragraph({ text: section.title || "Section", heading: HeadingLevel.HEADING_1 }),
      ...(section.bullets?.length
        ? section.bullets.map((bullet) => new Paragraph({ text: bullet, bullet: { level: 0 } }))
        : [new Paragraph({ children: [new TextRun(section.content || "")] })]),
    ]),
  ];

  return Packer.toBuffer(new Document({ sections: [{ children }] }));
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { format?: string; document?: unknown };
    const document = cleanDocument(body.document);
    const format = body.format === "docx" ? "docx" : body.format === "pdf" ? "pdf" : "";

    if (!format) {
      return Response.json({ success: false, message: "Choose PDF or DOCX." }, { status: 400 });
    }

    const buffer = format === "pdf" ? await createPdf(document) : await createDocx(document);
    const extension = format === "pdf" ? "pdf" : "docx";
    const contentType = format === "pdf"
      ? "application/pdf"
      : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="career-document.${extension}"`,
      },
    });
  } catch (error) {
    return Response.json(
      { success: false, message: error instanceof Error ? error.message : "Export failed." },
      { status: 400 }
    );
  }
}