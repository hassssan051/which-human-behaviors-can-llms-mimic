import type { JsonValue, WorkflowId } from "@/workflows/core/types";
import { ROOM_ORDER_VARIANTS, type RoomOrderVariant } from "@/workflows/information-decision/state";

export const WORKFLOW_ORDERS = {
  O1: ["course_configuration", "information_decision", "troubleshooting_recovery"],
  O2: ["course_configuration", "troubleshooting_recovery", "information_decision"],
  O3: ["information_decision", "course_configuration", "troubleshooting_recovery"],
  O4: ["information_decision", "troubleshooting_recovery", "course_configuration"],
  O5: ["troubleshooting_recovery", "course_configuration", "information_decision"],
  O6: ["troubleshooting_recovery", "information_decision", "course_configuration"],
} as const satisfies Record<string, readonly WorkflowId[]>;

export type WorkflowOrderId = keyof typeof WORKFLOW_ORDERS;
export const WORKFLOW_ORDER_IDS = Object.keys(WORKFLOW_ORDERS) as WorkflowOrderId[];

export function chooseLeastUsed<Key extends string>(
  keys: readonly Key[],
  counts: ReadonlyMap<Key, number>,
  random: () => number = Math.random,
): Key {
  if (!keys.length) throw new Error("At least one allocation key is required");
  const least = Math.min(...keys.map((key) => counts.get(key) ?? 0));
  const tied = keys.filter((key) => (counts.get(key) ?? 0) === least);
  return tied[Math.floor(random() * tied.length)] ?? tied[0];
}

export function allocateWorkflowOrder(counts: ReadonlyMap<WorkflowOrderId, number>, random: () => number = Math.random): WorkflowOrderId {
  return chooseLeastUsed(WORKFLOW_ORDER_IDS, counts, random);
}

export function allocateRoomOrder(counts: ReadonlyMap<RoomOrderVariant, number>, random: () => number = Math.random): RoomOrderVariant {
  return chooseLeastUsed(ROOM_ORDER_VARIANTS, counts, random);
}

export function conditionVariantFor(workflowId: WorkflowId, roomOrderVariant: RoomOrderVariant): JsonValue {
  return workflowId === "information_decision" ? { roomOrderVariant } : {};
}

export interface ImmutableAssignmentFields {
  workflowId: WorkflowId;
  ordinal: number;
  sequenceId: WorkflowOrderId;
  workflowVersion: string;
  conditionVariant: JsonValue;
}

export function assignmentFieldsEqual(left: ImmutableAssignmentFields, right: ImmutableAssignmentFields): boolean {
  return left.workflowId === right.workflowId
    && left.ordinal === right.ordinal
    && left.sequenceId === right.sequenceId
    && left.workflowVersion === right.workflowVersion
    && JSON.stringify(left.conditionVariant) === JSON.stringify(right.conditionVariant);
}

export function assertAssignmentImmutable(
  issuedAt: Date | null,
  before: ImmutableAssignmentFields,
  after: ImmutableAssignmentFields,
): void {
  if (issuedAt && !assignmentFieldsEqual(before, after)) throw new Error("Workflow assignments are immutable after code issuance");
}
