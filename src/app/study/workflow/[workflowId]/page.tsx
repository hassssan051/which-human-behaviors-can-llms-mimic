import { and, eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { WorkflowShell } from "@/components/workflows/WorkflowShell";
import { database } from "@/db/client";
import { participants, workflowAssignments } from "@/db/schema";
import { participantSession } from "@/lib/study/session";
import { getWorkflowModule, isWorkflowId } from "@/workflows/core/registry";

export default async function ParticipantWorkflowPage({ params }: { params: Promise<{ workflowId: string }> }) {
  const { workflowId } = await params;
  if (!isWorkflowId(workflowId)) notFound();

  const session = await participantSession();
  if (!session) redirect("/study");

  const [record] = await database().select({
    participantStage: participants.currentStage,
    currentOrdinal: participants.currentWorkflowOrdinal,
    ordinal: workflowAssignments.ordinal,
    assignmentWorkflowId: workflowAssignments.workflowId,
  }).from(participants)
    .innerJoin(workflowAssignments, and(
      eq(workflowAssignments.participantId, participants.id),
      eq(workflowAssignments.ordinal, participants.currentWorkflowOrdinal),
    ))
    .where(eq(participants.id, session.participantId))
    .limit(1);

  if (!record || record.participantStage !== "workflow") redirect("/study");
  if (record.assignmentWorkflowId !== workflowId || record.ordinal !== record.currentOrdinal) {
    redirect(`/study/workflow/${record.assignmentWorkflowId}`);
  }

  const workflowModule = getWorkflowModule(workflowId);
  return <WorkflowShell workflowId={workflowId} title={workflowModule.metadata.title} ordinal={record.ordinal} />;
}
