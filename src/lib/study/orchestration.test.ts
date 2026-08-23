/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, beforeAll, afterAll, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { database } from "@/db/client";
import { cohorts, participants, workflowAssignments, workflowRuns } from "@/db/schema";
import { startWorkflow, acceptWorkflowAction, acceptPresentationReceipt } from "./workflow-execution";

const TEST_COHORT_ID = randomUUID();
const PARTICIPANTS = {
  MAIN: randomUUID(),
  O1: randomUUID(),
  O2: randomUUID(),
  O3: randomUUID(),
  O4: randomUUID(),
  O5: randomUUID(),
  O6: randomUUID(),
  SMALL_VIEWPORT: randomUUID(),
};

const PERMUTATIONS = {
  O1: ["course_configuration", "information_decision", "troubleshooting_recovery"],
  O2: ["course_configuration", "troubleshooting_recovery", "information_decision"],
  O3: ["information_decision", "course_configuration", "troubleshooting_recovery"],
  O4: ["information_decision", "troubleshooting_recovery", "course_configuration"],
  O5: ["troubleshooting_recovery", "course_configuration", "information_decision"],
  O6: ["troubleshooting_recovery", "information_decision", "course_configuration"],
} as const;

const db = database();

describe("shared orchestration integration", () => {
  beforeAll(async () => {
    const { getWorkflowModule } = await import("@/workflows/core/registry");
    const v1 = getWorkflowModule("course_configuration").metadata.workflowVersion;
    const v2 = getWorkflowModule("information_decision").metadata.workflowVersion;
    const v3 = getWorkflowModule("troubleshooting_recovery").metadata.workflowVersion;

    await db.insert(cohorts).values({
      id: TEST_COHORT_ID,
      name: "test-cohort",
      phase: "test", // TEST COHORT SAFETY
      status: "active",
      workflowVersions: {
        course_configuration: v1,
        information_decision: v2,
        troubleshooting_recovery: v3,
      },
      createdAt: new Date(),
    });

    for (const [key, pId] of Object.entries(PARTICIPANTS)) {
      await db.insert(participants).values({
        id: pId,
        cohortId: TEST_COHORT_ID,
        reference: `test-ref-${key}`,
        accessCodeHash: randomUUID(),
        active: true,
        currentStage: "workflow",
        currentWorkflowOrdinal: 1,
      });

      const sequenceId = key === "MAIN" || key === "SMALL_VIEWPORT" ? "O1" : key;
      const sequence = PERMUTATIONS[sequenceId as keyof typeof PERMUTATIONS];
      for (let i = 0; i < sequence.length; i++) {
        const workflowId = sequence[i];
        let conditionVariant = {};
        if (workflowId === "information_decision") {
          conditionVariant = { roomOrderVariant: "R7" };
        }
        await db.insert(workflowAssignments).values({
          id: randomUUID(),
          participantId: pId,
          workflowId: workflowId as any,
          ordinal: i + 1,
          sequenceId,
          workflowVersion: workflowId === "course_configuration" ? v1 : workflowId === "information_decision" ? v2 : v3,
          conditionVariant,
        });
      }
    }
  });

  afterAll(async () => {
    for (const pId of Object.values(PARTICIPANTS)) {
      await db.delete(participants).where(eq(participants.id, pId));
    }
    await db.delete(cohorts).where(eq(cohorts.id, TEST_COHORT_ID));
  });

  async function autoReceipt(participantId: string, workflowId: string, res: any, tabNonce: string, timestamp: number) {
    if (res.ended) return;
    const presentation = res.presentation;
    const renderedSemanticInformationIds = presentation.exposedInformationIds || [];
    const renderedSemanticActionIds = presentation.actions.filter((a: any) => a.existsInState && a.exposed && a.enabled).map((a: any) => a.id);
    const receiptRes = await acceptPresentationReceipt(participantId, workflowId, {
      runId: res.runId,
      presentationId: presentation.id,
      renderedSemanticInformationIds,
      renderedSemanticActionIds,
      viewport: { width: 1280, height: 800 },
      clientMonotonicTimestamp: timestamp,
      tabNonce,
    }) as any;
    if (receiptRes?.invalidated) throw new Error(`Receipt invalidated: ${receiptRes.reason}`);
  }

  it("orchestration sequence: assignments, actions, progression, idempotency, and handoffs", async () => {
    const pId = PARTICIPANTS.MAIN;
    const NONCE1 = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");

    // 1. start assigned workflow succeeds
    const startRes = await startWorkflow(pId, "course_configuration", { tabNonce: NONCE1 }) as any;
    expect(startRes).toHaveProperty("runId");
    expect(startRes.restored).toBe(false);

    await autoReceipt(pId, "course_configuration", startRes, NONCE1, 50);

    // 2. Add one real successful_finish for Course
    // C_BEGIN -> C_OPEN_BOARD -> View=Board, Group=Status -> C_DISPLAY_OPEN -> Completed=Hidden, Due dates=Shown, Sort=Due date -> C_CHECK_SETUP -> C_RETURN_WORKSHOP -> C_ENROLL_ATTEMPT -> C_CONFIRM_ENROLLMENT -> C_FINISH
    
    // C_BEGIN
    let nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: startRes.presentation.id, actionId: "C_BEGIN", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 60,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 70);

    // C_OPEN_BOARD
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_OPEN_BOARD", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 80,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 90);

    // View = Board
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_CHANGE_VIEW", target: "view", after: "Board", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 100,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 110);

    // Group = Status
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_CHANGE_GROUP_BY", target: "groupBy", after: "Status", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 120,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 130);

    // C_DISPLAY_OPEN
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_DISPLAY_OPEN", target: "display", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 140,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 150);

    // Completed = Hidden
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_CHANGE_COMPLETED_CARDS", target: "completedCards", after: "Hidden", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 160,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 170);

    // Due dates = Shown
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_CHANGE_DUE_DATES", target: "dueDates", after: "Shown", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 180,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 190);

    // Sort = Due date
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_CHANGE_SORT_ORDER", target: "sortOrder", after: "Due date", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 200,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 210);

    // C_CHECK_SETUP
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_CHECK_SETUP", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 220,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 230);

    // C_RETURN_WORKSHOP
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_RETURN_WORKSHOP", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 240,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 250);

    // C_ENROLL_ATTEMPT
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_ENROLL_ATTEMPT", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 260,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 270);

    // C_CONFIRM_ENROLLMENT
    nextPres = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_CONFIRM_ENROLLMENT", idempotencyKey: randomUUID(), tabNonce: NONCE1, clientMonotonicTimestamp: 280,
    }) as any;
    await autoReceipt(pId, "course_configuration", { runId: startRes.runId, presentation: nextPres.presentation }, NONCE1, 290);

    // C_FINISH
    const endIdempKey = randomUUID();
    const endRes1 = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId, presentationId: nextPres.presentation.id, actionId: "C_FINISH", idempotencyKey: endIdempKey, tabNonce: NONCE1, clientMonotonicTimestamp: 300,
    }) as any;

    expect(endRes1.ended).toBe(true);
    const [runCheck] = await db.select({ endingStatus: workflowRuns.endingStatus }).from(workflowRuns).where(eq(workflowRuns.id, startRes.runId));
    expect(runCheck.endingStatus).toBe("successful_finish");
    expect(endRes1.next).toBe("/study/workflow/information_decision");

    // Idempotency replay of terminal action
    const endRes2 = await acceptWorkflowAction(pId, "course_configuration", {
      runId: startRes.runId,
      presentationId: nextPres.presentation.id,
      actionId: "C_FINISH",
      idempotencyKey: endIdempKey,
      tabNonce: NONCE1,
      clientMonotonicTimestamp: 310,
    }) as any;
    expect(endRes2).toEqual(endRes1);
    
    // start next workflow
    const NONCE2 = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
    const infoRes = await startWorkflow(pId, "information_decision", { tabNonce: NONCE2 }) as any;
    await autoReceipt(pId, "information_decision", infoRes, NONCE2, 50);

    // I_BEGIN
    const infoNext = await acceptWorkflowAction(pId, "information_decision", {
      runId: infoRes.runId, presentationId: infoRes.presentation.id, actionId: "I_BEGIN", idempotencyKey: randomUUID(), tabNonce: NONCE2, clientMonotonicTimestamp: 100,
    }) as any;
    await autoReceipt(pId, "information_decision", { runId: infoRes.runId, presentation: infoNext.presentation }, NONCE2, 150);

    // d. Information condition variant persists across resume
    // We call startWorkflow again for the same participant/workflow
    const infoResumeRes = await startWorkflow(pId, "information_decision", { tabNonce: NONCE2 }) as any;
    expect(infoResumeRes.restored).toBe(true);
    expect(infoResumeRes.runId).toBe(infoRes.runId);
    expect(infoResumeRes.presentation.id).toBe(infoNext.presentation.id);
    expect(infoResumeRes.presentation.conditionVariant.roomOrderVariant).toBe("R7");

    const infoEnd = await acceptWorkflowAction(pId, "information_decision", {
      runId: infoRes.runId, presentationId: infoNext.presentation.id, actionId: "I_FINISH", idempotencyKey: randomUUID(), tabNonce: NONCE2, clientMonotonicTimestamp: 200,
    }) as any;
    expect(infoEnd.ended).toBe(true);
    expect(infoEnd.next).toBe("/study/workflow/troubleshooting_recovery");

    // Start troubleshooting
    const NONCE3 = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
    const trRes = await startWorkflow(pId, "troubleshooting_recovery", { tabNonce: NONCE3 }) as any;
    await autoReceipt(pId, "troubleshooting_recovery", trRes, NONCE3, 50);

    const trNext = await acceptWorkflowAction(pId, "troubleshooting_recovery", {
      runId: trRes.runId, presentationId: trRes.presentation.id, actionId: "T_BEGIN", idempotencyKey: randomUUID(), tabNonce: NONCE3, clientMonotonicTimestamp: 100,
    }) as any;
    await autoReceipt(pId, "troubleshooting_recovery", { runId: trRes.runId, presentation: trNext.presentation }, NONCE3, 150);

    const trEnd = await acceptWorkflowAction(pId, "troubleshooting_recovery", {
      runId: trRes.runId, presentationId: trNext.presentation.id, actionId: "T_ABANDON", idempotencyKey: randomUUID(), tabNonce: NONCE3, clientMonotonicTimestamp: 200,
    }) as any;
    expect(trEnd.ended).toBe(true);
    
    // e. final workflow advances directly to familiarity.
    expect(trEnd.next).toBe("/study/familiarity");
    const [participantAfterWorkflows] = await db.select({ stage: participants.currentStage }).from(participants).where(eq(participants.id, pId));
    expect(participantAfterWorkflows.stage).toBe("familiarity");
  }, 60000);

  it("accepts a small viewport and never auto-advances after an automatic receipt failure", async () => {
    const participantId = PARTICIPANTS.SMALL_VIEWPORT;
    const nonce = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
    const started = await startWorkflow(participantId, "course_configuration", { tabNonce: nonce }) as any;
    const receipt = await acceptPresentationReceipt(participantId, "course_configuration", {
      runId: started.runId,
      presentationId: started.presentation.id,
      renderedSemanticInformationIds: started.presentation.exposedInformationIds,
      renderedSemanticActionIds: started.presentation.actions.filter((action: any) => action.existsInState && action.exposed && action.enabled).map((action: any) => action.id),
      viewport: { width: 1279, height: 800 },
      clientMonotonicTimestamp: 50,
      tabNonce: nonce,
    }) as any;

    expect(receipt).toMatchObject({ accepted: true });
    expect(receipt.invalidated).toBeUndefined();
    expect(receipt.next).toBeUndefined();
    const [participant] = await db.select({ stage: participants.currentStage, ordinal: participants.currentWorkflowOrdinal })
      .from(participants).where(eq(participants.id, participantId));
    expect(participant).toEqual({ stage: "workflow", ordinal: 1 });

    const invalidated = await acceptPresentationReceipt(participantId, "course_configuration", {
      runId: started.runId,
      presentationId: started.presentation.id,
      renderedSemanticInformationIds: ["not-the-rendered-information"],
      renderedSemanticActionIds: ["not-the-rendered-action"],
      viewport: { width: 640, height: 480 },
      clientMonotonicTimestamp: 60,
      tabNonce: nonce,
    }) as any;
    expect(invalidated).toMatchObject({ invalidated: true, reason: "presentation_receipt_mismatch" });
    expect(invalidated.next).toBeUndefined();
    const [participantAfterInvalidation] = await db.select({ stage: participants.currentStage, ordinal: participants.currentWorkflowOrdinal })
      .from(participants).where(eq(participants.id, participantId));
    expect(participantAfterInvalidation).toEqual({ stage: "workflow", ordinal: 1 });
  });

  it("all six O1-O6 permutations advance through the three workflows in the correct order", async () => {
    await Promise.all(Object.entries(PERMUTATIONS).map(async ([sequenceId, expectedOrder]) => {
      const pId = PARTICIPANTS[sequenceId as keyof typeof PERMUTATIONS];
      for (let i = 0; i < expectedOrder.length; i++) {
        const expectedWorkflow = expectedOrder[i];
        const nonce = randomUUID().replace(/-/g, "");
        const startRes = await startWorkflow(pId, expectedWorkflow, { tabNonce: nonce }) as any;
        expect(startRes).toHaveProperty("runId");
        
        await autoReceipt(pId, expectedWorkflow, startRes, nonce, 50);
        
        let actionId = "C_BEGIN";
        let endActionId = "C_ABANDON";
        if (expectedWorkflow === "information_decision") { actionId = "I_BEGIN"; endActionId = "I_FINISH"; }
        if (expectedWorkflow === "troubleshooting_recovery") { actionId = "T_BEGIN"; endActionId = "T_ABANDON"; }
        
        const nextRes = await acceptWorkflowAction(pId, expectedWorkflow, {
          runId: startRes.runId, presentationId: startRes.presentation.id, actionId, idempotencyKey: randomUUID(), tabNonce: nonce, clientMonotonicTimestamp: 100,
        }) as any;
        await autoReceipt(pId, expectedWorkflow, { runId: startRes.runId, presentation: nextRes.presentation }, nonce, 150);
        
        const endRes = await acceptWorkflowAction(pId, expectedWorkflow, {
          runId: startRes.runId, presentationId: nextRes.presentation.id, actionId: endActionId, idempotencyKey: randomUUID(), tabNonce: nonce, clientMonotonicTimestamp: 200,
        }) as any;
        
        expect(endRes.ended).toBe(true);
        if (i < 2) {
          expect(endRes.next).toBe(`/study/workflow/${expectedOrder[i + 1]}`);
        } else {
          expect(endRes.next).toBe("/study/familiarity");
        }
      }
      
      // All 3 workflows ended, should now reject any start attempt
      const failNonce = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
      await expect(startWorkflow(pId, "course_configuration", { tabNonce: failNonce })).rejects.toThrow(/not current/);
    }));
  }, 120000);
});
