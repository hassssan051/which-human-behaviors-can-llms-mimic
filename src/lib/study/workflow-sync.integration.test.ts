/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { database } from "@/db/client";
import { cohorts, derivedMeasures, participants, workflowAssignments, workflowObservations } from "@/db/schema";
import { clientObservationProof, executeLocalWorkflowAction, LOCAL_FIRST_EXECUTION_PROTOCOL } from "./client-workflow-engine";
import { startWorkflow, synchronizeWorkflowActions } from "./workflow-execution";
import type { Presentation, WorkflowState } from "@/workflows/core/types";
import { getWorkflowModule } from "@/workflows/core/registry";

const db = database();
const cohortId = randomUUID();
const participantIds = Array.from({ length: 7 }, () => randomUUID());
const nonce = `${randomUUID()}${randomUUID()}`;

describe("replay-validated workflow batch synchronization", () => {
  beforeAll(async () => {
    const courseModule = getWorkflowModule("course_configuration");
    await db.insert(cohorts).values({
      id: cohortId,
      name: "local-first-sync-test",
      phase: "test",
      status: "active",
      workflowVersions: {
        course_configuration: courseModule.metadata.workflowVersion,
        information_decision: getWorkflowModule("information_decision").metadata.workflowVersion,
        troubleshooting_recovery: getWorkflowModule("troubleshooting_recovery").metadata.workflowVersion,
      },
    });
    for (const [index, participantId] of participantIds.entries()) {
      await db.insert(participants).values({
        id: participantId,
        cohortId,
        reference: `sync-test-${index}`,
        accessCodeHash: randomUUID(),
        active: true,
        currentStage: "workflow",
        currentWorkflowOrdinal: 1,
      });
      await db.insert(workflowAssignments).values({
        participantId,
        workflowId: "course_configuration",
        ordinal: 1,
        sequenceId: "sync-test",
        workflowVersion: courseModule.metadata.workflowVersion,
        conditionVariant: {},
      });
    }
  });

  afterAll(async () => {
    await db.delete(participants).where(eq(participants.cohortId, cohortId));
    await db.delete(cohorts).where(eq(cohorts.id, cohortId));
  });

  async function start(participantId: string) {
    return await startWorkflow(participantId, "course_configuration", { tabNonce: nonce }) as any;
  }

  function entry(input: {
    runId: string;
    state: WorkflowState;
    presentation: Presentation;
    goalAchievedEver: boolean;
    observationIndex: number;
    action: any;
    timestamp: number;
  }) {
    const receiptId = randomUUID();
    const replayed = executeLocalWorkflowAction({
      runId: input.runId,
      workflowId: "course_configuration",
      phase: "test",
      state: input.state,
      presentation: input.presentation,
      observationIndex: input.observationIndex,
      goalAchievedEver: input.goalAchievedEver,
      receiptId,
      action: input.action,
    });
    return {
      replayed,
      queued: {
        idempotencyKey: randomUUID(),
        observationIndex: input.observationIndex,
        sourcePresentation: input.presentation,
        receipt: {
          id: receiptId,
          presentationId: input.presentation.id,
          renderedSemanticInformationIds: input.presentation.exposedInformationIds,
          renderedSemanticActionIds: input.presentation.actions.filter((action) => action.existsInState && action.exposed && action.enabled).map((action) => action.id),
          viewport: { width: 1280, height: 800 },
          clientMonotonicTimestamp: input.timestamp - 1,
        },
        action: input.action,
        clientStateAfter: replayed.state,
        clientPresentationAfter: replayed.presentation,
        clientObservation: clientObservationProof(replayed.observation),
        clientMonotonicTimestamp: input.timestamp,
        clientWallClockTimestamp: 2_000_000_000_000 + input.timestamp,
      },
    };
  }

  const payload = (runId: string, entries: any[]) => ({
    runId,
    tabNonce: nonce,
    executionProtocolVersion: LOCAL_FIRST_EXECUTION_PROTOCOL,
    entries,
  });

  it("accepts one and multiple actions, then handles exact retry and overlap without duplicates", async () => {
    const initial = await start(participantIds[0]);
    const actions = getWorkflowModule("course_configuration").referenceFixtures[0].actions;
    const first = entry({ runId: initial.runId, state: initial.state, presentation: initial.presentation, goalAchievedEver: false, observationIndex: 2, action: actions[0], timestamp: 100 });
    const once = await synchronizeWorkflowActions(participantIds[0], "course_configuration", payload(initial.runId, [first.queued])) as any;
    expect(once.confirmedThrough).toBe(2);
    const retry = await synchronizeWorkflowActions(participantIds[0], "course_configuration", payload(initial.runId, [first.queued])) as any;
    expect(retry.confirmedThrough).toBe(2);

    const second = entry({ runId: initial.runId, state: first.replayed.state, presentation: first.replayed.presentation, goalAchievedEver: first.replayed.goalAchievedEver, observationIndex: 3, action: actions[1], timestamp: 200 });
    const third = entry({ runId: initial.runId, state: second.replayed.state, presentation: second.replayed.presentation, goalAchievedEver: second.replayed.goalAchievedEver, observationIndex: 4, action: actions[2], timestamp: 300 });
    const overlapped = await synchronizeWorkflowActions(participantIds[0], "course_configuration", payload(initial.runId, [first.queued, second.queued, third.queued])) as any;
    expect(overlapped.confirmedThrough).toBe(4);
    const rows = await db.select().from(workflowObservations)
      .where(eq(workflowObservations.runId, initial.runId))
      .orderBy(workflowObservations.observationIndex);
    expect(rows).toHaveLength(4);
    expect(rows.filter((row) => row.observation.actorAction).map((row) => row.observation.actorAction!.id)).toEqual([actions[0].id, actions[1].id, actions[2].id]);
    expect(rows.slice(1).map((row) => row.clientMonotonicTimestamp)).toEqual([100, 200, 300]);
  });

  it("rejects out-of-order and unavailable actions without partially persisting", async () => {
    const initial = await start(participantIds[1]);
    const action = getWorkflowModule("course_configuration").referenceFixtures[0].actions[0];
    const outOfOrder = entry({ runId: initial.runId, state: initial.state, presentation: initial.presentation, goalAchievedEver: false, observationIndex: 3, action, timestamp: 100 });
    await expect(synchronizeWorkflowActions(participantIds[1], "course_configuration", payload(initial.runId, [outOfOrder.queued]))).rejects.toThrow(/Out-of-order/);
    const malformed = structuredClone(outOfOrder.queued);
    malformed.observationIndex = 2;
    malformed.action.id = "C_NOT_AVAILABLE";
    await expect(synchronizeWorkflowActions(participantIds[1], "course_configuration", payload(initial.runId, [malformed]))).rejects.toThrow(/not present/);
    const rows = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, initial.runId));
    expect(rows).toHaveLength(0);
  });

  for (const [offset, field, expected] of [
    [2, "clientStateAfter", /stateAfter/],
    [3, "clientPresentationAfter", /Presentation/],
    [4, "clientObservation", /observation/],
  ] as const) {
    it(`rejects tampered ${field} transactionally`, async () => {
      const initial = await start(participantIds[offset]);
      const action = getWorkflowModule("course_configuration").referenceFixtures[0].actions[0];
      const built = entry({ runId: initial.runId, state: initial.state, presentation: initial.presentation, goalAchievedEver: false, observationIndex: 2, action, timestamp: 100 });
      (built.queued as any)[field] = { ...(built.queued as any)[field], stateId: "tampered", exposedInformationIds: ["tampered"], observationIndex: 99 };
      await expect(synchronizeWorkflowActions(participantIds[offset], "course_configuration", payload(initial.runId, [built.queued]))).rejects.toThrow(expected);
      const rows = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, initial.runId));
      expect(rows).toHaveLength(0);
    });
  }

  it("serializes two divergent continuations so only one can commit", async () => {
    const initial = await start(participantIds[5]);
    const action = getWorkflowModule("course_configuration").referenceFixtures[0].actions[0];
    const left = entry({ runId: initial.runId, state: initial.state, presentation: initial.presentation, goalAchievedEver: false, observationIndex: 2, action, timestamp: 100 });
    const right = entry({ runId: initial.runId, state: initial.state, presentation: initial.presentation, goalAchievedEver: false, observationIndex: 2, action, timestamp: 101 });
    const results = await Promise.allSettled([
      synchronizeWorkflowActions(participantIds[5], "course_configuration", payload(initial.runId, [left.queued])),
      synchronizeWorkflowActions(participantIds[5], "course_configuration", payload(initial.runId, [right.queued])),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    const rows = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, initial.runId));
    expect(rows).toHaveLength(2);
  });

  it("commits a terminal batch once and returns progression only after verified derivation", async () => {
    const initial = await start(participantIds[6]);
    const workflowModule = getWorkflowModule("course_configuration");
    const actions = workflowModule.referenceFixtures[0].actions;
    let state = initial.state as WorkflowState;
    let presentation = initial.presentation as Presentation;
    let goalAchievedEver = false;
    const queued: any[] = [];
    actions.forEach((action, index) => {
      const built = entry({
        runId: initial.runId,
        state,
        presentation,
        goalAchievedEver,
        observationIndex: index + 2,
        action,
        timestamp: (index + 1) * 100,
      });
      queued.push(built.queued);
      state = built.replayed.state;
      presentation = built.replayed.presentation;
      goalAchievedEver = built.replayed.goalAchievedEver;
    });
    const completed = await synchronizeWorkflowActions(participantIds[6], "course_configuration", payload(initial.runId, queued)) as any;
    expect(completed.ended).toBe(true);
    expect(completed.next).toBe("/study/familiarity");
    const traceRows = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, initial.runId));
    const measureRows = await db.select().from(derivedMeasures).where(eq(derivedMeasures.runId, initial.runId));
    expect(traceRows).toHaveLength(actions.length + 1);
    expect(measureRows).toHaveLength(workflowModule.measureManifest.definitions.length);
    const retry = await synchronizeWorkflowActions(participantIds[6], "course_configuration", payload(initial.runId, queued)) as any;
    expect(retry.ended).toBe(true);
    expect(retry.next).toBe("/study/familiarity");
    expect(await db.select().from(workflowObservations).where(eq(workflowObservations.runId, initial.runId))).toHaveLength(actions.length + 1);
    expect(await db.select().from(derivedMeasures).where(eq(derivedMeasures.runId, initial.runId))).toHaveLength(workflowModule.measureManifest.definitions.length);
  });
});
