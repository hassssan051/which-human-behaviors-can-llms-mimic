import { and, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { consents, participants } from "@/db/schema";
import { assertSameOrigin } from "@/lib/study/request-security";
import { participantSession } from "@/lib/study/session";
import { startWorkflow } from "@/lib/study/workflow-execution";

export async function POST(request: Request, { params }: { params: Promise<{ workflowId: string }> }) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const [eligible] = await database().select({ id: participants.id }).from(participants)
    .innerJoin(consents, eq(consents.participantId, participants.id))
    .where(and(
      eq(participants.id, session.participantId),
      eq(participants.active, true),
      isNotNull(participants.practiceCompletedAt),
      eq(consents.accepted, true),
    )).limit(1);
  if (!eligible) return NextResponse.json({ error: "consent_and_practice_required" }, { status: 403 });
  try {
    const { workflowId } = await params;
    return NextResponse.json(await startWorkflow(session.participantId, workflowId, await request.json()));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "start_failed" }, { status: 409 });
  }
}
