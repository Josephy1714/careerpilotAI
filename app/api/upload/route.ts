import { NextResponse } from "next/server";
import { extractDocumentText } from "@/lib/document";
import { generateAiCompletion, getSafeAiError, isUsableDocument } from "@/lib/ai/service";

const analysisSchema = `{
  "title": "CV or resume title",
  "candidate": { "name": "string", "headline": "string", "contact": "string" },
  "summary": "string",
  "sections": [{ "title": "standard section heading", "bullets": ["rewritten bullet"] }],
  "analysis": "string",
  "recommendations": ["string"]
}`;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const file = formData.get("file");
    const operation = String(formData.get("operation") || "improve");
    const jobDescription = String(formData.get("jobDescription") || "");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "No valid file uploaded.",
        },
        {
          status: 400,
        }
      );
    }

    const extractedText = await extractDocumentText(file);

    if (!extractedText.trim()) {
      return NextResponse.json(
        { success: false, message: "We could not find readable text in this document." },
        { status: 422 }
      );
    }

    const task = operation === "job-match"
      ? "Analyze how the document matches the job description and propose precise improvements. Preserve the person's factual experience."
      : "Improve the document's wording, structure, clarity, and impact. Preserve every fact and never invent employers, dates, qualifications, or metrics.";

    const result = await generateAiCompletion({
      messages: [{
        role: "user",
        content: `Operation: ${operation}\n\nDocument text:\n${extractedText.slice(0, 30000)}\n\nJob description:\n${jobDescription.slice(0, 15000)}`,
      }],
      systemPrompt: `You are a meticulous CV and resume editor and professional document designer. ${task}
    Return only valid JSON matching this exact shape: ${analysisSchema}
    Use standard headings such as Professional Summary, Experience, Education, Skills, Projects, Certifications, and Interests. Make the rewritten document complete through strong hierarchy and concise achievement-focused bullets. Preserve every fact; when a detail is missing, leave it blank and add a recommendation rather than guessing.`,
      responseFormat: "json_object",
      temperature: 0.2,
      maxTokens: 2200,
    });

    if (!isUsableDocument(result.parsed)) {
      throw new Error("Invalid AI response: the generated document has no usable content.");
    }

    return NextResponse.json({
      success: true,
      message: "Document analyzed successfully.",
      fileName: file.name,
      fileType: file.type,
      extractedCharacters: extractedText.length,
      document: result.parsed,
      sourceText: extractedText,
    });

  } catch (error) {
    const safeError = getSafeAiError(error);

    return NextResponse.json(
      {
        success: false,
        message: safeError.message,
      },
      {
        status: safeError.status,
      }
    );
  }
}