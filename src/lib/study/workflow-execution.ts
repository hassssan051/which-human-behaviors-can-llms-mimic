import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import { database } from "@/db/client";
import {
  cohorts,
  derivedMeasures,
  idempotentWorkflowActions,
  participants,
  presentationReceipts,
  workflowAssignments,
  workflowObservations,
  workflowPresentations,
  workflowRuns,
} from "@/db/schema";
import { createObservation, assertManifestConformance } from "@/workflows/core/observation";
import { assertDeclaredMeasureIds } from "@/workflows/core/measures";
import { endingForAction } from "@/workflows/core/endings";
import { getWorkflowModule } from "@/workflows/core/registry";
import {
  representationEvidenceId,
  assertAcceptedPresentationReceipt,
  validateActionAgainstPresentation,
  validatePresentationReceipt,
} from "@/workflows/core/representation";
import type {
  JsonValue,
  Presentation,
  RunContext,
  SemanticAction,
  WorkflowId,
  WorkflowState,
} from "@/workflows/core/types";
import { presentationReceiptSchema, semanticActionSchema, startWorkflowSchema, workflowSyncSchema } from "./schemas";
import { assertRunAcceptsAction, resolveIdempotentReplay } from "./execution-policy";
import { finalWorkflowProgression } from "./progression";
import {
  assertClientReplayMatches,
  assertNextWorkflowIndex,
  executeLocalWorkflowAction,
  LOCAL_FIRST_EXECUTION_PROTOCOL,
  workflowJsonEqual,
} from "./client-workflow-engine";

export class WorkflowSyncIntegrityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkflowSyncIntegrityError";
  }
}

function integrityError(message: string): never {
  throw new WorkflowSyncIntegrityError(message);
}

function verifyClientClaim<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    if (error instanceof WorkflowSyncIntegrityError) throw error;
    throw new WorkflowSyncIntegrityError(error instanceof Error ? error.message : "Workflow synchronization integrity check failed");
  }
}

type StudyTransaction = Parameters<Parameters<ReturnType<typeof database>["transaction"]>[0]>[0];

const nonceHash = (nonce: string) => createHash("sha256").update(nonce).digest("hex");
const fingerprint = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

function context(input: {
  runId: string;
  workflowId: WorkflowId;
  phase: "test" | "study";
  conditionVariant: JsonValue;
  presentationId: string;
}): RunContext {
  return input;
}

function stateFrom(value: JsonValue): WorkflowState {
  if (value === null || Array.isArray(value) || typeof value !== "object" || typeof value.stateId !== "string") {
    throw new Error("Persisted workflow state is invalid");
  }
  return value as WorkflowState;
}

function availableInformationIds(
  workflowModule: ReturnType<typeof getWorkflowModule>,
  state: WorkflowState,
  presentation: Presentation,
  runId: string,
  phase: "test" | "study" = "study",
) {
  return workflowModule.getAvailableInformationIds(state, context({
    runId,
    workflowId: workflowModule.metadata.id,
    phase,
    conditionVariant: presentation.conditionVariant,
    presentationId: presentation.id,
  }));
}

async function invalidateForSessionInterruption(
  tx: StudyTransaction,
  run: typeof workflowRuns.$inferSelect,
  presentation: Presentation,
) {
  const workflowModule = getWorkflowModule(run.workflowId);
  const state = stateFrom(run.state);
  const status = workflowModule.getResearchStatus(state);
  const observationIndex = run.lastObservationIndex + 1;
  const observation = createObservation({
    runId: run.id,
    workflowId: run.workflowId,
    observationIndex,
    stateBefore: state,
    stateAfter: state,
    presentation,
    availableInformationIds: availableInformationIds(workflowModule, state, presentation, run.id),
    representationEvidenceId: null,
    actorAction: null,
    systemEvents: [{ id: "core.session_interruption", family: "technical_invalid", payload: { reason: "session_interruption" } }],
    beforeStatus: status,
    afterStatus: status,
    goalAchievedEverBefore: run.goalAchievedEver,
    endingStatus: "technical_invalid_ending",
    qualityStatus: "technical_invalid",
  });
  assertManifestConformance(observation, workflowModule.observationManifest);
  await tx.insert(workflowObservations).values({
    runId: run.id,
    observationIndex,
    representationEvidenceId: null,
    observation,
  });
  await tx.update(workflowRuns).set({
    lastObservationIndex: observationIndex,
    endingStatus: "technical_invalid_ending",
    qualityStatus: "technical_invalid",
    disposition: "technical_invalid",
    technicalReason: "session_interruption",
    endedAt: new Date(),
  }).where(eq(workflowRuns.id, run.id));
  return { invalidated: true as const, reason: "session_interruption" };
}

