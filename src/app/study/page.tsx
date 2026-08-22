import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { database } from "@/db/client";
import { participants, workflowAssignments } from "@/db/schema";
import { participantSession } from "@/lib/study/session";
import { StudyEntry } from "@/components/study/StudyEntry";

export default async function StudyEntryPage() {
  const session = await participantSession();
  
  if (session) {
    const db = database();
    const [record] = await db.select({
      currentStage: participants.currentStage,
      currentWorkflowOrdinal: participants.currentWorkflowOrdinal,
    }).from(participants).where(eq(participants.id, session.participantId)).limit(1);

    if (record) {
      let next = "/study/consent";
      if (record.currentStage === "practice") next = "/study/practice";
      if (record.currentStage === "workflow") {
        const [assignment] = await db.select({ workflowId: workflowAssignments.workflowId }).from(workflowAssignments)
          .where(and(eq(workflowAssignments.participantId, session.participantId), eq(workflowAssignments.ordinal, record.currentWorkflowOrdinal))).limit(1);
        if (assignment) next = `/study/workflow/${assignment.workflowId}`;
      }
      if (record.currentStage === "survey") next = "/study/survey";
      if (record.currentStage === "familiarity") next = "/study/familiarity";
      if (record.currentStage === "complete") next = "/study/completion";
      
      redirect(next);
    }
  }

  return <StudyEntry />;
}
