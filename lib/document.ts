import { extractPdfText } from "./pdf";
import { extractDocxText } from "./docx";

export async function extractDocumentText(file: File): Promise<string> {
  switch (file.type) {
    case "application/pdf":
      return await extractPdfText(file);

    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return await extractDocxText(file);

    default:
      throw new Error("Unsupported file type.");
  }
}