async function advanceParticipantAfterRun(
  tx: StudyTransaction,
  participantId: string,
  assignmentId: string,
): Promise<string> {
  const [currentAssignment] = await tx.select({ ordinal: workflowAssignments.ordinal }).from(workflowAssignments)
    .where(eq(workflowAssignments.id, assignmentId)).limit(1);
  const [nextAssignment] = currentAssignment
    ? await tx.select({ workflowId: workflowAssignments.workflowId, ordinal: workflowAssignments.ordinal }).from(workflowAssignments)
      .where(and(
        eq(workflowAssignments.participantId, participantId),
        eq(workflowAssignments.ordinal, currentAssignment.ordinal + 1),
      )).limit(1)
    : [];
  if (nextAssignment) {
    await tx.update(participants).set({
      currentStage: "workflow",
      currentWorkflowOrdinal: nextAssignment.ordinal,
    }).where(eq(participants.id, participantId));
    return `/study/workflow/${nextAssignment.workflowId}`;
  }
  const progression = finalWorkflowProgression();
  await tx.update(participants).set({ currentStage: progression.stage }).where(eq(participants.id, participantId));
  return progression.href;
}

export async function startWorkflow(participantId: string, workflowId: string, input: unknown) {
  const parsed = startWorkflowSchema.parse(input);
  const workflowModule = getWorkflowModule(workflowId);
  return database().transaction(async (tx) => {
    const [assignment] = await tx.select({
      assignment: workflowAssignments,
      phase: cohorts.phase,
      participantActive: participants.active,
      participantWithdrawnAt: participants.withdrawnAt,
      participantStage: participants.currentStage,
      participantWorkflowOrdinal: participants.currentWorkflowOrdinal,
    }).from(workflowAssignments)
      .innerJoin(participants, eq(workflowAssignments.participantId, participants.id))
      .innerJoin(cohorts, eq(participants.cohortId, cohorts.id))
      .where(and(eq(workflowAssignments.participantId, participantId), eq(workflowAssignments.workflowId, workflowModule.metadata.id)))
      .limit(1);
    if (!assignment || !assignment.participantActive || assignment.participantWithdrawnAt) throw new Error("Active workflow assignment not found");
    if (assignment.participantStage !== "workflow" || assignment.participantWorkflowOrdinal !== assignment.assignment.ordinal) {
      throw new Error("Workflow assignment is not current for this participant");
    }
    if (assignment.phase === "study" && workflowModule.metadata.implementationStatus !== "conformance_ready") {
      throw new Error("Study execution is blocked until this workflow is conformance-ready");
    }

    const [existing] = await tx.select().from(workflowRuns).where(eq(workflowRuns.assignmentId, assignment.assignment.id)).limit(1);
    if (existing) {
      const [stored] = await tx.select().from(workflowPresentations)
        .where(eq(workflowPresentations.id, existing.currentPresentationId ?? "")).limit(1);
      if (!stored) throw new Error("Current presentation evidence is missing");
      if (existing.disposition !== "active") return { ended: true as const, endingStatus: existing.endingStatus, qualityStatus: existing.qualityStatus };
      if (existing.tabNonceHash !== nonceHash(parsed.tabNonce)) return invalidateForSessionInterruption(tx, existing, stored.presentation);
      return {
        runId: existing.id,
        restored: true,
        presentation: stored.presentation,
        state: existing.state,
        phase: assignment.phase,
        goalAchievedEver: existing.goalAchievedEver,
        lastServerConfirmedIndex: existing.lastObservationIndex,
        workflowVersion: existing.workflowVersion,
        executionProtocolVersion: existing.executionProtocolVersion,
        implementationStatus: workflowModule.metadata.implementationStatus,
      };
    }

    const runId = randomUUID();
    const presentationId = `${runId}:p:1`;
    const runContext = context({
      runId,
      workflowId: workflowModule.metadata.id,
      phase: assignment.phase,
      conditionVariant: assignment.assignment.conditionVariant,
      presentationId,
    });
    const state = workflowModule.createInitialState(runContext);
    const researchStatus = workflowModule.getResearchStatus(state);
    const presentation = workflowModule.createPresentation(state, runContext);
    await tx.insert(workflowRuns).values({
      id: runId,
      participantId,
      assignmentId: assignment.assignment.id,
      workflowId: workflowModule.metadata.id,
      workflowVersion: workflowModule.metadata.workflowVersion,
      observationSchemaVersion: workflowModule.metadata.observationSchemaVersion,
      derivationVersion: workflowModule.metadata.derivationVersion,
      representationVersion: workflowModule.metadata.representationVersion,
      executionProtocolVersion: LOCAL_FIRST_EXECUTION_PROTOCOL,
      tabNonceHash: nonceHash(parsed.tabNonce),
      state,
      currentPresentationId: presentation.id,
      goalCurrent: researchStatus.goalCurrent,
      goalAchievedEver: researchStatus.goalCurrent,
      commitmentState: researchStatus.commitmentState,
    });
    await tx.insert(workflowPresentations).values({ id: presentation.id, runId, ordinal: 1, presentation });
    return {
      runId,
      restored: false,
      presentation,
      state,
      phase: assignment.phase,
      goalAchievedEver: researchStatus.goalCurrent,
      lastServerConfirmedIndex: 0,
      workflowVersion: workflowModule.metadata.workflowVersion,
      executionProtocolVersion: LOCAL_FIRST_EXECUTION_PROTOCOL,
      implementationStatus: workflowModule.metadata.implementationStatus,
    };
  });
}

