import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { requireSession } from "@/server/auth/session";
import { generateAICompletion } from "@/server/ai/ai-service";
import {
  getGroundedParentContext,
  getGroundedPrincipalContext,
  retrieveCurriculumChunks,
} from "@/server/ai/rag";
import { ApiError, handleApiError } from "@/server/errors/api-error";
import { enforceRateLimit } from "@/server/security/rate-limit";

const chatSchema = z.object({
  product: z.enum(["TUTOR", "PRINCIPAL_AI", "TEACHER_COPILOT", "PARENT_AI", "KIDS"]),
  message: z.string().min(1).max(2000),
  conversationId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    enforceRateLimit({ key: `ai:${session.userId}`, limit: 30, windowMs: 60_000 });
    const body = await req.json();
    const data = chatSchema.parse(body);

    // Role permission enforcement
    if (data.product === "PRINCIPAL_AI" && !session.permissions.includes("ai:principal")) {
      throw new ApiError(403, "FORBIDDEN", "Principal AI requires principal/admin permissions");
    }
    if (data.product === "TEACHER_COPILOT" && !session.permissions.includes("ai:teacher")) {
      throw new ApiError(403, "FORBIDDEN", "Teacher Copilot requires teacher permissions");
    }
    if (data.product === "PARENT_AI" && !session.permissions.includes("ai:parent")) {
      throw new ApiError(403, "FORBIDDEN", "Parent AI requires parent permissions");
    }

    let systemPrompt = "You are EDUVERSE AI, a helpful educational assistant.";
    let groundedContext = "";
    let citations: { documentId: string; title: string; excerpt: string }[] = [];

    if (data.product === "PRINCIPAL_AI" && session.schoolId) {
      groundedContext = await getGroundedPrincipalContext(session.schoolId);
      systemPrompt = `You are the Principal AI Assistant for ${session.schoolName}. Answer ONLY using the verified school metrics below. Never invent numbers.\n\nVERIFIED SCHOOL METRICS:\n${groundedContext}`;
    } else if (data.product === "PARENT_AI" && session.schoolId) {
      groundedContext = await getGroundedParentContext(session.userId, session.schoolId);
      systemPrompt = `You are the Parent AI Assistant. Summarize ONLY the authorized child records below.\n\nAUTHORIZED CHILD RECORDS:\n${groundedContext}`;
    } else if (data.product === "KIDS") {
      systemPrompt =
        "You are EDUVERSE Kids Tutor for children aged 3-8. Use warm, simple, age-appropriate language, short sentences, and encouraging phonics/counting examples. Never discuss unsafe or adult topics.";
    } else {
      citations = await retrieveCurriculumChunks({
        schoolId: session.schoolId,
        query: data.message,
      });
      const ragText = citations
        .map((c, i) => `[Source ${i + 1}: ${c.title}] ${c.excerpt}`)
        .join("\n");
      groundedContext = ragText;
      systemPrompt =
        data.product === "TEACHER_COPILOT"
          ? `You are the Teacher AI Copilot. Help create lesson plans, worksheets, and questions grounded in the curriculum sources below.\n\n${ragText}`
          : `You are the Student AI Tutor. Guide students step-by-step without giving away final exam answers blindly. Cite the curriculum sources below when relevant.\n\n${ragText}`;
    }

    const fallbackResponse =
      data.product === "PRINCIPAL_AI" || data.product === "PARENT_AI"
        ? `Based on your live school database records:\n\n${groundedContext}\n\n(Note: Running in deterministic grounded mode because GEMINI_API_KEY is not configured.)`
        : citations.length > 0
        ? `Here is what your school curriculum documents cover:\n\n${citations
            .map((c) => `• **${c.title}**: ${c.excerpt}`)
            .join("\n\n")}\n\nStep-by-step tip: Break the question into knowns, formula/concept, and verification. (Configure GEMINI_API_KEY in .env for full generative tutoring.)`
        : `I've received your question: "${data.message}". Configure GEMINI_API_KEY in .env for full generative AI responses, or upload curriculum notes in AI Documents for RAG citations.`;

    const completion = await generateAICompletion({
      schoolId: session.schoolId,
      userId: session.userId,
      feature: data.product,
      systemPrompt,
      userPrompt: data.message,
      fallbackResponse,
    });

    const conversation = data.conversationId
      ? await prisma.aIConversation.findFirst({
          where: { id: data.conversationId, userId: session.userId },
        })
      : null;

    const convId =
      conversation?.id ??
      (
        await prisma.aIConversation.create({
          data: {
            schoolId: session.schoolId,
            userId: session.userId,
            product: data.product,
            title: data.message.slice(0, 60),
          },
        })
      ).id;

    await prisma.aIMessage.createMany({
      data: [
        { conversationId: convId, role: "USER", content: data.message },
        {
          conversationId: convId,
          role: "ASSISTANT",
          content: completion.text,
          citations: citations as unknown as never,
        },
      ],
    });

    return NextResponse.json({
      conversationId: convId,
      reply: completion.text,
      provider: completion.provider,
      model: completion.model,
      citations,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
