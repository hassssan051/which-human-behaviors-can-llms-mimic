import { randomBytes } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohorts, participants, workflowAssignments } from "@/db/schema";
import {
  allocateRoomOrder,
  allocateWorkflowOrder,
  conditionVariantFor,
  WORKFLOW_ORDERS,
  WORKFLOW_ORDER_IDS,
  type WorkflowOrderId,
} from "@/lib/study/assignment";
import { assertSameOrigin } from "@/lib/study/request-security";
import { hashAccessCode } from "@/lib/study/session";
import { requireResearcher } from "@/lib/supabase/server";
import { allWorkflowsConformanceReady } from "@/workflows/core/registry";
import { ROOM_ORDER_VARIANTS, type RoomOrderVariant } from "@/workflows/information-decision/state";

const schema = z.object({
  cohortId: z.string().uuid(),
  count: z.number().int().min(1).max(500),
  referencePrefix: z.string().regex(/^[A-Z0-9-]{1,12}$/),
});
const newCode = () => randomBytes(16).toString("base64url").toUpperCase();

export async function POST(request: Request) {
  try { assertSameOrigin(request); }
  catch { return NextResponse.json({ error: "origin_rejected" }, { status: 403 }); }
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request", issues: parsed.error.issues }, { status: 400 });
  const db = database();
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, parsed.data.cohortId)).limit(1);
  if (!cohort || cohort.status === "locked") return NextResponse.json({ error: "cohort_missing_or_locked" }, { status: 409 });
  if (cohort.phase === "study" && (cohort.status !== "active" || !allWorkflowsConformanceReady(cohort.workflowVersions))) {
    return NextResponse.json({ error: "study_code_issuance_requires_an_active_conformance_ready_cohort" }, { status: 409 });
  }

  const existingParticipants = await db.select({ id: participants.id }).from(participants).where(eq(participants.cohortId, cohort.id));
  const participantIds = existingParticipants.map((participant) => participant.id);
  const assignments = participantIds.length
    ? await db.select().from(workflowAssignments).where(inArray(workflowAssignments.participantId, participantIds))
    : [];
  const sequenceCounts = new Map<WorkflowOrderId, number>(WORKFLOW_ORDER_IDS.map((id) => [id, 0]));
  const roomCounts = new Map<RoomOrderVariant, number>(ROOM_ORDER_VARIANTS.map((id) => [id, 0]));
  for (const assignment of assignments) {
    if (assignment.ordinal === 1 && sequenceCounts.has(assignment.sequenceId as WorkflowOrderId)) {
      const sequenceId = assignment.sequenceId as WorkflowOrderId;
      sequenceCounts.set(sequenceId, (sequenceCounts.get(sequenceId) ?? 0) + 1);
    }
    if (assignment.workflowId === "information_decision") {
      const condition = assignment.conditionVariant;
      if (condition !== null && !Array.isArray(condition) && typeof condition === "object" && typeof condition.roomOrderVariant === "string") {
        const variant = condition.roomOrderVariant as RoomOrderVariant;
        if (roomCounts.has(variant)) roomCounts.set(variant, (roomCounts.get(variant) ?? 0) + 1);
      }
    }
  }

  const issued: Array<{ participantReference: string; studyCode: string; sequenceId: WorkflowOrderId; roomOrderVariant: RoomOrderVariant }> = [];
  await db.transaction(async (tx) => {
    for (let offset = 0; offset < parsed.data.count; offset += 1) {
      const sequenceId = allocateWorkflowOrder(sequenceCounts);
      const roomOrderVariant = allocateRoomOrder(roomCounts);
      sequenceCounts.set(sequenceId, (sequenceCounts.get(sequenceId) ?? 0) + 1);
      roomCounts.set(roomOrderVariant, (roomCounts.get(roomOrderVariant) ?? 0) + 1);
      const ordinal = existingParticipants.length + offset + 1;
      const participantReference = `${parsed.data.referencePrefix}-${String(ordinal).padStart(4, "0")}`;
      const studyCode = newCode();
      const [participant] = await tx.insert(participants).values({
        cohortId: cohort.id,
        reference: participantReference,
        accessCodeHash: hashAccessCode(studyCode),
        active: cohort.surveyMode === "native",
      }).returning();
      await tx.insert(workflowAssignments).values(WORKFLOW_ORDERS[sequenceId].map((workflowId, index) => ({
        participantId: participant.id,
        workflowId,
        ordinal: index + 1,
        sequenceId,
        workflowVersion: cohort.workflowVersions[workflowId],
        conditionVariant: conditionVariantFor(workflowId, roomOrderVariant),
      })));
      issued.push({ participantReference, studyCode, sequenceId, roomOrderVariant });
    }
  });
  const csv = [
    "participant_reference,study_code,workflow_order_id,information_room_order_variant",
    ...issued.map((row) => `${row.participantReference},${row.studyCode},${row.sequenceId},${row.roomOrderVariant}`),
  ].join("\n") + "\n";
  return new Response(csv, {
    status: 201,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${cohort.name.replace(/[^a-z0-9-]+/gi, "-")}-participant-codes.csv"`,
      "cache-control": "no-store",
    },
  });
}