export async function acceptPresentationReceipt(participantId: string, workflowId: string, input: unknown) {
  const parsed = presentationReceiptSchema.parse(input);
  const workflowModule = getWorkflowModule(workflowId);
  return database().transaction(async (tx) => {
    await tx.update(workflowRuns).set({ lastObservationIndex: sql`${workflowRuns.lastObservationIndex}` })
      .where(and(eq(workflowRuns.id, parsed.runId), eq(workflowRuns.participantId, participantId)));
    const [run] = await tx.select().from(workflowRuns)
      .where(and(eq(workflowRuns.id, parsed.runId), eq(workflowRuns.participantId, participantId), eq(workflowRuns.workflowId, workflowModule.metadata.id))).limit(1);
    if (!run || run.disposition !== "active") throw new Error("Active workflow run not found");
    const [stored] = await tx.select().from(workflowPresentations).where(eq(workflowPresentations.id, parsed.presentationId)).limit(1);
    if (!stored || stored.runId !== run.id || run.currentPresentationId !== parsed.presentationId) throw new Error("Stale presentation receipt");
    if (run.tabNonceHash !== nonceHash(parsed.tabNonce)) return invalidateForSessionInterruption(tx, run, stored.presentation);
    const errors = validatePresentationReceipt(stored.presentation, {
      presentationId: parsed.presentationId,
      renderedSemanticInformationIds: parsed.renderedSemanticInformationIds,
      renderedSemanticActionIds: parsed.renderedSemanticActionIds,
      viewport: parsed.viewport,
      clientMonotonicTimestamp: parsed.clientMonotonicTimestamp,
      tabNonce: parsed.tabNonce,
    });
    if (errors.length) return invalidateTechnical(tx, run, stored.presentation, "presentation_receipt_mismatch");

    const inserted = await tx.insert(presentationReceipts).values({
      runId: run.id,
      presentationId: parsed.presentationId,
      renderedInformationIds: parsed.renderedSemanticInformationIds,
      renderedActionIds: parsed.renderedSemanticActionIds,
      viewportWidth: parsed.viewport.width,
      viewportHeight: parsed.viewport.height,
      clientMonotonicTimestamp: parsed.clientMonotonicTimestamp,
      tabNonceHash: nonceHash(parsed.tabNonce),
    }).onConflictDoNothing().returning({ id: presentationReceipts.id });
    const [receipt] = inserted.length ? inserted : await tx.select({ id: presentationReceipts.id }).from(presentationReceipts)
      .where(and(eq(presentationReceipts.runId, run.id), eq(presentationReceipts.presentationId, parsed.presentationId))).limit(1);
    if (!receipt) throw new Error("Presentation receipt could not be retained");

    if (run.lastObservationIndex === 0) {
      const state = stateFrom(run.state);
      const status = workflowModule.getResearchStatus(state);
      const observation = createObservation({
        runId: run.id,
        workflowId: run.workflowId,
        observationIndex: 1,
        stateBefore: state,
        stateAfter: state,
        presentation: stored.presentation,
        availableInformationIds: availableInformationIds(workflowModule, state, stored.presentation, run.id),
        representationEvidenceId: representationEvidenceId(stored.presentation.id, receipt.id),
        actorAction: null,
        systemEvents: [
          { id: "core.initial_state_presented", family: "state_presented", payload: { presentationId: stored.presentation.id } },
          ...(stored.presentation.exposedInformationIds.length
            ? [{ id: "core.initial_information_exposed", family: "information_exposed" as const, payload: { informationIds: stored.presentation.exposedInformationIds } }]
            : []),
        ],
        beforeStatus: status,
        afterStatus: status,
        goalAchievedEverBefore: run.goalAchievedEver,
      });
      assertManifestConformance(observation, workflowModule.observationManifest);
      await tx.insert(workflowObservations).values({
        runId: run.id,
        observationIndex: 1,
        representationEvidenceId: observation.representationEvidenceId,
        observation,
      });
      await tx.update(workflowRuns).set({ lastObservationIndex: 1 }).where(eq(workflowRuns.id, run.id));
    }
    return { accepted: true, receiptId: receipt.id };
  });
}

