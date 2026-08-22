/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it, beforeAll, afterAll, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { database } from "@/db/client";
import { cohorts, participants, workflowAssignments, workflowRuns, workflowObservations, workflowPresentations, presentationReceipts } from "@/db/schema";
import { startWorkflow, acceptWorkflowAction, acceptPresentationReceipt } from "./workflow-execution";

const TEST_COHORT_ID = randomUUID();
const P_COURSE = randomUUID();
const P_INFO = randomUUID();
const P_TROUBLE = randomUUID();

const db = database();

describe("raw observation integrity", () => {
  beforeAll(async () => {
    const { getWorkflowModule } = await import("@/workflows/core/registry");
    const v1 = getWorkflowModule("course_configuration").metadata.workflowVersion;
    const v2 = getWorkflowModule("information_decision").metadata.workflowVersion;
    const v3 = getWorkflowModule("troubleshooting_recovery").metadata.workflowVersion;

    await db.insert(cohorts).values({
      id: TEST_COHORT_ID,
      name: "raw-observation-cohort",
      phase: "test",
      status: "active",
      surveyMode: "native",
      workflowVersions: {
        course_configuration: v1,
        information_decision: v2,
        troubleshooting_recovery: v3,
      },
      createdAt: new Date(),
    });

    const setupParticipant = async (pId: string, workflowId: any, version: string, conditionVariant: any = null) => {
      await db.insert(participants).values({
        id: pId,
        cohortId: TEST_COHORT_ID,
        reference: `test-raw-${pId.slice(0, 4)}`,
        accessCodeHash: randomUUID(),
        active: true,
        currentStage: "workflow",
        currentWorkflowOrdinal: 1,
      });
      const assignmentData: any = {
        participantId: pId,
        ordinal: 1,
        workflowId,
        sequenceId: "O1",
        workflowVersion: version,
      };
      if (conditionVariant) assignmentData.conditionVariant = conditionVariant;
      await db.insert(workflowAssignments).values(assignmentData);
    };

    await setupParticipant(P_COURSE, "course_configuration", v1);
    await setupParticipant(P_INFO, "information_decision", v2, { roomOrderVariant: "R1" });
    await setupParticipant(P_TROUBLE, "troubleshooting_recovery", v3);
  });

  afterAll(async () => {
    await db.delete(participants).where(eq(participants.cohortId, TEST_COHORT_ID));
    await db.delete(cohorts).where(eq(cohorts.id, TEST_COHORT_ID));
  });



  const doAction = async (pId: string, workflowId: any, runId: string, presentationId: string, actionId: string, tabNonce: string, target?: string, stepAfter?: any) => {
    // Generate receipt first
    const [pres] = await db.select().from(workflowPresentations).where(eq(workflowPresentations.id, presentationId)).limit(1);
    const presData = pres.presentation as any;
    
    // Accept receipt to make actions available
    const availableActions = presData.actions.filter((a: any) => a.existsInState && a.exposed && a.enabled).map((a: any) => a.id);
    await acceptPresentationReceipt(pId, workflowId, {
      runId,
      presentationId,
      renderedSemanticInformationIds: presData.exposedInformationIds,
      renderedSemanticActionIds: availableActions,
      viewport: { width: 1920, height: 1080 },
      clientMonotonicTimestamp: Date.now(),
      tabNonce,
    });

    // Accept action
    const req: any = {
      runId,
      presentationId,
      actionId,
      idempotencyKey: randomUUID(),
      tabNonce,
      clientMonotonicTimestamp: Date.now(),
    };
    if (target) req.target = target;
    if (stepAfter) req.after = stepAfter;

    const res = await acceptWorkflowAction(pId, workflowId, req) as any;
    return { res, req };
  };

  const verifyObservations = async (runId: string, expectedCount: number, expectedParticipantId: string, expectedWorkflowId: string) => {
    const obs = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId)).orderBy(workflowObservations.observationIndex);
    expect(obs.length).toBe(expectedCount);

    const [runRecord] = await db.select().from(workflowRuns).where(eq(workflowRuns.id, runId)).limit(1);
    const [assignmentRecord] = await db.select().from(workflowAssignments).where(eq(workflowAssignments.id, runRecord.assignmentId)).limit(1);
    
    const { getWorkflowModule } = await import("@/workflows/core/registry");
    const wfModule = getWorkflowModule(expectedWorkflowId as any);

    // Provenance checks
    expect(runRecord.participantId).toBe(expectedParticipantId);
    expect(runRecord.workflowId).toBe(expectedWorkflowId);
    expect(runRecord.workflowVersion).toBe(wfModule.metadata.workflowVersion);
    expect(runRecord.representationVersion).toBe(wfModule.metadata.representationVersion);
    expect(runRecord.observationSchemaVersion).toBe("three-workflow-observation-1.5.0");
    expect(assignmentRecord.conditionVariant).not.toBeNull();
    
    if (runRecord.workflowId === "information_decision") {
      expect((assignmentRecord.conditionVariant as any).roomOrderVariant).toBe("R1");
    }

    let initialObsCount = 0;

    for (let i = 0; i < obs.length; i++) {
      expect(obs[i].observationIndex).toBe(i + 1); // Contiguous indexing is an explicit DB invariant
      
      const record = obs[i].observation as any;
      expect(record.runId).toBe(runId);
      expect(record.qualityStatus).toBe("valid");
      
      // Exposure / Availability
      const exposed = new Set(record.exposedInformationIds);
      const available = new Set(record.availableInformationIds);
      for (const e of exposed) {
        expect(available.has(e)).toBe(true); // exposed ⊆ available
      }
      
      expect(record.representationEvidenceId).not.toBeNull();
      
      // Evidence Linkage (for all observations)
      expect(record.representationEvidenceId.startsWith("human:")).toBe(true);
      const rest = record.representationEvidenceId.slice("human:".length);
      const lastColon = rest.lastIndexOf(":");
      const presId = rest.slice(0, lastColon);
      const receiptId = rest.slice(lastColon + 1);
      const [receipt] = await db.select().from(presentationReceipts).where(eq(presentationReceipts.id, receiptId)).limit(1);
      expect(receipt.presentationId).toBe(presId);
      expect(receipt.runId).toBe(runId);
      
      const [pres] = await db.select().from(workflowPresentations).where(eq(workflowPresentations.id, presId)).limit(1);
      expect(pres.runId).toBe(runId);
      const precedingPresentation = pres.presentation as any;
      
      const expectedRenderedActions = precedingPresentation.actions.filter((a: any) => a.existsInState && a.exposed && a.enabled).map((a: any) => a.id);
      expect(new Set(receipt.renderedActionIds)).toEqual(new Set(expectedRenderedActions));
      expect(new Set(receipt.renderedInformationIds)).toEqual(new Set(precedingPresentation.exposedInformationIds));
      
      expect(record.stateBeforeId).toBe(precedingPresentation.stateId);
      expect(record.stateBeforeParameters).toEqual(precedingPresentation.stateParameters);
      expect(new Set(record.exposedInformationIds)).toEqual(new Set(precedingPresentation.exposedInformationIds));

      if (precedingPresentation.availableInformationIds) {
        expect(new Set(record.availableInformationIds)).toEqual(new Set(precedingPresentation.availableInformationIds));
      } else {
        const stateMock = { stateId: precedingPresentation.stateId, ...precedingPresentation.stateParameters };
        const ctxMock = { runId, workflowId: expectedWorkflowId, phase: "test", conditionVariant: assignmentRecord.conditionVariant, presentationId: presId };
        const expectedAvailableInformationIds = wfModule.getAvailableInformationIds(stateMock as any, ctxMock as any);
        expect(new Set(record.availableInformationIds)).toEqual(new Set(expectedAvailableInformationIds));
      }

      const expectedAvailableActionIds = precedingPresentation.actions
        .filter((a: any) => a.existsInState && a.exposed && a.enabled)
        .map((a: any) => a.id);
      expect(new Set(record.availableActionIds)).toEqual(new Set(expectedAvailableActionIds));
        
      if (i > 0) {
        expect(record.actorAction).not.toBeNull();
        expect(record.availableActionIds).toContain(record.actorAction.id);
      } else {
        expect(record.actorAction).toBeNull();
        initialObsCount++;
      }

      // Chain Reconstruction
      if (i < obs.length - 1) {
        const nextRecord = obs[i + 1].observation as any;
        expect(record.stateAfterId).toBe(nextRecord.stateBeforeId);
        expect(record.stateAfterParameters).toEqual(nextRecord.stateBeforeParameters);
      }
    }
    
    expect(initialObsCount).toBe(1);
    return obs;
  };

  it("Course trace: success path and goal boundary", async () => {
    const nonce = randomUUID().replace(/-/g, "");
    const startRes = await startWorkflow(P_COURSE, "course_configuration", { tabNonce: nonce }) as any;
    expect(startRes).toHaveProperty("runId");
    const runId = startRes.runId;

    let presId = startRes.presentation.id;
    let res: any;

    const steps = [
      { id: "C_BEGIN" },
      { id: "C_OPEN_BOARD" },
      { id: "C_CHANGE_VIEW", target: "view", after: "Board" },
      { id: "C_CHANGE_GROUP_BY", target: "groupBy", after: "Status" },
      { id: "C_DISPLAY_OPEN", target: "display" },
      { id: "C_CHANGE_COMPLETED_CARDS", target: "completedCards", after: "Hidden" },
      { id: "C_CHANGE_DUE_DATES", target: "dueDates", after: "Shown" },
      { id: "C_CHANGE_SORT_ORDER", target: "sortOrder", after: "Due date" },
      { id: "C_CHECK_SETUP" }, // Feedback shown, success
      { id: "C_RETURN_WORKSHOP" },
      { id: "C_ENROLL_ATTEMPT" },
      { id: "C_CONFIRM_ENROLLMENT" },
      { id: "C_FINISH" }
    ];

    for (let sIdx = 0; sIdx < steps.length; sIdx++) {
      const step = steps[sIdx];
      const result = await doAction(P_COURSE, "course_configuration", runId, presId, step.id, nonce, step.target, step.after);
      res = result.res;
      const doReq = result.req;
      expect(res.invalidated).toBeUndefined();
      presId = res.presentation?.id;
      
      // Test resume after C_OPEN_BOARD
      if (step.id === "C_OPEN_BOARD") {
        const obsCountBeforeResume = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        const resumeRes = await startWorkflow(P_COURSE, "course_configuration", { tabNonce: nonce }) as any;
        expect(resumeRes.restored).toBe(true);
        expect(resumeRes.runId).toBe(runId);
        expect(resumeRes.presentation.id).toBe(presId);
        const obsCountAfterResume = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        expect(obsCountAfterResume).toBe(obsCountBeforeResume);
        
        // Assert still exactly one actorAction=null observation
        const obsCheck = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId)).orderBy(workflowObservations.observationIndex);
        const nullActionObs = obsCheck.filter((o: any) => !o.observation.actorAction);
        expect(nullActionObs.length).toBe(1);
      }
      
      // Test Nonterminal Idempotency
      if (step.id === "C_CHANGE_VIEW") {
        const obsCountBeforeReplay = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        
        // Assert replay response === original production response
        const replayRes1 = await acceptWorkflowAction(P_COURSE, "course_configuration", doReq) as any;
        const obsCountAfterReplay1 = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        expect(obsCountAfterReplay1).toBe(obsCountBeforeReplay); // zero observations added
        expect(replayRes1).toEqual(res);
      }
    }
    
    expect(res.ended).toBe(true);

    const obs = await verifyObservations(runId, 14, P_COURSE, "course_configuration"); // 1 initial + 13 steps = 14 observations

    // verify goal boundary and commitment
    const checkSetupObs = obs[obs.length - 5].observation as any; // C_CHECK_SETUP
    const enrollAttemptObs = obs[obs.length - 3].observation as any; // C_ENROLL_ATTEMPT
    const confirmEnrollObs = obs[obs.length - 2].observation as any; // C_CONFIRM_ENROLLMENT
    const finishObs = obs[obs.length - 1].observation as any; // C_FINISH
    
    expect(checkSetupObs.stateAfterParameters.workspaceReady).toBe(true);
    expect(checkSetupObs.goalAchievedEverAfter).toBe(false);
    expect(enrollAttemptObs.goalAchievedEverAfter).toBe(false); // Readiness is intermediate
    expect(confirmEnrollObs.goalAchievedEverAfter).toBe(true);  // Goal achieved upon confirm
    expect(confirmEnrollObs.commitmentStateAfter).toEqual({ stage: "final", workshop: "Project Boards Basics" });
    expect(finishObs.goalAchievedEverAfter).toBe(true);         // Finish does not create goal again
    
    // Check event counts
    const allEvents = obs.flatMap((o: any) => o.observation.systemEvents || []);
    expect(allEvents.filter((e: any) => e.family === "goal_achieved").length).toBe(1);
    expect(allEvents.filter((e: any) => e.family === "ending_recorded").length).toBe(1);

    // Verify One-Hop Semantics
    const displaySubcontrols = [
      "course.control.completed_cards",
      "course.control.due_dates",
      "course.control.card_size",
      "course.control.labels"
    ];
    
    // The observation where actorAction is C_DISPLAY_OPEN means the BEFORE state was Board with Display closed
    const displayOpenObs = obs.find((o: any) => o.observation.actorAction?.id === "C_DISPLAY_OPEN")?.observation as any;
    for (const id of displaySubcontrols) {
      expect(displayOpenObs!.availableInformationIds).toContain(id);
      expect(displayOpenObs!.exposedInformationIds).not.toContain(id);
    }
    
    // The NEXT observation after C_DISPLAY_OPEN has the BEFORE state where Display is open
    const displayCloseObs = obs.find((o: any) => o.observation.actorAction?.id === "C_CHANGE_COMPLETED_CARDS")?.observation as any; // Action after C_DISPLAY_OPEN
    for (const id of displaySubcontrols) {
      expect(displayCloseObs!.exposedInformationIds).toContain(id);
    }
    
    // Check terminal explicit fields
    expect(finishObs.endingStatus).toBe("successful_finish");
    expect(finishObs.goalCurrentBefore).toBe(true);
    expect(finishObs.goalCurrentAfter).toBe(true);
    expect(finishObs.goalAchievedEverBefore).toBe(true);
    expect(finishObs.goalAchievedEverAfter).toBe(true);
    expect(finishObs.commitmentStateBefore).toEqual({ stage: "final", workshop: "Project Boards Basics" });
    expect(finishObs.commitmentStateAfter).toEqual({ stage: "final", workshop: "Project Boards Basics" });
  });

  it("Information trace: collapsed exposure and provisional commitment", async () => {
    const nonce = randomUUID().replace(/-/g, "");
    const startRes = await startWorkflow(P_INFO, "information_decision", { tabNonce: nonce }) as any;
    expect(startRes).toHaveProperty("runId");
    const runId = startRes.runId;

    let presId = startRes.presentation.id;
    let res: any;

    const steps = [
      { id: "I_BEGIN" },
      { id: "I_VIEW_DETAILS", target: "juniper" },
      { id: "I_OPEN_SECTION", target: "features" },
      { id: "I_SELECT_PRIMARY", target: "juniper" },
      { id: "I_CONFIRM_RESERVATION" },
      { id: "I_FINISH" }
    ];

    for (const step of steps) {
      const result = await doAction(P_INFO, "information_decision", runId, presId, step.id, nonce, step.target);
      res = result.res;
      const doReq = result.req;
      expect(res.invalidated).toBeUndefined();
      presId = res.presentation?.id;
      
      // Test Resume
      if (step.id === "I_VIEW_DETAILS") {
        const obsCountBeforeResume = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        const resumeRes = await startWorkflow(P_INFO, "information_decision", { tabNonce: nonce }) as any;
        expect(resumeRes.restored).toBe(true);
        expect(resumeRes.runId).toBe(runId);
        expect(resumeRes.presentation.id).toBe(presId);
        const obsCountAfterResume = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        expect(obsCountAfterResume).toBe(obsCountBeforeResume);
        const obsCheck = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId)).orderBy(workflowObservations.observationIndex);
        const nullActionObs = obsCheck.filter((o: any) => !o.observation.actorAction);
        expect(nullActionObs.length).toBe(1);
      }
      
      // Test Nonterminal Idempotency AFTER the original action has been submitted
      if (step.id === "I_OPEN_SECTION") {
        const obsCountBeforeReplay = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        const replayRes1 = await acceptWorkflowAction(P_INFO, "information_decision", doReq) as any;
        const obsCountAfterReplay1 = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
        expect(obsCountAfterReplay1).toBe(obsCountBeforeReplay); // zero observations added
        expect(replayRes1).toEqual(res);
      }
    }

    const obs = await verifyObservations(runId, 7, P_INFO, "information_decision"); // 1 initial + 6 steps = 7 observations
    
    const juniperFeatures = [
      "information.room.juniper.movable_furniture",
      "information.room.juniper.natural_light",
      "information.room.juniper.physical_writable_surface",
      "information.room.juniper.storage",
    ];

    const viewDetailsObs = obs.find((o: any) => o.observation.actorAction?.id === "I_VIEW_DETAILS")?.observation as any;
    for (const f of juniperFeatures) {
      expect(viewDetailsObs!.availableInformationIds).not.toContain(f);
    }
    
    const openSectionObs = obs.find((o: any) => o.observation.actorAction?.id === "I_OPEN_SECTION")?.observation as any;
    for (const f of juniperFeatures) {
      expect(openSectionObs!.availableInformationIds).toContain(f);
      expect(openSectionObs!.exposedInformationIds).not.toContain(f);
    }

    const selectPrimaryObs = obs.find((o: any) => o.observation.actorAction?.id === "I_SELECT_PRIMARY")?.observation as any; // NEXT observation after I_OPEN_SECTION
    for (const f of juniperFeatures) {
      expect(selectPrimaryObs!.exposedInformationIds).toContain(f);
    }
    
    // Verify goal and events
    const confirmObs = obs.find((o: any) => o.observation.actorAction?.id === "I_CONFIRM_RESERVATION")?.observation as any;
    const finishObs = obs.find((o: any) => o.observation.actorAction?.id === "I_FINISH")?.observation as any;
    
    expect(selectPrimaryObs!.goalAchievedEverAfter).toBe(false); 
    expect(selectPrimaryObs!.commitmentStateAfter).toEqual({ stage: "provisional", primaryRoom: "juniper", backupRoom: null });
    
    expect(confirmObs!.goalAchievedEverAfter).toBe(true);
    expect(confirmObs!.commitmentStateAfter).toEqual({ stage: "final", primaryRoom: "juniper", backupRoom: null });
    
    const confirmEvents = confirmObs!.systemEvents || [];
    expect(confirmEvents.some((e: any) => e.id === "information.reservation_confirmed" && e.family === "commitment_recorded")).toBe(true);
    expect(confirmEvents.some((e: any) => e.id === "core.goal_achieved" && e.family === "goal_achieved")).toBe(true);
    
    // Check event counts
    const allEvents = obs.flatMap((o: any) => o.observation.systemEvents || []);
    expect(allEvents.filter((e: any) => e.family === "goal_achieved").length).toBe(1);
    expect(allEvents.filter((e: any) => e.id === "information.reservation_confirmed" && e.family === "commitment_recorded").length).toBe(1);
    expect(allEvents.filter((e: any) => e.family === "ending_recorded").length).toBe(1);
    
    const finishEvents = finishObs!.systemEvents || [];
    expect(finishEvents.some((e: any) => e.family === "commitment_recorded")).toBe(false);
    
    expect(finishObs!.endingStatus).toBe("successful_finish");
    expect(finishObs!.goalCurrentBefore).toBe(true);
    expect(finishObs!.goalCurrentAfter).toBe(true);
    expect(finishObs!.goalAchievedEverBefore).toBe(true);
    expect(finishObs!.goalAchievedEverAfter).toBe(true);
    expect(finishObs!.commitmentStateBefore).toEqual({ stage: "final", primaryRoom: "juniper", backupRoom: null });
    expect(finishObs!.commitmentStateAfter).toEqual({ stage: "final", primaryRoom: "juniper", backupRoom: null });
  });

  it("Troubleshooting trace: product rejection vs request rejection and idempotency", async () => {
    const nonce = randomUUID().replace(/-/g, "");
    const startRes = await startWorkflow(P_TROUBLE, "troubleshooting_recovery", { tabNonce: nonce }) as any;
    expect(startRes).toHaveProperty("runId");
    const runId = startRes.runId;

    let presId = startRes.presentation.id;
    let res: any;
    
    let resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_BEGIN", nonce);
    res = resResult.res;
    presId = res.presentation.id;
    
    // Test Resume
    const obsCountBeforeResume = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    const resumeRes = await startWorkflow(P_TROUBLE, "troubleshooting_recovery", { tabNonce: nonce }) as any;
    expect(resumeRes.restored).toBe(true);
    expect(resumeRes.runId).toBe(runId);
    expect(resumeRes.presentation.id).toBe(presId);
    const obsCountAfterResume = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterResume).toBe(obsCountBeforeResume);
    const obsCheck = await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId)).orderBy(workflowObservations.observationIndex);
    const nullActionObs = obsCheck.filter((o: any) => !o.observation.actorAction);
    expect(nullActionObs.length).toBe(1);
    
    // Test unexposed/disabled action
    const obsCountBeforeUnexposed = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    await expect(doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_FILE_MENU", nonce))
      .rejects.toThrow("Action is not present in the current presentation");
    const obsCountAfterUnexposed = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterUnexposed).toBe(obsCountBeforeUnexposed);

    // Test stale presentation (using a real earlier presentation that was once valid)
    const stalePresId = startRes.presentation.id; // The presentation BEFORE T_BEGIN
    const obsCountBeforeStale = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    await expect(acceptWorkflowAction(P_TROUBLE, "troubleshooting_recovery", {
      runId, presentationId: stalePresId, actionId: "T_GO_MY_FILES", idempotencyKey: randomUUID(), tabNonce: nonce, clientMonotonicTimestamp: Date.now()
    })).rejects.toThrow("Stale presentation action");
    const obsCountAfterStale = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterStale).toBe(obsCountBeforeStale);
    
    // Test wrong participant
    const obsCountBeforeWrong = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    await expect(acceptWorkflowAction(P_COURSE, "troubleshooting_recovery", {
      runId, presentationId: presId, actionId: "T_GO_MY_FILES", idempotencyKey: randomUUID(), tabNonce: nonce, clientMonotonicTimestamp: Date.now()
    })).rejects.toThrow();
    const obsCountAfterWrong = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterWrong).toBe(obsCountBeforeWrong);
    
    const obsCountBeforeGo = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    const replayIdempotencyKey = randomUUID();
    const replayReq: any = { runId, presentationId: presId, actionId: "T_GO_MY_FILES", idempotencyKey: replayIdempotencyKey, tabNonce: nonce, clientMonotonicTimestamp: Date.now() };
    
    // Need to accept receipt first
    const [pres] = await db.select().from(workflowPresentations).where(eq(workflowPresentations.id, presId)).limit(1);
    const presData = pres.presentation as any;
    const availableActions = presData.actions.filter((a: any) => a.existsInState && a.exposed && a.enabled).map((a: any) => a.id);
    await acceptPresentationReceipt(P_TROUBLE, "troubleshooting_recovery", {
      runId, presentationId: presId, renderedSemanticInformationIds: presData.exposedInformationIds, renderedSemanticActionIds: availableActions, viewport: { width: 1920, height: 1080 }, clientMonotonicTimestamp: Date.now(), tabNonce: nonce,
    });
    
    const replayRes1 = await acceptWorkflowAction(P_TROUBLE, "troubleshooting_recovery", replayReq) as any;
    const obsCountAfterGo = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterGo).toBe(obsCountBeforeGo + 1);
    
    // Replay Nonterminal
    const replayRes2 = await acceptWorkflowAction(P_TROUBLE, "troubleshooting_recovery", replayReq) as any;
    const obsCountAfterReplayGo = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterReplayGo).toBe(obsCountAfterGo);
    expect(replayRes1).toEqual(replayRes2);
    
    res = replayRes1;
    presId = res.presentation.id;
    
    // Extract virtual files to find target IDs
    const myFilesState = res.presentation.stateParameters as any;
    const wordFileId = myFilesState.virtualFiles.find((f: any) => f.actualFormat === "word_document").id;

    // 1. Product Rejection: Attempt to add unchanged Word doc
    const obsCountBeforeReject = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_ADD_FILE", nonce, wordFileId);
    res = resResult.res;
    presId = res.presentation.id;
    const obsCountAfterReject = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterReject).toBe(obsCountBeforeReject + 1); // exactly 1 observation added
    
    // 2. Request Rejection: non-existent action ID
    const obsCountBeforeInvalid = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    await expect(doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "NON_EXISTENT", nonce))
      .rejects.toThrow("Action is not present in the current presentation");
    const obsCountAfterInvalid = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterInvalid).toBe(obsCountBeforeInvalid); // zero observations added
    
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_OPEN_DOCUMENT", nonce, wordFileId);
    res = resResult.res;
    presId = res.presentation.id;
    
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_FILE_MENU", nonce);
    res = resResult.res;
    presId = res.presentation.id;
    
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_EXPORT_OPEN", nonce, wordFileId);
    res = resResult.res;
    presId = res.presentation.id;
    
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_EXPORT_SELECT", nonce, "pdf");
    res = resResult.res;
    presId = res.presentation.id;
    
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_EXPORT_COMMIT", nonce, undefined, { selectedFormat: "pdf" });
    res = resResult.res;
    presId = res.presentation.id;
    
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_GO_MY_FILES", nonce);
    res = resResult.res;
    presId = res.presentation.id;
    
    const newFilesState = res.presentation.stateParameters as any;
    const pdfFileId = newFilesState.virtualFiles.find((f: any) => f.actualFormat === "pdf").id;
    
    resResult = await doAction(P_TROUBLE, "troubleshooting_recovery", runId, presId, "T_ADD_FILE", nonce, pdfFileId);
    res = resResult.res;
    presId = res.presentation.id;

    // Test Idempotency
    const idemKey = randomUUID();
    
    // Accept receipt for presId before idempotency test
    const [pres2] = await db.select().from(workflowPresentations).where(eq(workflowPresentations.id, presId)).limit(1);
    const presData2 = pres2.presentation as any;
    const availableActions2 = presData2.actions.filter((a: any) => a.existsInState && a.exposed && a.enabled).map((a: any) => a.id);
    await acceptPresentationReceipt(P_TROUBLE, "troubleshooting_recovery", {
      runId, presentationId: presId, renderedSemanticInformationIds: presData2.exposedInformationIds, renderedSemanticActionIds: availableActions2, viewport: { width: 1920, height: 1080 }, clientMonotonicTimestamp: Date.now(), tabNonce: nonce,
    });
    
    const finishReq = { runId, presentationId: presId, actionId: "T_FINISH", idempotencyKey: idemKey, tabNonce: nonce, clientMonotonicTimestamp: Date.now() };
    const obsCountBeforeFinish = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    const finishRes1 = await acceptWorkflowAction(P_TROUBLE, "troubleshooting_recovery", finishReq) as any;
    const obsCountAfterFinish1 = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterFinish1).toBe(obsCountBeforeFinish + 1);

    const finishRes2 = await acceptWorkflowAction(P_TROUBLE, "troubleshooting_recovery", finishReq) as any;
    const obsCountAfterFinish2 = (await db.select().from(workflowObservations).where(eq(workflowObservations.runId, runId))).length;
    expect(obsCountAfterFinish2).toBe(obsCountAfterFinish1); // zero added

    expect(finishRes1).toEqual(finishRes2); // Identical response

    const obs = await verifyObservations(runId, 12, P_TROUBLE, "troubleshooting_recovery");
    
    // Check product rejection system event
    const invalidAddObs = obs.find((o: any) => o.observation.actorAction?.id === "T_ADD_FILE" && o.observation.systemEvents.some((e: any) => e.family === "action_rejected"))?.observation as any;
    expect(invalidAddObs).toBeDefined();
    expect(invalidAddObs.systemEvents.filter((e: any) => e.family === "action_rejected").length).toBe(1);

    // Verify Goal and Events
    const exportCommitObs = obs.find((o: any) => o.observation.actorAction?.id === "T_EXPORT_COMMIT")?.observation as any;
    expect(exportCommitObs!.systemEvents.some((e: any) => e.family === "object_created")).toBe(true);
    expect(exportCommitObs!.goalAchievedEverAfter).toBe(false);

    // Ensure valid Add triggered goal
    const validAddObs = obs.find((o: any) => o.observation.actorAction?.id === "T_ADD_FILE" && o.observation.goalAchievedEverAfter === true)?.observation as any;
    expect(validAddObs!.goalAchievedEverAfter).toBe(true);
    expect(validAddObs!.systemEvents.some((e: any) => e.family === "goal_achieved")).toBe(true);
    
    // Check event counts
    const allEvents = obs.flatMap((o: any) => o.observation.systemEvents || []);
    expect(allEvents.filter((e: any) => e.family === "goal_achieved").length).toBe(1);
    expect(allEvents.filter((e: any) => e.family === "action_rejected").length).toBe(1);
    expect(allEvents.filter((e: any) => e.family === "ending_recorded").length).toBe(1);
    
    // Check finish didn't duplicate goal
    const finishObs = obs[obs.length - 1].observation as any;
    expect(finishObs.systemEvents.some((e: any) => e.family === "goal_achieved")).toBe(false);
    
    // One-hop semantics
    expect(invalidAddObs!.availableInformationIds).not.toContain("troubleshooting.file_menu");
    
    // The observation where actorAction is T_FILE_MENU means the state BEFORE was T-S3 (Document View)
    const docViewObs = obs.find((o: any) => o.observation.actorAction?.id === "T_FILE_MENU")?.observation as any;
    expect(docViewObs!.availableInformationIds).toContain("troubleshooting.file_menu");
    expect(docViewObs!.exposedInformationIds).not.toContain("troubleshooting.file_menu");
    expect(docViewObs!.availableInformationIds).not.toContain("troubleshooting.export_dialog");

    expect(finishObs.endingStatus).toBe("successful_finish");
    expect(finishObs.goalCurrentBefore).toBe(true);
    expect(finishObs.goalCurrentAfter).toBe(true);
    expect(finishObs.goalAchievedEverBefore).toBe(true);
    expect(finishObs.goalAchievedEverAfter).toBe(true);
    // Troubleshooting commitment state
    expect(finishObs.commitmentStateBefore).toEqual({ stage: "final", fileId: "export_pdf_1" });
    expect(finishObs.commitmentStateAfter).toEqual({ stage: "final", fileId: "export_pdf_1" });
  });
});
