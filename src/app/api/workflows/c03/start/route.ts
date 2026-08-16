import { NextResponse } from "next/server";
import { participantSession } from "@/lib/study/session";
import { startCollectedC03 } from "@/lib/study/c03-server";
import { database } from "@/db/client";
import { consents, participants } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  const session = await participantSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = database();
  const [participant] = await db.select({ active: participants.active, withdrawnAt: participants.withdrawnAt }).from(participants).where(eq(participants.id, session.participantId)).limit(1);
  if (!participant?.active || participant.withdrawnAt) return NextResponse.json({ error: "participant_inactive" }, { status: 403 });
  const consent = await db.select({ id: consents.id }).from(consents).where(eq(consents.participantId, session.participantId)).limit(1);
  if (!consent.length) return NextResponse.json({ error: "consent_required" }, { status: 403 });
  try { return NextResponse.json(await startCollectedC03(session.participantId, await request.json())); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "start_failed" }, { status: 409 }); }
}