async function invalidateTechnical(
  tx: StudyTransaction,
  run: typeof workflowRuns.$inferSelect,
  presentation: Presentation,
  reason: string,
) {
  const workflowModule = getWorkflowModule(run.workflowId);
  const state = stateFrom(run.state);
  const status = workflowModule.getResearchStatus(state);
  const observationIndex = run.lastObservationIndex + 1;
  const observation = createObservation({
    runId: run.id,
    workflowId: run.workflowId,
    observationIndex,
    stateBefore: state,
    stateAfter: state,
    presentation,
    availableInformationIds: availableInformationIds(workflowModule, state, presentation, run.id),
    representationEvidenceId: null,
    actorAction: null,
    systemEvents: [{ id: "core.technical_invalid", family: "technical_invalid", payload: { reason } }],
    beforeStatus: status,
    afterStatus: status,
    goalAchievedEverBefore: run.goalAchievedEver,
    endingStatus: "technical_invalid_ending",
    qualityStatus: "technical_invalid",
  });
  assertManifestConformance(observation, workflowModule.observationManifest);
  await tx.insert(workflowObservations).values({ runId: run.id, observationIndex, observation });
  await tx.update(workflowRuns).set({
    lastObservationIndex: observationIndex,
    disposition: "technical_invalid",
    endingStatus: "technical_invalid_ending",
    qualityStatus: "technical_invalid",
    technicalReason: reason,
    endedAt: new Date(),
  }).where(eq(workflowRuns.id, run.id));
  return { invalidated: true as const, reason };
}

