import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { consents, participants, workflowAssignments } from "@/db/schema";
import { assertSameOrigin } from "@/lib/study/request-security";
import { practiceCompletionSchema } from "@/lib/study/schemas";
import { participantSession } from "@/lib/study/session";

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = practiceCompletionSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "practice_requirements_incomplete" }, { status: 400 });
  const db = database();
  const [record] = await db.select({ consentId: consents.id, stage: participants.currentStage }).from(participants)
    .leftJoin(consents, and(eq(consents.participantId, participants.id), eq(consents.accepted, true)))
    .where(eq(participants.id, session.participantId)).limit(1);
  if (!record?.consentId) return NextResponse.json({ error: "consent_required" }, { status: 403 });
  if (record.stage !== "practice") return NextResponse.json({ error: "practice_not_current" }, { status: 409 });
  const [first] = await db.select({ workflowId: workflowAssignments.workflowId }).from(workflowAssignments)
    .where(eq(workflowAssignments.participantId, session.participantId)).orderBy(asc(workflowAssignments.ordinal)).limit(1);
  if (!first) return NextResponse.json({ error: "workflow_assignment_missing" }, { status: 409 });
  await db.update(participants).set({
    practiceCompletedAt: new Date(),
    currentStage: "workflow",
    currentWorkflowOrdinal: 1,
  }).where(eq(participants.id, session.participantId));
  return NextResponse.json({ ok: true, next: `/study/workflow/${first.workflowId}` });
}
