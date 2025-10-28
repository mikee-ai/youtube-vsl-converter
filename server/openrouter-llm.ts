import OpenAI from "openai";

// OpenRouter configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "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";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

// Default model - you can change this to any OpenRouter model
// Popular options:
// - "anthropic/claude-3.5-sonnet" (best quality)
// - "meta-llama/llama-3.1-70b-instruct" (fast, cheap)
// - "openai/gpt-4o" (OpenAI's latest)
// - "google/gemini-pro-1.5" (Google's model)
const DEFAULT_MODEL = "meta-llama/llama-3.1-70b-instruct";

const openai = new OpenAI({
  apiKey: OPENROUTER_API_KEY,
  baseURL: OPENROUTER_BASE_URL,
  defaultHeaders: {
    "HTTP-Referer": "https://youtube-vsl-converter.app", // Optional: for rankings
    "X-Title": "YouTube VSL Converter", // Optional: show in rankings
  },
});

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

interface LLMOptions {
  messages: Message[];
  model?: string;
  temperature?: number;
  max_tokens?: number;
  response_format?: {
    type: "json_object" | "json_schema";
    json_schema?: {
      name: string;
      strict?: boolean;
      schema: Record<string, any>;
    };
  };
}

export async function invokeOpenRouterLLM(options: LLMOptions) {
  const {
    messages,
    model = DEFAULT_MODEL,
    temperature = 0.7,
    max_tokens = 4000,
    response_format,
  } = options;

  try {
    // For structured output, we need to use a compatible model
    // Llama 3.1 70B supports JSON mode
    const completion = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens,
      // OpenRouter supports response_format for JSON mode
      ...(response_format && {
        response_format: { type: "json_object" },
      }),
    });

    return completion;
  } catch (error) {
    console.error("OpenRouter API error:", error);
    throw new Error(`AI conversion failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Helper to get available models
export async function getAvailableModels() {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/models", {
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
    });
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Failed to fetch models:", error);
    return [];
  }
}