export async function acceptWorkflowAction(participantId: string, workflowId: string, input: unknown) {
  const parsed = semanticActionSchema.parse(input);
  const workflowModule = getWorkflowModule(workflowId);
  const requestFingerprint = fingerprint({
    presentationId: parsed.presentationId,
    actionId: parsed.actionId,
    target: parsed.target,
    before: parsed.before,
    after: parsed.after,
    payload: parsed.payload,
  });
  return database().transaction(async (tx) => {
    await tx.update(workflowRuns).set({ lastObservationIndex: sql`${workflowRuns.lastObservationIndex}` })
      .where(and(eq(workflowRuns.id, parsed.runId), eq(workflowRuns.participantId, participantId)));
    const [runRecord] = await tx.select({ run: workflowRuns, phase: cohorts.phase }).from(workflowRuns)
      .innerJoin(participants, eq(workflowRuns.participantId, participants.id))
      .innerJoin(cohorts, eq(participants.cohortId, cohorts.id))
      .where(and(eq(workflowRuns.id, parsed.runId), eq(workflowRuns.participantId, participantId), eq(workflowRuns.workflowId, workflowModule.metadata.id))).limit(1);
    const run = runRecord?.run;
    if (!run) throw new Error("Workflow run not found");
    const [duplicate] = await tx.select().from(idempotentWorkflowActions)
      .where(and(eq(idempotentWorkflowActions.runId, run.id), eq(idempotentWorkflowActions.idempotencyKey, parsed.idempotencyKey))).limit(1);
    const replay = resolveIdempotentReplay(duplicate ?? null, requestFingerprint);
    if (replay) return replay;
    assertRunAcceptsAction(run.disposition);
    const [stored] = await tx.select().from(workflowPresentations).where(eq(workflowPresentations.id, parsed.presentationId)).limit(1);
    if (!stored || stored.runId !== run.id) throw new Error("Source presentation not found");
    if (run.tabNonceHash !== nonceHash(parsed.tabNonce)) return invalidateForSessionInterruption(tx, run, stored.presentation);
    if (run.currentPresentationId !== parsed.presentationId) throw new Error("Stale presentation action");
    const [receipt] = await tx.select().from(presentationReceipts)
      .where(and(eq(presentationReceipts.runId, run.id), eq(presentationReceipts.presentationId, parsed.presentationId))).limit(1);
    assertAcceptedPresentationReceipt(receipt?.id);

    const descriptor = validateActionAgainstPresentation(stored.presentation, { id: parsed.actionId, target: parsed.target });
    const actorAction: SemanticAction = {
      id: parsed.actionId,
      family: descriptor.family,
      ...(parsed.target ? { target: parsed.target } : {}),
      ...(parsed.before !== undefined ? { before: parsed.before as JsonValue } : {}),
      ...(parsed.after !== undefined ? { after: parsed.after as JsonValue } : {}),
      ...(parsed.payload !== undefined ? { payload: parsed.payload as JsonValue } : {}),
    };
    const stateBefore = stateFrom(run.state);
    const beforeStatus = workflowModule.getResearchStatus(stateBefore);
    const sourceContext = context({
      runId: run.id,
      workflowId: run.workflowId,
      phase: runRecord.phase,
      conditionVariant: stored.presentation.conditionVariant,
      presentationId: stored.presentation.id,
    });
    const result = workflowModule.transition({ state: stateBefore, action: actorAction, context: sourceContext });
    const stateAfter = result.state;
    const afterStatus = workflowModule.getResearchStatus(stateAfter);
    const endingStatus = result.endingStatus ?? endingForAction(actorAction.id, afterStatus.goalCurrent);
    const nextPresentationId = `${run.id}:p:${run.lastObservationIndex + 2}`;
    const nextPresentation = workflowModule.createPresentation(stateAfter, { ...sourceContext, presentationId: nextPresentationId });
    const observationIndex = run.lastObservationIndex + 1;
    const observation = createObservation({
      runId: run.id,
      workflowId: run.workflowId,
      observationIndex,
      stateBefore,
      stateAfter,
      presentation: stored.presentation,
      availableInformationIds: workflowModule.getAvailableInformationIds(stateBefore, sourceContext),
      representationEvidenceId: representationEvidenceId(stored.presentation.id, receipt.id),
      actorAction,
      systemEvents: [
        ...result.systemEvents,
        { id: "core.state_presented", family: "state_presented", payload: { presentationId: nextPresentation.id } },
      ],
      beforeStatus,
      afterStatus,
      goalAchievedEverBefore: run.goalAchievedEver,
      endingStatus,
    });
    assertManifestConformance(observation, workflowModule.observationManifest);
    await tx.insert(workflowObservations).values({
      runId: run.id,
      observationIndex,
      representationEvidenceId: observation.representationEvidenceId,
      observation,
    });
    await tx.insert(workflowPresentations).values({
      id: nextPresentation.id,
      runId: run.id,
      ordinal: observationIndex + 1,
      presentation: nextPresentation,
    });

    const ended = endingStatus !== null;
    await tx.update(workflowRuns).set({
      state: stateAfter,
      currentPresentationId: nextPresentation.id,
      lastObservationIndex: observationIndex,
      goalCurrent: afterStatus.goalCurrent,
      goalAchievedEver: observation.goalAchievedEverAfter,
      commitmentState: afterStatus.commitmentState,
      endingStatus,
      qualityStatus: observation.qualityStatus,
      disposition: ended ? "valid_ended" : "active",
      endedAt: ended ? new Date() : null,
    }).where(eq(workflowRuns.id, run.id));

    if (ended) {
      const rows = await tx.select().from(workflowObservations).where(eq(workflowObservations.runId, run.id)).orderBy(asc(workflowObservations.observationIndex));
      const trace = rows.map((row) => row.observation);
      const validation = workflowModule.validateTrace(trace);
      if (!validation.valid) throw new Error(`Trace validation failed: ${validation.errors.join("; ")}`);
      const measures = workflowModule.deriveMeasures(trace);
      assertDeclaredMeasureIds(measures, workflowModule.measureManifest.definitions.map((definition) => definition.id));
      if (measures.length) await tx.insert(derivedMeasures).values(measures.map((measure) => ({
        runId: run.id,
        measureId: measure.id,
        derivationVersion: workflowModule.metadata.derivationVersion,
        status: measure.status,
        value: measure.value,
        numerator: measure.numerator,
        denominator: measure.denominator,
        evidenceObservationIndexes: measure.evidenceObservationIndexes,
      })));
    }

    let nextHref: string | null = null;
    if (ended) {
      nextHref = await advanceParticipantAfterRun(tx, participantId, run.assignmentId);
    }
    const response = JSON.parse(JSON.stringify({ duplicate: false, ended, next: nextHref, presentation: nextPresentation })) as JsonValue;
    await tx.insert(idempotentWorkflowActions).values({
      runId: run.id,
      idempotencyKey: parsed.idempotencyKey,
      requestFingerprint,
      observationIndex,
      response,
    });
    return response;
  });
}

