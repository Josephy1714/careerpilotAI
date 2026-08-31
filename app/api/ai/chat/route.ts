import { NextResponse } from "next/server";
import { generateAiCompletion, getSafeAiError, isUsableDocument } from "@/lib/ai/service";
import type { AiCompletionRequest } from "@/lib/ai/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AiCompletionRequest>;

    const messages = body.messages;
    const systemPrompt = body.systemPrompt;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request: a message history is required.",
        },
        { status: 400 }
      );
    }

    const result = await generateAiCompletion({
      messages,
      systemPrompt,
      model: body.model,
      temperature: body.temperature,
      maxTokens: body.maxTokens,
      responseFormat: body.responseFormat,
    });

    if (body.responseFormat === "json_object" && !isUsableDocument(result.parsed)) {
      throw new Error("Invalid AI response: the generated document has no usable content.");
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    const safeError = getSafeAiError(error);

    return NextResponse.json(
      {
        success: false,
        message: safeError.message,
      },
      { status: safeError.status }
    );
  }
}
