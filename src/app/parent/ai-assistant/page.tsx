import { requirePortalAccess } from "@/server/auth/portal-guard";
import { PortalShell } from "@/components/layout/portal-shell";
import { AIChatPanel } from "@/components/ai/ai-chat-panel";

export default async function ParentAIAssistantPage() {
  const session = await requirePortalAccess(["PARENT"]);

  return (
    <PortalShell user={session}>
      <AIChatPanel
        product="PARENT_AI"
        title="Parent AI Assistant"
        description="Ask about your children's attendance, fee dues, homework, and school updates—strictly scoped to your linked children."
        suggestions={[
          "Summarize my children's attendance and fee dues",
          "What are the upcoming school updates?",
        ]}
      />
    </PortalShell>
  );
}