export async function synchronizeWorkflowActions(participantId: string, workflowId: string, input: unknown) {
  const parsed = workflowSyncSchema.parse(input);
  const workflowModule = getWorkflowModule(workflowId);
  return database().transaction(async (tx) => {
    await tx.update(workflowRuns).set({ lastObservationIndex: sql`${workflowRuns.lastObservationIndex}` })
      .where(and(eq(workflowRuns.id, parsed.runId), eq(workflowRuns.participantId, participantId)));
    const [runRecord] = await tx.select({ run: workflowRuns, phase: cohorts.phase }).from(workflowRuns)
      .innerJoin(participants, eq(workflowRuns.participantId, participants.id))
      .innerJoin(cohorts, eq(participants.cohortId, cohorts.id))
      .where(and(
        eq(workflowRuns.id, parsed.runId),
        eq(workflowRuns.participantId, participantId),
        eq(workflowRuns.workflowId, workflowModule.metadata.id),
      )).limit(1);
    if (!runRecord) integrityError("Workflow run not found");
    const run = runRecord.run;
    if (run.executionProtocolVersion !== LOCAL_FIRST_EXECUTION_PROTOCOL || parsed.executionProtocolVersion !== LOCAL_FIRST_EXECUTION_PROTOCOL) {
      integrityError("Execution protocol mismatch");
    }
    if (run.tabNonceHash !== nonceHash(parsed.tabNonce)) integrityError("Tab nonce mismatch");

    const [storedPresentation] = await tx.select().from(workflowPresentations)
      .where(eq(workflowPresentations.id, run.currentPresentationId ?? "")).limit(1);
    if (!storedPresentation) throw new Error("Current presentation evidence is missing");

    let currentState = stateFrom(run.state);
    let currentPresentation = storedPresentation.presentation;
    let currentIndex = run.lastObservationIndex;
    let goalAchievedEver = run.goalAchievedEver;
    let disposition = run.disposition;
    let confirmedThrough = currentIndex;
    let ended = disposition !== "active";
    let nextHref: string | null = null;
    const [lastTimed] = currentIndex > 0
      ? await tx.select({ timestamp: workflowObservations.clientMonotonicTimestamp }).from(workflowObservations)
        .where(and(eq(workflowObservations.runId, run.id), eq(workflowObservations.observationIndex, currentIndex))).limit(1)
      : [];
    let lastMonotonicTimestamp = lastTimed?.timestamp ?? -1;

    for (const entry of parsed.entries) {
      const requestFingerprint = fingerprint(entry);
      const [duplicate] = await tx.select().from(idempotentWorkflowActions)
        .where(and(
          eq(idempotentWorkflowActions.runId, run.id),
          eq(idempotentWorkflowActions.idempotencyKey, entry.idempotencyKey),
        )).limit(1);
      const replay = verifyClientClaim(() => resolveIdempotentReplay(duplicate ?? null, requestFingerprint));
      if (replay) {
        confirmedThrough = Math.max(confirmedThrough, duplicate!.observationIndex);
        if (replay && typeof replay === "object" && !Array.isArray(replay)) {
          ended = replay.ended === true || ended;
          nextHref = typeof replay.next === "string" ? replay.next : nextHref;
        }
        continue;
      }
      if (disposition !== "active") integrityError("Terminal workflow runs reject further actions");

      if (currentIndex === 0) {
        verifyClientClaim(() => assertNextWorkflowIndex(1, entry.observationIndex));
        if (!workflowJsonEqual(entry.sourcePresentation, currentPresentation)) integrityError("Client source Presentation mismatch");
        const receiptErrors = validatePresentationReceipt(currentPresentation, {
          presentationId: entry.receipt.presentationId,
          renderedSemanticInformationIds: entry.receipt.renderedSemanticInformationIds,
          renderedSemanticActionIds: entry.receipt.renderedSemanticActionIds,
          viewport: entry.receipt.viewport,
          clientMonotonicTimestamp: entry.receipt.clientMonotonicTimestamp,
          tabNonce: parsed.tabNonce,
        });
        if (receiptErrors.length) integrityError(`Presentation evidence mismatch: ${receiptErrors.join("; ")}`);
        await tx.insert(presentationReceipts).values({
          id: entry.receipt.id,
          runId: run.id,
          presentationId: currentPresentation.id,
          renderedInformationIds: entry.receipt.renderedSemanticInformationIds,
          renderedActionIds: entry.receipt.renderedSemanticActionIds,
          viewportWidth: entry.receipt.viewport.width,
          viewportHeight: entry.receipt.viewport.height,
          clientMonotonicTimestamp: entry.receipt.clientMonotonicTimestamp,
          tabNonceHash: run.tabNonceHash,
        });
        const initialStatus = workflowModule.getResearchStatus(currentState);
        const initialObservation = createObservation({
          runId: run.id,
          workflowId: run.workflowId,
          observationIndex: 1,
          stateBefore: currentState,
          stateAfter: currentState,
          presentation: currentPresentation,
          availableInformationIds: availableInformationIds(workflowModule, currentState, currentPresentation, run.id, runRecord.phase),
          representationEvidenceId: representationEvidenceId(currentPresentation.id, entry.receipt.id),
          actorAction: null,
          systemEvents: [
            { id: "core.initial_state_presented", family: "state_presented", payload: { presentationId: currentPresentation.id } },
            ...(currentPresentation.exposedInformationIds.length
              ? [{ id: "core.initial_information_exposed", family: "information_exposed" as const, payload: { informationIds: currentPresentation.exposedInformationIds } }]
              : []),
          ],
          beforeStatus: initialStatus,
          afterStatus: initialStatus,
          goalAchievedEverBefore: goalAchievedEver,
        });
        assertManifestConformance(initialObservation, workflowModule.observationManifest);
        await tx.insert(workflowObservations).values({
          runId: run.id,
          observationIndex: 1,
          representationEvidenceId: initialObservation.representationEvidenceId,
          observation: initialObservation,
        });
        currentIndex = 1;
        confirmedThrough = 1;
      }

      verifyClientClaim(() => assertNextWorkflowIndex(currentIndex, entry.observationIndex));
      if (entry.clientMonotonicTimestamp <= lastMonotonicTimestamp) integrityError("Action timestamps are not monotonically ordered");
      if (!workflowJsonEqual(entry.sourcePresentation, currentPresentation)) integrityError("Client source Presentation mismatch");
      const receiptErrors = validatePresentationReceipt(currentPresentation, {
        presentationId: entry.receipt.presentationId,
        renderedSemanticInformationIds: entry.receipt.renderedSemanticInformationIds,
        renderedSemanticActionIds: entry.receipt.renderedSemanticActionIds,
        viewport: entry.receipt.viewport,
        clientMonotonicTimestamp: entry.receipt.clientMonotonicTimestamp,
        tabNonce: parsed.tabNonce,
      });
      if (receiptErrors.length) integrityError(`Presentation evidence mismatch: ${receiptErrors.join("; ")}`);
      await tx.insert(presentationReceipts).values({
        id: entry.receipt.id,
        runId: run.id,
        presentationId: currentPresentation.id,
        renderedInformationIds: entry.receipt.renderedSemanticInformationIds,
        renderedActionIds: entry.receipt.renderedSemanticActionIds,
        viewportWidth: entry.receipt.viewport.width,
        viewportHeight: entry.receipt.viewport.height,
        clientMonotonicTimestamp: entry.receipt.clientMonotonicTimestamp,
        tabNonceHash: run.tabNonceHash,
      }).onConflictDoNothing();

      const replayed = verifyClientClaim(() => executeLocalWorkflowAction({
        runId: run.id,
        workflowId: run.workflowId,
        phase: runRecord.phase,
        state: currentState,
        presentation: currentPresentation,
        observationIndex: entry.observationIndex,
        goalAchievedEver,
        receiptId: entry.receipt.id,
        action: entry.action,
        includeResearchOpportunitySet: true,
      }));
      verifyClientClaim(() => assertClientReplayMatches({
        state: entry.clientStateAfter,
        presentation: entry.clientPresentationAfter,
        observation: entry.clientObservation,
      }, replayed));

      await tx.insert(workflowObservations).values({
        runId: run.id,
        observationIndex: entry.observationIndex,
        representationEvidenceId: replayed.observation.representationEvidenceId,
        observation: replayed.observation,
        clientMonotonicTimestamp: entry.clientMonotonicTimestamp,
        clientWallClockTimestamp: entry.clientWallClockTimestamp,
      });
      await tx.insert(workflowPresentations).values({
        id: replayed.presentation.id,
        runId: run.id,
        ordinal: entry.observationIndex + 1,
        presentation: replayed.presentation,
      });

      const status = workflowModule.getResearchStatus(replayed.state);
      currentState = replayed.state;
      currentPresentation = replayed.presentation;
      currentIndex = entry.observationIndex;
      confirmedThrough = currentIndex;
      goalAchievedEver = replayed.goalAchievedEver;
      lastMonotonicTimestamp = entry.clientMonotonicTimestamp;
      ended = replayed.ended;
      disposition = ended ? "valid_ended" : "active";
      await tx.update(workflowRuns).set({
        state: currentState,
        currentPresentationId: currentPresentation.id,
        lastObservationIndex: currentIndex,
        goalCurrent: status.goalCurrent,
        goalAchievedEver,
        commitmentState: status.commitmentState,
        endingStatus: replayed.observation.endingStatus,
        qualityStatus: replayed.observation.qualityStatus,
        disposition,
        endedAt: ended ? new Date() : null,
      }).where(eq(workflowRuns.id, run.id));

      if (ended) {
        const rows = await tx.select().from(workflowObservations)
          .where(eq(workflowObservations.runId, run.id)).orderBy(asc(workflowObservations.observationIndex));
        const trace = rows.map((row) => row.observation);
        const validation = workflowModule.validateTrace(trace);
        if (!validation.valid) throw new Error(`Trace validation failed: ${validation.errors.join("; ")}`);
        const measures = workflowModule.deriveMeasures(trace);
        assertDeclaredMeasureIds(measures, workflowModule.measureManifest.definitions.map((definition) => definition.id));
        if (measures.length) await tx.insert(derivedMeasures).values(measures.map((measure) => ({
          runId: run.id,
          measureId: measure.id,
          derivationVersion: workflowModule.metadata.derivationVersion,
          status: measure.status,
          value: measure.value,
          numerator: measure.numerator,
          denominator: measure.denominator,
          evidenceObservationIndexes: measure.evidenceObservationIndexes,
        })));
        nextHref = await advanceParticipantAfterRun(tx, participantId, run.assignmentId);
      }

      const response = JSON.parse(JSON.stringify({
        duplicate: false,
        confirmedThrough: currentIndex,
        ended,
        next: nextHref,
      })) as JsonValue;
      await tx.insert(idempotentWorkflowActions).values({
        runId: run.id,
        idempotencyKey: entry.idempotencyKey,
        requestFingerprint,
        observationIndex: currentIndex,
        response,
      });
    }

    return { confirmedThrough, ended, next: nextHref, presentation: currentPresentation };
  });
}

export async function currentWorkflow(participantId: string, workflowId: string, tabNonce: string) {
  const workflowModule = getWorkflowModule(workflowId);
  const [run] = await database().select().from(workflowRuns)
    .where(and(eq(workflowRuns.participantId, participantId), eq(workflowRuns.workflowId, workflowModule.metadata.id))).limit(1);
  if (!run) return null;
  if (run.tabNonceHash !== nonceHash(tabNonce)) throw new Error("Tab nonce mismatch");
  const [stored] = await database().select().from(workflowPresentations).where(eq(workflowPresentations.id, run.currentPresentationId ?? "")).limit(1);
  return stored ? { runId: run.id, presentation: stored.presentation, disposition: run.disposition, endingStatus: run.endingStatus, qualityStatus: run.qualityStatus } : null;
}
