export type AiMessageRole = "user" | "assistant" | "system";

export type AiMessage = {
  role: AiMessageRole;
  content: string;
};

export type AiResponseFormat = "text" | "json_object";

export type AiCompletionRequest = {
  messages: AiMessage[];
  systemPrompt?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: AiResponseFormat;
};

export type AiCompletionResponse = {
  content: string;
  parsed?: unknown;
};

export type StructuredAiResponse =
  | {
      status: "ready";
      [key: string]: unknown;
    }
  | {
      status: "needs_more_information";
      question: string;
      reason: string;
      [key: string]: unknown;
    };
