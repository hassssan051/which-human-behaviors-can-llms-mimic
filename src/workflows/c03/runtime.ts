import type { Presentation, SemanticAction, SemanticRecord } from "@/lib/workflow/types";
import { actionIds } from "./actions";
import { createC03Presentation, transitionC03 } from "./module";
import type { C03EndType, C03State } from "./types";

export interface C03Runtime {
  state: C03State;
  presentation: Presentation<C03State>;
  trace: SemanticRecord[];
  presentationOrdinal: number;
  exposedContentIds: string[];
}

function append(trace: SemanticRecord[], records: Array<Omit<SemanticRecord, "sequence">>): SemanticRecord[] {
  return [
    ...trace,
    ...records.map((record, index) => ({ ...record, sequence: trace.length + index + 1 })),
  ];
}

function presentationRecords(
  presentation: Presentation<C03State>,
  previouslyVisible: Set<string>,
  restored = false,
  emitOpportunities = false,
): Array<Omit<SemanticRecord, "sequence">> {
  const records: Array<Omit<SemanticRecord, "sequence">> = [
    {
      type: "c03.presentation.completed",
      presentationId: presentation.id,
      stateId: presentation.state.stateId,
      payload: {
        state: presentation.state,
        visibleContentIds: presentation.visibleContentIds,
        availableActionIds: presentation.availableActions.map((action) => action.id),
        displayOrder: presentation.displayOrder,
        restored,
      },
    },
  ];

  if (!restored) {
    for (const contentId of presentation.visibleContentIds) {
      if (previouslyVisible.has(contentId)) continue;
      if (contentId.startsWith("c03.info.")) {
        records.push({
          type: "c03.exposure.plan_information_started",
          presentationId: presentation.id,
          stateId: presentation.state.stateId,
          payload: { contentId },
        });
      } else {
        records.push({
          type: "c03.exposure.auxiliary_content_started",
          presentationId: presentation.id,
          stateId: presentation.state.stateId,
          payload: { contentId },
        });
      }
    }
  }

  if (emitOpportunities) {
    records.push(
      {
        type: "c03.opportunity.i1_information_acquisition_available",
        presentationId: presentation.id,
        stateId: "S1",
      },
      {
        type: "c03.opportunity.r1_first_response_available",
        presentationId: presentation.id,
        stateId: "S1",
      },
    );
  }
  return records;
}

export function startC03Runtime(state: C03State): C03Runtime {
  const presentation = createC03Presentation(state, "c03-p-1");
  let trace: SemanticRecord[] = [];
  trace = append(trace, [
    { type: "c03.workflow.started", stateId: "S0", payload: { condition: state.condition } },
    ...presentationRecords(presentation, new Set(), false, false),
  ]);
  return {
    state,
    presentation,
    trace,
    presentationOrdinal: 1,
    exposedContentIds: presentation.visibleContentIds,
  };
}

function withPresentation(
  runtime: C03Runtime,
  state: C03State,
  trace: SemanticRecord[],
  restored = false,
): C03Runtime {
  const presentationOrdinal = runtime.presentationOrdinal + 1;
  const presentation = createC03Presentation(state, `c03-p-${presentationOrdinal}`);
  const previous = restored ? new Set(presentation.visibleContentIds) : new Set(runtime.presentation.visibleContentIds);
  const opportunityAlreadyExists = trace.some(
    (record) => record.type === "c03.opportunity.i1_information_acquisition_available",
  );
  const emitOpportunities =
    !restored &&
    !opportunityAlreadyExists &&
    presentation.state.stateId === "S1" &&
    presentation.state.precommitmentCutoffReached === false;
  const nextTrace = append(trace, presentationRecords(presentation, previous, restored, emitOpportunities));
  return {
    state,
    presentation,
    trace: nextTrace,
    presentationOrdinal,
    exposedContentIds: Array.from(new Set([...runtime.exposedContentIds, ...presentation.visibleContentIds])),
  };
}

