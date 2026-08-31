import { createOpenRouterClient, OPENROUTER_DEFAULT_MODEL } from "./openrouter";
import type {
  AiCompletionRequest,
  AiCompletionResponse,
  StructuredAiResponse,
} from "./types";

export function getSafeAiError(error: unknown): { status: number; message: string } {
  if (error instanceof Error) {
    const message = error.message;

    if (message.includes("OPENROUTER_API_KEY")) {
      return { status: 500, message: "The AI service is not configured correctly." };
    }

    if (message.includes("rate limit") || message.includes("429")) {
      return { status: 429, message: "The AI service is temporarily rate-limited. Please try again in a moment." };
    }

    if (message.includes("model") || message.includes("not available")) {
      return { status: 503, message: "The selected AI model is currently unavailable. Please try again." };
    }

    if (message.includes("Invalid AI response") || message.includes("JSON")) {
      return { status: 502, message: "The AI returned an invalid response. Please try again." };
    }

    if (message.includes("Invalid request")) {
      return { status: 400, message: "The AI request was invalid." };
    }

    return { status: 500, message: "Something went wrong while contacting the AI service." };
  }

  return { status: 500, message: "Something went wrong while contacting the AI service." };
}

function parseJsonContent(content: string): StructuredAiResponse {
  const trimmed = content.trim();
  const withoutFence = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");

  try {
    const parsed = JSON.parse(withoutFence) as StructuredAiResponse;

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("not an object");
    }

    return parsed;
  } catch {
    throw new Error("Invalid AI response: expected valid JSON.");
  }
}

export function isUsableDocument(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const document = value as Record<string, unknown>;
  const hasSummary = typeof document.summary === "string" && document.summary.trim().length > 0;
  const hasSections = Array.isArray(document.sections) && document.sections.some((section) => (
    section && typeof section === "object" && (
      (typeof (section as Record<string, unknown>).content === "string"
        && ((section as Record<string, unknown>).content as string).trim().length > 0)
      || (Array.isArray((section as Record<string, unknown>).bullets)
        && ((section as Record<string, unknown>).bullets as unknown[]).some((bullet) => typeof bullet === "string" && bullet.trim().length > 0))
    )
  ));

  return hasSummary || hasSections;
}

export async function generateAiCompletion(
  request: AiCompletionRequest
): Promise<AiCompletionResponse> {
  const messages = [...request.messages];

  if (request.systemPrompt) {
    messages.unshift({ role: "system", content: request.systemPrompt });
  }

  if (!messages.length) {
    throw new Error("Invalid request: messages are required.");
  }

  const client = createOpenRouterClient();

  const completion = await client.chat.completions.create({
    model: request.model ?? OPENROUTER_DEFAULT_MODEL,
    temperature: request.temperature ?? 0.7,
    max_tokens: request.maxTokens ?? 500,
    response_format:
      request.responseFormat === "json_object"
        ? { type: "json_object" }
        : undefined,
    messages: messages.map((message) => ({
      role: message.role,
      content: message.content,
    })),
  });

  const content = completion.choices?.[0]?.message?.content;

  if (!content || typeof content !== "string") {
    throw new Error("Invalid AI response: empty or missing message content.");
  }

  if (request.responseFormat === "json_object") {
    return { content, parsed: parseJsonContent(content) };
  }

  return { content };
}
