import { prisma } from "@/server/db/prisma";

export interface AICompletionInput {
  schoolId: string | null;
  userId: string;
  feature: string;
  systemPrompt: string;
  userPrompt: string;
  fallbackResponse: string;
}

export interface AICompletionResult {
  text: string;
  provider: "GEMINI" | "LOCAL_FALLBACK";
  model: string;
  promptTokens: number;
  completionTokens: number;
}

/**
 * Provider-independent AI service layer.
 * Uses Gemini API when GEMINI_API_KEY is configured, with graceful,
 * non-hallucinating fallback when unavailable or rate-limited.
 */
export async function generateAICompletion(
  input: AICompletionInput
): Promise<AICompletionResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  let result: AICompletionResult;

  if (apiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: input.systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: input.userPrompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const text =
          json?.candidates?.[0]?.content?.parts?.[0]?.text ??
          input.fallbackResponse;
        const promptTokens = json?.usageMetadata?.promptTokenCount ?? 0;
        const completionTokens = json?.usageMetadata?.candidatesTokenCount ?? 0;

        result = {
          text,
          provider: "GEMINI",
          model,
          promptTokens,
          completionTokens,
        };
      } else {
        result = {
          text: input.fallbackResponse,
          provider: "LOCAL_FALLBACK",
          model: "grounded-fallback",
          promptTokens: Math.ceil(input.userPrompt.length / 4),
          completionTokens: Math.ceil(input.fallbackResponse.length / 4),
        };
      }
    } catch {
      result = {
        text: input.fallbackResponse,
        provider: "LOCAL_FALLBACK",
        model: "grounded-fallback",
        promptTokens: Math.ceil(input.userPrompt.length / 4),
        completionTokens: Math.ceil(input.fallbackResponse.length / 4),
      };
    }
  } else {
    result = {
      text: input.fallbackResponse,
      provider: "LOCAL_FALLBACK",
      model: "grounded-fallback",
      promptTokens: Math.ceil(input.userPrompt.length / 4),
      completionTokens: Math.ceil(input.fallbackResponse.length / 4),
    };
  }

  try {
    await prisma.aIUsage.create({
      data: {
        schoolId: input.schoolId,
        userId: input.userId,
        provider: result.provider,
        model: result.model,
        feature: input.feature,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        estimatedCostUsd:
          result.provider === "GEMINI"
            ? (result.promptTokens * 0.075 + result.completionTokens * 0.3) / 1_000_000
            : 0,
      },
    });
  } catch (err) {
    console.error("[AI_USAGE_LOG_ERROR]", err);
  }

  return result;
}