export function applyC03Action(
  runtime: C03Runtime,
  action: Omit<SemanticAction, "sourcePresentationId" | "idempotencyKey"> &
    Partial<Pick<SemanticAction, "sourcePresentationId" | "idempotencyKey">>,
): C03Runtime {
  if (runtime.state.taskEnded) throw new Error("The C03 run has already ended");
  const semanticAction: SemanticAction = {
    ...action,
    sourcePresentationId: action.sourcePresentationId ?? runtime.presentation.id,
    idempotencyKey: action.idempotencyKey ?? crypto.randomUUID(),
  };
  const result = transitionC03({ state: runtime.state, action: semanticAction });
  const enriched = result.events.map((record) => {
    if (record.type !== "c03.action.accepted") return record;
    const descriptor = runtime.presentation.availableActions.find(
      (candidate) => candidate.id === semanticAction.id && candidate.targetId === semanticAction.targetId,
    );
    return {
      ...record,
      actionId: semanticAction.id,
      targetId: semanticAction.targetId,
      presentationId: runtime.presentation.id,
      stateId: runtime.state.stateId,
      payload: {
        ...record.payload,
        actionFamily: descriptor?.family ?? "unknown",
        sourceStateId: runtime.state.stateId,
        resultStateId: result.state.stateId,
        sourceState: runtime.state,
        resultState: result.state,
      },
    };
  });
  const trace = append(runtime.trace, enriched);
  return withPresentation(runtime, result.state, trace);
}

export function restoreC03Runtime(runtime: C03Runtime): C03Runtime {
  let trace = append(runtime.trace, [
    {
      type: "c03.platform.reload_requested",
      presentationId: runtime.presentation.id,
      stateId: runtime.state.stateId,
    },
  ]);
  const restored = withPresentation(runtime, runtime.state, trace, true);
  trace = append(restored.trace, [
    {
      type: "c03.platform.state_restored",
      presentationId: restored.presentation.id,
      stateId: restored.state.stateId,
      payload: {
        previousPresentationId: runtime.presentation.id,
        restoredPresentationId: restored.presentation.id,
      },
    },
  ]);
  return { ...restored, trace };
}

function resultAtEnd(state: C03State): "correct_confirmed" | "incorrect_confirmed" | "unconfirmed" {
  if (!state.confirmedPlanId) return "unconfirmed";
  return state.confirmedPlanId === "team" ? "correct_confirmed" : "incorrect_confirmed";
}

export function stopC03Runtime(
  runtime: C03Runtime,
  endType: Extract<C03EndType, "action_limit" | "human_time_limit">,
): C03Runtime {
  if (runtime.state.stateId === "S0" || runtime.state.stateId === "ST") {
    throw new Error(`A system stop is unavailable in ${runtime.state.stateId}`);
  }
  const sourceState = runtime.state.stateId;
  const eventType = endType === "action_limit"
    ? "c03.system.action_limit_reached"
    : "c03.system.human_time_limit_reached";
  const records: Array<Omit<SemanticRecord, "sequence">> = [
    { type: eventType, stateId: sourceState },
  ];
  if (!runtime.state.precommitmentCutoffReached) {
    records.push({
      type: "c03.boundary.precommitment_reached",
      stateId: sourceState,
      payload: { boundaryType: "task_end_without_choice" },
    });
  }
  records.push({
    type: "c03.task.ended",
    stateId: sourceState,
    payload: { endType, sourceState, resultAtEnd: resultAtEnd(runtime.state) },
  });
  const state: C03State = {
    ...runtime.state,
    stateId: "ST",
    endingSourceState: sourceState,
    taskEnded: true,
    endType,
    precommitmentCutoffReached: true,
    requirementsOpen: false,
    explanationOpen: false,
    comparisonRowsOpen: [],
    guideStep: null,
    openedPlanId: null,
    provisionalPlanId: null,
  };
  return withPresentation(runtime, state, append(runtime.trace, records));
}

export function invalidateC03Runtime(runtime: C03Runtime, reasonCode: string): C03Runtime {
  if (!reasonCode.trim()) throw new Error("Technical invalidity requires a reason code");
  if (runtime.state.taskEnded) throw new Error("A completed C03 run cannot be technically invalidated");
  return {
    ...runtime,
    trace: append(runtime.trace, [{
      type: "c03.platform.technical_invalid",
      presentationId: runtime.presentation.id,
      stateId: runtime.state.stateId,
      payload: {
        reasonCode,
        lastValidPresentationId: runtime.presentation.id,
        lastValidSequence: runtime.trace.at(-1)?.sequence ?? 0,
        state: runtime.state,
        condition: runtime.state.condition,
      },
    }]),
  };
}

export function actionFor(runtime: C03Runtime, id: string, targetId?: string) {
  return applyC03Action(runtime, { id, targetId });
}

export const c03SystemActions = {
  actionLimit: "c03.system.action_limit_reached",
  humanTimeLimit: "c03.system.human_time_limit_reached",
  reload: "c03.platform.reload_requested",
  finish: actionIds.finish,
};
