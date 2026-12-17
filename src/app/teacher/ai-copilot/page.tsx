import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { AIChatPanel } from "@/components/ai/ai-chat-panel";

export default async function TeacherAICopilotPage() {
  const session = await requirePortalAccess(["TEACHER"]);

  return (
    <PortalShell user={session}>
      <AIChatPanel
        product="TEACHER_COPILOT"
        title="Teacher AI Copilot"
        description="Generate board-aligned lesson plans, question papers, worksheets, homework, and parent announcements."
        suggestions={[
          "Generate a 45-minute lesson plan for Grade 10 Electricity",
          "Create a 5-question MCQ worksheet on Quadratic Equations",
          "Draft a parent announcement for next week's unit test",
        ]}
      />
    </PortalShell>
  );
}
