import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohortClassifications, participants, researcherAuditActions } from "@/db/schema";
import { requireResearcher } from "@/lib/supabase/server";
import { assertSameOrigin } from "@/lib/study/request-security";
import type { JsonValue } from "@/workflows/core/types";

const inputSchema = z.object({ participantId: z.string().uuid(), confirmReference: z.string().min(1) });

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  let researcher;
  try { researcher = await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  try {
    await database().transaction(async (tx) => {
      const [participant] = await tx.select().from(participants).where(eq(participants.id, parsed.data.participantId)).limit(1);
      if (!participant || participant.reference !== parsed.data.confirmReference) throw new Error("Participant confirmation does not match");
      if (!participant.withdrawnAt) throw new Error("Hard deletion requires a recorded withdrawal under the approved protocol");
      const revisions = await tx.select().from(cohortClassifications).where(eq(cohortClassifications.cohortId, participant.cohortId));
      for (const revision of revisions) {
        const classifications = { ...(revision.classifications as Record<string, JsonValue>) };
        delete classifications[participant.id];
        await tx.update(cohortClassifications).set({ classifications }).where(eq(cohortClassifications.id, revision.id));
      }
      await tx.delete(participants).where(eq(participants.id, participant.id));
      await tx.insert(researcherAuditActions).values({
        researcherUserId: researcher.id,
        action: "participant_hard_deleted",
        targetType: "deleted_participant",
        targetId: "redacted",
        details: { cohortId: participant.cohortId, participantDataRetained: false },
      });
    });
    return NextResponse.json({ deleted: true, recoverable: false });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "delete_failed" }, { status: 409 });
  }
}
