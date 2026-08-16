import { and, eq, isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { database } from "@/db/client";
import { cohorts, consents, contentVersions } from "@/db/schema";
import { participantSession } from "@/lib/study/session";

export async function POST(request: Request) {
  const session = await participantSession();
  if (!session) return NextResponse.redirect(new URL("/study", request.url), 303);
  const form = await request.formData();
  const contentVersionId = String(form.get("contentVersionId") ?? "");
  if (form.get("accepted") !== "yes") return NextResponse.json({ error: "consent_required" }, { status: 400 });
  const db = database();
  const [approved] = await db.select({ id: contentVersions.id }).from(cohorts)
    .innerJoin(contentVersions, eq(cohorts.consentContentId, contentVersions.id))
    .where(and(eq(cohorts.id, session.cohortId), eq(contentVersions.id, contentVersionId), isNotNull(contentVersions.approvedAt))).limit(1);
  if (!approved) return NextResponse.json({ error: "consent_version_unavailable" }, { status: 409 });
  await db.insert(consents).values({ participantId: session.participantId, contentVersionId, accepted: true }).onConflictDoNothing();
  return NextResponse.redirect(new URL("/study/practice", request.url), 303);
}
