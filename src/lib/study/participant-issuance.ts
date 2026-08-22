import { and, eq, sql } from "drizzle-orm";
import { database } from "@/db/client";
import { cohorts, participants, workflowAssignments } from "@/db/schema";
import { allocateRoomOrder, allocateWorkflowOrder, conditionVariantFor, WORKFLOW_ORDERS, type WorkflowOrderId } from "./assignment";
import { type RoomOrderVariant } from "@/workflows/information-decision/state";
import type { WorkflowId } from "@/workflows/core/types";

export interface ParticipantIssuanceInput { cohortId: string; reference: string; accessCodeHash: string; random?: () => number; }

export async function issueParticipant(input: ParticipantIssuanceInput) {
  const db = database();
  return db.transaction(async (tx) => {
    // Serializes allocation for one cohort without imposing a global lock.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.cohortId}))`);
    const [cohort] = await tx.select().from(cohorts).where(eq(cohorts.id, input.cohortId)).limit(1);
    if (!cohort) throw new Error("Cohort not found");
    const [existing] = await tx.select({ id: participants.id }).from(participants)
      .where(and(eq(participants.cohortId, input.cohortId), eq(participants.reference, input.reference))).limit(1);
    if (existing) throw new Error("Participant reference has already been issued");

    const issued = await tx.select({ sequenceId: workflowAssignments.sequenceId, conditionVariant: workflowAssignments.conditionVariant })
      .from(workflowAssignments).innerJoin(participants, eq(workflowAssignments.participantId, participants.id))
      .where(eq(participants.cohortId, input.cohortId));
    const sequenceCounts = new Map<WorkflowOrderId, number>();
    const roomCounts = new Map<RoomOrderVariant, number>();
    for (const row of issued) {
      const sequence = row.sequenceId as WorkflowOrderId;
      sequenceCounts.set(sequence, (sequenceCounts.get(sequence) ?? 0) + 1);
      const room = (row.conditionVariant as { roomOrderVariant?: RoomOrderVariant }).roomOrderVariant;
      if (room) roomCounts.set(room, (roomCounts.get(room) ?? 0) + 1);
    }
    const sequenceId = allocateWorkflowOrder(sequenceCounts, input.random);
    const roomOrderVariant = allocateRoomOrder(roomCounts, input.random);
    const [participant] = await tx.insert(participants).values({ cohortId: input.cohortId, reference: input.reference, accessCodeHash: input.accessCodeHash, active: true }).returning();
    const order = WORKFLOW_ORDERS[sequenceId];
    await tx.insert(workflowAssignments).values(order.map((workflowId, index) => ({
      participantId: participant.id,
      workflowId,
      ordinal: index + 1,
      sequenceId,
      workflowVersion: cohort.workflowVersions[workflowId as WorkflowId],
      conditionVariant: conditionVariantFor(workflowId, roomOrderVariant),
    })));
    return { participant, sequenceId, roomOrderVariant };
  });
}
