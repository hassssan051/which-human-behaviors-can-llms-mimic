import { and, count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { cohorts, participants, surveyResponses } from "@/db/schema";
import { participantCodeSchema } from "@/lib/study/schemas";
import { hashAccessCode, setParticipantSession } from "@/lib/study/session";

export async function POST(request: Request) {
  try {
    const { code } = participantCodeSchema.parse(await request.json());
    const db = database();
    const [record] = await db.select({
      participantId: participants.id,
      cohortId: participants.cohortId,
      active: participants.active,
      withdrawnAt: participants.withdrawnAt,
      surveyMode: cohorts.surveyMode,
    }).from(participants).innerJoin(cohorts, eq(participants.cohortId, cohorts.id))
      .where(and(eq(participants.accessCodeHash, hashAccessCode(code)), eq(participants.active, true))).limit(1);
    if (!record || record.withdrawnAt) return NextResponse.json({ error: "invalid_code" }, { status: 401 });
    if (record.surveyMode === "external") {
      const [survey] = await db.select({ total: count() }).from(surveyResponses).where(eq(surveyResponses.participantId, record.participantId));
      if (survey.total !== 20) return NextResponse.json({ error: "external_survey_not_ready" }, { status: 409 });
    }
    await setParticipantSession(record.participantId, record.cohortId);
    return NextResponse.json({ ok: true, next: "/study/consent" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: "request_failed", message }, { status: 400 });
  }
}
