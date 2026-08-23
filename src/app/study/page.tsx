import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { database } from "@/db/client";
import { participants, workflowAssignments } from "@/db/schema";
import { participantSession } from "@/lib/study/session";
import { StudyEntry } from "@/components/study/StudyEntry";
import { normalizeParticipantStage } from "@/lib/study/progression";

export default async function StudyEntryPage() {
  const session = await participantSession();
  
  if (session) {
    const db = database();
    const [record] = await db.select({
      currentStage: participants.currentStage,
      currentWorkflowOrdinal: participants.currentWorkflowOrdinal,
    }).from(participants).where(eq(participants.id, session.participantId)).limit(1);

    if (record) {
      const stage = normalizeParticipantStage(record.currentStage);
      let next = "/study/consent";
      if (stage === "practice") next = "/study/practice";
      if (stage === "workflow") {
        const [assignment] = await db.select({ workflowId: workflowAssignments.workflowId }).from(workflowAssignments)
          .where(and(eq(workflowAssignments.participantId, session.participantId), eq(workflowAssignments.ordinal, record.currentWorkflowOrdinal))).limit(1);
        if (assignment) next = `/study/workflow/${assignment.workflowId}`;
      }
      if (stage === "familiarity") next = "/study/familiarity";
      if (stage === "complete") next = "/study/completion";
      
      redirect(next);
    }
  }

  return <StudyEntry />;
}
