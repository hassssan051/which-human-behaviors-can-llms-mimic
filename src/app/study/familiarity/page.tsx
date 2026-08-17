import { and, desc, eq, isNotNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { FamiliarityForm, type FamiliarityItem } from "@/components/study/PostWorkflowQuestionnaires";
import { Card } from "@/components/ui/card";
import { database } from "@/db/client";
import { contentVersions, participants } from "@/db/schema";
import { participantSession } from "@/lib/study/session";

export default async function FamiliarityPage() {
  const session = await participantSession();
  if (!session) redirect("/study");
  const [participant] = await database().select({ stage: participants.currentStage }).from(participants).where(eq(participants.id, session.participantId)).limit(1);
  if (!participant || participant.stage !== "familiarity") redirect("/study");
  const [content] = await database().select().from(contentVersions)
    .where(and(eq(contentVersions.kind, "familiarity_inventory"), isNotNull(contentVersions.approvedAt)))
    .orderBy(desc(contentVersions.approvedAt)).limit(1);
  let items: FamiliarityItem[] = [];
  try { items = JSON.parse(content?.body ?? "[]") as FamiliarityItem[]; } catch { items = []; }
  const valid = items.length > 0 && items.every((item) => typeof item.id === "string" && typeof item.prompt === "string" && Array.isArray(item.options) && item.options.length > 1);
  if (!content || !valid) return <main className="page narrow"><Card className="panel"><h1>Familiarity inventory not available</h1><p className="muted">Approved, source-verified familiarity wording has not been activated. No substitute questions are shown.</p></Card></main>;
  return <main className="page narrow"><span className="eyebrow">Familiarity inventory · {content.version}</span><h1>About your prior experience</h1><p className="lead">These responses are retained as possible competing-explanation variables and do not alter workflow results.</p><FamiliarityForm items={items} version={content.version} /></main>;
}
