import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { participants, withdrawals, workflowRuns } from "@/db/schema";
import { clearParticipantSession, participantSession } from "@/lib/study/session";
import { assertSameOrigin } from "@/lib/study/request-security";

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const now = new Date();
  await database().transaction(async (tx) => {
    await tx.insert(withdrawals).values({ participantId: session.participantId, reasonCode: "participant_request", recordedAt: now });
    await tx.update(participants).set({ active: false, withdrawnAt: now, currentStage: "withdrawn" }).where(eq(participants.id, session.participantId));
    await tx.update(workflowRuns).set({ disposition: "withdrawn", technicalReason: "participant_withdrawal", endedAt: now })
      .where(and(eq(workflowRuns.participantId, session.participantId), eq(workflowRuns.disposition, "active")));
  });
  await clearParticipantSession();
  return NextResponse.json({ withdrawn: true });
}
