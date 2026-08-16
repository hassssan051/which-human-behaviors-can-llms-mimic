import { randomBytes } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { database } from "@/db/client";
import { cohorts, participants, workflowAssignments } from "@/db/schema";
import { requireResearcher } from "@/lib/supabase/server";
import { hashAccessCode } from "@/lib/study/session";
import { WILLIAMS_SEQUENCES } from "@/lib/study/assignment";
import type { C03Condition, PlanOrderVariant, RoutePositionVariant } from "@/workflows/c03/types";

const schema = z.object({ cohortId: z.string().uuid(), count: z.number().int().min(1).max(500), referencePrefix: z.string().regex(/^[A-Z0-9-]{1,12}$/) });
const c03Conditions: C03Condition[] = (["RP-A", "RP-B"] as RoutePositionVariant[]).flatMap((routePosition) =>
  (["PO-1", "PO-2", "PO-3", "PO-4"] as PlanOrderVariant[]).map((planOrder) => ({ routePosition, planOrder })),
);
const code = () => randomBytes(15).toString("base64url").toUpperCase();

export async function POST(request: Request) {
  try { await requireResearcher(); }
  catch { return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid_request", issues: parsed.error.issues }, { status: 400 });
  const db = database();
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, parsed.data.cohortId)).limit(1);
  if (!cohort || cohort.lockedAt) return NextResponse.json({ error: "cohort_missing_or_locked" }, { status: 409 });
  if (cohort.phase !== "test") return NextResponse.json({ error: "pilot_confirmatory_code_issuance_blocked_until_all_six_workflows_and_approved_content_are_active" }, { status: 409 });

  const existingParticipants = await db.select({ id: participants.id }).from(participants).where(eq(participants.cohortId, cohort.id));
  const participantIds = existingParticipants.map((participant) => participant.id);
  const existingAssignments = participantIds.length ? await db.select().from(workflowAssignments).where(inArray(workflowAssignments.participantId, participantIds)) : [];
  const sequenceCounts = new Map(Object.keys(WILLIAMS_SEQUENCES).map((id) => [id, 0]));
  const conditionCounts = new Map(c03Conditions.map((condition) => [JSON.stringify(condition), 0]));
  for (const assignment of existingAssignments) {
    if (assignment.workflowId === "C03") conditionCounts.set(JSON.stringify(assignment.conditions), (conditionCounts.get(JSON.stringify(assignment.conditions)) ?? 0) + 1);
    if (assignment.ordinal === 1) sequenceCounts.set(assignment.sequenceId, (sequenceCounts.get(assignment.sequenceId) ?? 0) + 1);
  }

  const issued: Array<{ participantReference: string; studyCode: string; sequenceId: string; c03Condition: C03Condition }> = [];
  await db.transaction(async (tx) => {
    for (let offset = 0; offset < parsed.data.count; offset += 1) {
      const leastSequence = Math.min(...sequenceCounts.values());
      const sequenceTies = [...sequenceCounts].filter(([, count]) => count === leastSequence).map(([id]) => id);
      const sequenceId = sequenceTies[Math.floor(Math.random() * sequenceTies.length)];
      sequenceCounts.set(sequenceId, leastSequence + 1);
      const leastCondition = Math.min(...conditionCounts.values());
      const conditionTies = [...conditionCounts].filter(([, count]) => count === leastCondition).map(([key]) => key);
      const conditionKey = conditionTies[Math.floor(Math.random() * conditionTies.length)];
      const c03Condition = JSON.parse(conditionKey) as C03Condition;
      conditionCounts.set(conditionKey, leastCondition + 1);
      const ordinal = existingParticipants.length + offset + 1;
      const participantReference = `${parsed.data.referencePrefix}-${String(ordinal).padStart(4, "0")}`;
      const studyCode = code();
      const [participant] = await tx.insert(participants).values({
        cohortId: cohort.id, reference: participantReference, accessCodeHash: hashAccessCode(studyCode), active: cohort.surveyMode === "native",
      }).returning();
      const sequence = WILLIAMS_SEQUENCES[sequenceId];
      await tx.insert(workflowAssignments).values(sequence.map((workflowId, index) => ({
        participantId: participant.id,
        workflowId,
        ordinal: index + 1,
        sequenceId,
        workflowVersion: workflowId === "C03" ? "1.0.0" : "blocked-pending-exact-specification",
        conditions: workflowId === "C03" ? c03Condition : workflowId === "C08" ? { purposeWording: "explicit", implementationStatus: "blocked" } : { implementationStatus: "blocked" },
      })));
      issued.push({ participantReference, studyCode, sequenceId, c03Condition });
    }
  });
  const csv = [
    "participant_reference,study_code,sequence_id,c03_route_position,c03_plan_order",
    ...issued.map((row) => `${row.participantReference},${row.studyCode},${row.sequenceId},${row.c03Condition.routePosition},${row.c03Condition.planOrder}`),
  ].join("\n") + "\n";
  return new Response(csv, { status: 201, headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${cohort.name.replace(/[^a-z0-9-]+/gi, "-")}-participant-codes.csv"`, "cache-control": "no-store" } });
}
