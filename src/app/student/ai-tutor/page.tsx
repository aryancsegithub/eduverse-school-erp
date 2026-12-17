import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { AIChatPanel } from "@/components/ai/ai-chat-panel";

export default async function StudentAITutorPage() {
  const session = await requirePortalAccess(["STUDENT"]);

  return (
    <PortalShell user={session}>
      <AIChatPanel
        product="TUTOR"
        title="AI Tutor (Curriculum RAG)"
        description="Step-by-step explanations, math problem solving, practice quizzes, and revision notes grounded in your school's syllabus."
        suggestions={[
          "Explain Ohm's Law step-by-step from my Science syllabus",
          "Give me 3 practice questions on Quadratic Equations",
          "Create a 2-day revision plan for Class 10 Science",
        ]}
      />
    </PortalShell>
  );
}
