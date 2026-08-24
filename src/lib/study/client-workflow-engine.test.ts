import { describe, expect, it } from "vitest";
import { endingForAction } from "@/workflows/core/endings";
import { createObservation } from "@/workflows/core/observation";
import { actionableIds, representationEvidenceId } from "@/workflows/core/representation";
import { workflowRegistry } from "@/workflows/core/registry";
import type { ObservationRecord, RunContext, SemanticAction, WorkflowState } from "@/workflows/core/types";
import {
  assertClientReplayMatches,
  assertNextWorkflowIndex,
  executeLocalWorkflowAction,
} from "./client-workflow-engine";

describe("local-first canonical workflow engine", () => {
  for (const [workflowId, workflowModule] of workflowRegistry) {
    for (const fixture of workflowModule.referenceFixtures) {
      it(`${workflowId}/${fixture.id} matches direct canonical execution`, () => {
        const runId = `parity:${workflowId}:${fixture.id}`;
        const context: RunContext = {
          runId,
          workflowId,
          phase: "test",
          conditionVariant: fixture.conditionVariant,
          presentationId: `${runId}:p:1`,
        };
        let directState = workflowModule.createInitialState(context);
        let directPresentation = workflowModule.createPresentation(directState, context);
        let directGoalEver = workflowModule.getResearchStatus(directState).goalCurrent;
        let localState = directState;
        let localPresentation = directPresentation;
        let localGoalEver = directGoalEver;
        const directTrace: ObservationRecord[] = [];
        const localTrace: ObservationRecord[] = [];

        fixture.actions.forEach((fixtureAction, index) => {
          const observationIndex = index + 1;
          const receiptId = `receipt-${observationIndex}`;
          const sourceContext = { ...context, presentationId: directPresentation.id };
          const directBefore = directState;
          const beforeStatus = workflowModule.getResearchStatus(directBefore);
          const directResult = workflowModule.transition({ state: directBefore, action: fixtureAction, context: sourceContext });
          const afterStatus = workflowModule.getResearchStatus(directResult.state);
          const endingStatus = directResult.endingStatus ?? endingForAction(fixtureAction.id, afterStatus.goalCurrent);
          const nextPresentation = workflowModule.createPresentation(directResult.state, {
            ...sourceContext,
            presentationId: `${runId}:p:${observationIndex + 1}`,
          });
          const directObservation = createObservation({
            runId,
            workflowId,
            observationIndex,
            stateBefore: directBefore,
            stateAfter: directResult.state,
            presentation: directPresentation,
            availableInformationIds: workflowModule.getAvailableInformationIds(directBefore, sourceContext),
            representationEvidenceId: representationEvidenceId(directPresentation.id, receiptId),
            actorAction: fixtureAction,
            systemEvents: [
              ...directResult.systemEvents,
              { id: "core.state_presented", family: "state_presented", payload: { presentationId: nextPresentation.id } },
            ],
            beforeStatus,
            afterStatus,
            goalAchievedEverBefore: directGoalEver,
            endingStatus,
          });
          const local = executeLocalWorkflowAction({
            runId,
            workflowId,
            phase: "test",
            state: localState,
            presentation: localPresentation,
            observationIndex,
            goalAchievedEver: localGoalEver,
            receiptId,
            action: fixtureAction,
            includeResearchOpportunitySet: true,
          });

          expect(local.state).toEqual(directResult.state);
          expect(local.presentation).toEqual(nextPresentation);
          expect(local.presentation.exposedInformationIds).toEqual(nextPresentation.exposedInformationIds);
          expect(actionableIds(local.presentation.actions)).toEqual(actionableIds(nextPresentation.actions));
          expect(local.observation.systemEvents).toEqual(directObservation.systemEvents);
          expect(local.observation).toEqual(directObservation);

          directTrace.push(directObservation);
          localTrace.push(local.observation);
          directState = directResult.state;
          directPresentation = nextPresentation;
          directGoalEver = directObservation.goalAchievedEverAfter;
          localState = local.state;
          localPresentation = local.presentation;
          localGoalEver = local.goalAchievedEver;
        });

        expect(localTrace).toEqual(directTrace);
        expect(workflowModule.deriveAtomicCodes(localTrace)).toEqual(workflowModule.deriveAtomicCodes(directTrace));
        expect(workflowModule.deriveMeasures(localTrace)).toEqual(workflowModule.deriveMeasures(directTrace));
      });
    }
  }

  it("rejects unavailable actions and every client-declared replay mismatch", () => {
    const workflowModule = workflowRegistry.get("course_configuration")!;
    const fixture = workflowModule.referenceFixtures[0];
    const context: RunContext = {
      runId: "parity-tamper",
      workflowId: "course_configuration",
      phase: "test",
      conditionVariant: fixture.conditionVariant,
      presentationId: "parity-tamper:p:1",
    };
    const state = workflowModule.createInitialState(context) as WorkflowState;
    const presentation = workflowModule.createPresentation(state, context);
    expect(() => executeLocalWorkflowAction({
      runId: context.runId,
      workflowId: context.workflowId,
      phase: context.phase,
      state,
      presentation,
      observationIndex: 1,
      goalAchievedEver: false,
      receiptId: "receipt",
      action: { id: "not.available" },
    })).toThrow(/not present/);

    const validAction = fixture.actions[0] as SemanticAction;
    const replayed = executeLocalWorkflowAction({
      runId: context.runId,
      workflowId: context.workflowId,
      phase: context.phase,
      state,
      presentation,
      observationIndex: 1,
      goalAchievedEver: false,
      receiptId: "receipt",
      action: validAction,
    });
    expect(() => assertClientReplayMatches({ state: { ...replayed.state, stateId: "tampered" }, presentation: replayed.presentation, observation: replayed.observation }, replayed)).toThrow(/stateAfter/);
    expect(() => assertClientReplayMatches({ state: replayed.state, presentation: { ...replayed.presentation, exposedInformationIds: ["tampered"] }, observation: replayed.observation }, replayed)).toThrow(/Presentation/);
    expect(() => assertClientReplayMatches({ state: replayed.state, presentation: replayed.presentation, observation: { ...replayed.observation, observationIndex: 99 } }, replayed)).toThrow(/observation/);
    expect(() => assertNextWorkflowIndex(4, 7)).toThrow(/Out-of-order/);
  });
});
