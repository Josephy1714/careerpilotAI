import { PDFParse } from "pdf-parse";

export async function extractPdfText(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();

    const parser = new PDFParse({
      data: arrayBuffer,
    });

    const result = await parser.getText();

    console.log("PDF RESULT:", result);

    await parser.destroy();

    return result.text || "";

  } catch (error) {
    console.error("PDF extraction error:", error);

    throw new Error("Failed to extract PDF text.");
  }
}