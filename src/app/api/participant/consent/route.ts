import { and, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { cohorts, consents, contentVersions } from "@/db/schema";
import { participantSession } from "@/lib/study/session";
import { participants } from "@/db/schema";
import { assertSameOrigin } from "@/lib/study/request-security";

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  const session = await participantSession();
  if (!session) return NextResponse.redirect(new URL("/study", request.url), 303);
  const form = await request.formData();
  const contentVersionId = String(form.get("contentVersionId") ?? "");
  if (form.get("accepted") !== "yes") return NextResponse.json({ error: "consent_required" }, { status: 400 });
  const db = database();
  const [participant] = await db.select({ stage: participants.currentStage }).from(participants)
    .where(eq(participants.id, session.participantId)).limit(1);
  if (!participant || !["browser_gate", "consent"].includes(participant.stage)) {
    return NextResponse.json({ error: "consent_not_current" }, { status: 409 });
  }
  const [approved] = await db.select({ id: contentVersions.id }).from(cohorts)
    .innerJoin(contentVersions, eq(cohorts.consentContentId, contentVersions.id))
    .where(and(eq(cohorts.id, session.cohortId), eq(contentVersions.id, contentVersionId), isNotNull(contentVersions.approvedAt))).limit(1);
  if (!approved) return NextResponse.json({ error: "consent_version_unavailable" }, { status: 409 });
  await db.insert(consents).values({ participantId: session.participantId, contentVersionId, accepted: true }).onConflictDoNothing();
  await db.update(participants).set({ currentStage: "practice" }).where(eq(participants.id, session.participantId));
  return NextResponse.redirect(new URL("/study/practice", request.url), 303);
}
