import type {
  ObservationRecord,
  Presentation,
  QualityStatus,
  ResearchStatus,
  SemanticAction,
  SystemEvent,
  WorkflowId,
  WorkflowState,
} from "./types";

export const CORE_SYSTEM_EVENT_IDS = [
  "core.initial_state_presented",
  "core.initial_information_exposed",
  "core.state_presented",
  "core.goal_achieved",
  "core.session_interruption",
  "core.technical_invalid",
] as const;

export function validateObservationSequence(trace: ObservationRecord[]): string[] {
  const errors: string[] = [];
  trace.forEach((record, index) => {
    if (record.observationIndex !== index + 1) errors.push(`Observation index ${record.observationIndex} is not ${index + 1}`);
  });
  const terminalIndex = trace.findIndex((record) => record.endingStatus !== null);
  if (terminalIndex >= 0 && trace.slice(terminalIndex + 1).some((record) => record.actorAction !== null)) {
    errors.push("Trace contains actor behavior after a terminal observation");
  }
  return errors;
}

export function createObservation(input: {
  runId: string;
  workflowId: WorkflowId;
  observationIndex: number;
  stateBefore: WorkflowState;
  stateAfter: WorkflowState;
  presentation: Presentation;
  availableInformationIds: string[];
  representationEvidenceId: string | null;
  actorAction: SemanticAction | null;
  systemEvents: SystemEvent[];
  beforeStatus: ResearchStatus;
  afterStatus: ResearchStatus;
  goalAchievedEverBefore: boolean;
  endingStatus?: ObservationRecord["endingStatus"];
  qualityStatus?: QualityStatus;
}): ObservationRecord {
  const goalAchievedEverAfter = input.goalAchievedEverBefore || input.afterStatus.goalCurrent;
  const exposedInformationIds = [...new Set(input.presentation.exposedInformationIds)];
  // Representation is always an immediately available information opportunity.
  const availableInformationIds = [...new Set([...input.availableInformationIds, ...exposedInformationIds])];
  return {
    runId: input.runId,
    workflowId: input.workflowId,
    observationIndex: input.observationIndex,
    stateBeforeId: input.stateBefore.stateId,
    stateBeforeParameters: input.stateBefore,
    representationEvidenceId: input.representationEvidenceId,
    exposedInformationIds,
    availableInformationIds,
    availableActionIds: input.presentation.actions
      .filter((action) => action.existsInState && action.exposed && action.enabled)
      .map((action) => action.id),
    actorAction: input.actorAction,
    systemEvents: input.systemEvents,
    stateAfterId: input.stateAfter.stateId,
    stateAfterParameters: input.stateAfter,
    goalCurrentBefore: input.beforeStatus.goalCurrent,
    goalCurrentAfter: input.afterStatus.goalCurrent,
    goalAchievedEverBefore: input.goalAchievedEverBefore,
    goalAchievedEverAfter,
    commitmentStateBefore: input.beforeStatus.commitmentState,
    commitmentStateAfter: input.afterStatus.commitmentState,
    endingStatus: input.endingStatus ?? null,
    qualityStatus: input.qualityStatus ?? "valid",
  };
}

export function assertManifestConformance(
  record: ObservationRecord,
  declared: { stateIds: string[]; informationUnitIds: string[]; actionIds: string[]; systemEventIds: string[] },
): void {
  if (!declared.stateIds.includes(record.stateBeforeId) || !declared.stateIds.includes(record.stateAfterId)) {
    throw new Error("Observation emitted an undeclared state ID");
  }
  const unknownInformation = record.exposedInformationIds.find((id) => !declared.informationUnitIds.includes(id));
  if (unknownInformation) throw new Error(`Observation emitted undeclared information ID: ${unknownInformation}`);
  const unknownAvailableInformation = record.availableInformationIds.find((id) => !declared.informationUnitIds.includes(id));
  if (unknownAvailableInformation) throw new Error(`Observation emitted undeclared available information ID: ${unknownAvailableInformation}`);
  const unavailableExposedInformation = record.exposedInformationIds.find((id) => !record.availableInformationIds.includes(id));
  if (unavailableExposedInformation) throw new Error(`Exposed information must also be currently available: ${unavailableExposedInformation}`);
  const unknownAvailableAction = record.availableActionIds.find((id) => !declared.actionIds.includes(id));
  if (unknownAvailableAction) throw new Error(`Observation emitted undeclared available action ID: ${unknownAvailableAction}`);
  if (record.actorAction && !declared.actionIds.includes(record.actorAction.id)) {
    throw new Error(`Observation emitted undeclared action ID: ${record.actorAction.id}`);
  }
  const unknownEvent = record.systemEvents.find((event) => !declared.systemEventIds.includes(event.id));
  if (unknownEvent) throw new Error(`Observation emitted undeclared system event ID: ${unknownEvent.id}`);
}
