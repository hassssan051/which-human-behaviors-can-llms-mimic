import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { cohorts, participants, workflowAssignments } from "@/db/schema";
import { participantCodeSchema } from "@/lib/study/schemas";
import { hashAccessCode, setParticipantSession } from "@/lib/study/session";
import { assertSameOrigin } from "@/lib/study/request-security";
import { accessCodeLimiterKey, clearAccessCodeRateLimit, isAccessCodeRateLimited, recordFailedAccessCodeAttempt } from "@/lib/study/access-code-rate-limit";
import { normalizeParticipantStage } from "@/lib/study/progression";

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  try {
    const { code, browser } = participantCodeSchema.parse(await request.json());
    const limiterKey = accessCodeLimiterKey(request);
    if (await isAccessCodeRateLimited(limiterKey)) {
      return NextResponse.json({ error: "too_many_attempts", message: "Too many attempts. Please wait a few minutes and try again." }, { status: 429 });
    }
    const db = database();
    const [record] = await db.select({
      participantId: participants.id,
      cohortId: participants.cohortId,
      active: participants.active,
      withdrawnAt: participants.withdrawnAt,
      currentStage: participants.currentStage,
      currentWorkflowOrdinal: participants.currentWorkflowOrdinal,
    }).from(participants).innerJoin(cohorts, eq(participants.cohortId, cohorts.id))
      .where(and(eq(participants.accessCodeHash, hashAccessCode(code)), eq(participants.active, true))).limit(1);
    if (!record || record.withdrawnAt) {
      await recordFailedAccessCodeAttempt(limiterKey);
      if (await isAccessCodeRateLimited(limiterKey)) {
        return NextResponse.json({ error: "too_many_attempts", message: "Too many attempts. Please wait a few minutes and try again." }, { status: 429 });
      }
      return NextResponse.json({ error: "invalid_code" }, { status: 401 });
    }
    await clearAccessCodeRateLimit(limiterKey);
    await db.update(participants).set({
      browserGatePassedAt: new Date(),
      browserMetadata: browser,
      currentStage: record.currentStage === "browser_gate" ? "consent" : record.currentStage,
    }).where(eq(participants.id, record.participantId));
    await setParticipantSession(record.participantId, record.cohortId);
    const stage = normalizeParticipantStage(record.currentStage);
    let next = "/study/consent";
    if (stage === "practice") next = "/study/practice";
    if (stage === "workflow") {
      const [assignment] = await db.select({ workflowId: workflowAssignments.workflowId }).from(workflowAssignments)
        .where(and(eq(workflowAssignments.participantId, record.participantId), eq(workflowAssignments.ordinal, record.currentWorkflowOrdinal))).limit(1);
      if (assignment) next = `/study/workflow/${assignment.workflowId}`;
    }
    if (stage === "familiarity") next = "/study/familiarity";
    if (stage === "complete") next = "/study/completion";
    return NextResponse.json({ ok: true, next });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: "request_failed", message }, { status: 400 });
  }
}
