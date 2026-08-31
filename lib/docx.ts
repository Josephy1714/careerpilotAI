import mammoth from "mammoth";

export async function extractDocxText(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    const result = await mammoth.extractRawText({
      buffer,
    });

    return result.value.trim();

  } catch (error) {
    console.error("DOCX extraction error:", error);

    throw new Error("Failed to extract DOCX text.");
  }
}