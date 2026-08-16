import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { participants, withdrawals, workflowRuns } from "@/db/schema";
import { clearParticipantSession, participantSession } from "@/lib/study/session";

export async function POST() {
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const now = new Date();
  await database().transaction(async (tx) => {
    await tx.insert(withdrawals).values({ participantId: session.participantId, reasonCode: "participant_request", recordedAt: now });
    await tx.update(participants).set({ active: false, withdrawnAt: now }).where(eq(participants.id, session.participantId));
    await tx.update(workflowRuns).set({ disposition: "withdrawn", exclusionReason: "participant_withdrawal", endedAt: now })
      .where(and(eq(workflowRuns.participantId, session.participantId), eq(workflowRuns.disposition, "active")));
  });
  await clearParticipantSession();
  return NextResponse.json({ withdrawn: true });
}
