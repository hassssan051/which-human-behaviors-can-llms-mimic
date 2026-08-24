import { endingForAction } from "@/workflows/core/endings";
import { assertManifestConformance, createObservation } from "@/workflows/core/observation";
import { getWorkflowModule } from "@/workflows/core/registry";
import { representationEvidenceId, validateActionAgainstPresentation } from "@/workflows/core/representation";
import type {
  JsonValue,
  ObservationRecord,
  Presentation,
  SemanticAction,
  StudyPhase,
  WorkflowId,
  WorkflowState,
} from "@/workflows/core/types";

export const LOCAL_FIRST_EXECUTION_PROTOCOL = "human-execution-1.1" as const;
export const BLOCKING_EXECUTION_PROTOCOL = "human-execution-1.0" as const;

export interface ClientActionInput {
  id: string;
  target?: string;
  before?: JsonValue;
  after?: JsonValue;
  payload?: JsonValue;
}

export interface LocalExecutionInput {
  runId: string;
  workflowId: WorkflowId;
  phase: StudyPhase;
  state: WorkflowState;
  presentation: Presentation;
  observationIndex: number;
  goalAchievedEver: boolean;
  receiptId: string;
  action: ClientActionInput;
  /** Server/test replay only. Browser queues must not retain research-only opportunity sets. */
  includeResearchOpportunitySet?: boolean;
}

export interface LocalExecutionResult {
  action: SemanticAction;
  state: WorkflowState;
  presentation: Presentation;
  observation: ObservationRecord;
  goalAchievedEver: boolean;
  ended: boolean;
}

/**
 * The single deterministic actor-action executor used by both the browser and
 * sync replay. Workflow behavior remains defined exclusively by each frozen
 * workflow module.
 */
export function executeLocalWorkflowAction(input: LocalExecutionInput): LocalExecutionResult {
  const workflowModule = getWorkflowModule(input.workflowId);
  const descriptor = validateActionAgainstPresentation(input.presentation, input.action);
  const action: SemanticAction = {
    id: input.action.id,
    family: descriptor.family,
    ...(input.action.target !== undefined ? { target: input.action.target } : {}),
    ...(input.action.before !== undefined ? { before: input.action.before } : {}),
    ...(input.action.after !== undefined ? { after: input.action.after } : {}),
    ...(input.action.payload !== undefined ? { payload: input.action.payload } : {}),
  };
  const sourceContext = {
    runId: input.runId,
    workflowId: input.workflowId,
    phase: input.phase,
    conditionVariant: input.presentation.conditionVariant,
    presentationId: input.presentation.id,
  };
  const beforeStatus = workflowModule.getResearchStatus(input.state);
  const transition = workflowModule.transition({ state: input.state, action, context: sourceContext });
  const stateAfter = transition.state;
  const afterStatus = workflowModule.getResearchStatus(stateAfter);
  const endingStatus = transition.endingStatus ?? endingForAction(action.id, afterStatus.goalCurrent);
  const nextPresentation = workflowModule.createPresentation(stateAfter, {
    ...sourceContext,
    presentationId: `${input.runId}:p:${input.observationIndex + 1}`,
  });
  const observation = createObservation({
    runId: input.runId,
    workflowId: input.workflowId,
    observationIndex: input.observationIndex,
    stateBefore: input.state,
    stateAfter,
    presentation: input.presentation,
    availableInformationIds: input.includeResearchOpportunitySet
      ? workflowModule.getAvailableInformationIds(input.state, sourceContext)
      : [],
    representationEvidenceId: representationEvidenceId(input.presentation.id, input.receiptId),
    actorAction: action,
    systemEvents: [
      ...transition.systemEvents,
      { id: "core.state_presented", family: "state_presented", payload: { presentationId: nextPresentation.id } },
    ],
    beforeStatus,
    afterStatus,
    goalAchievedEverBefore: input.goalAchievedEver,
    endingStatus,
  });
  assertManifestConformance(observation, workflowModule.observationManifest);
  return {
    action,
    state: stateAfter,
    presentation: nextPresentation,
    observation,
    goalAchievedEver: observation.goalAchievedEverAfter,
    ended: endingStatus !== null,
  };
}

export function workflowJsonEqual(left: unknown, right: unknown): boolean {
  return JSON.stringify(canonicalJson(left)) === JSON.stringify(canonicalJson(right));
}

function canonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalJson);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .filter(([, nested]) => nested !== undefined)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => [key, canonicalJson(nested)]));
  }
  return value;
}

export function assertClientReplayMatches(
  client: { state: unknown; presentation: unknown; observation: unknown },
  replayed: LocalExecutionResult,
): void {
  if (!workflowJsonEqual(client.state, replayed.state)) throw new Error("Client stateAfter mismatch");
  if (!workflowJsonEqual(client.presentation, replayed.presentation)) throw new Error("Client Presentation mismatch");
  if (!workflowJsonEqual(client.observation, clientObservationProof(replayed.observation))) throw new Error("Client observation mismatch");
}

export type ClientObservationProof = Omit<ObservationRecord, "availableInformationIds">;

export function clientObservationProof(observation: ObservationRecord): ClientObservationProof {
  const proof: Partial<ObservationRecord> = { ...observation };
  delete proof.availableInformationIds;
  return proof as ClientObservationProof;
}

export function assertNextWorkflowIndex(currentIndex: number, suppliedIndex: number): void {
  if (suppliedIndex !== currentIndex + 1) throw new Error("Out-of-order workflow batch");
}
