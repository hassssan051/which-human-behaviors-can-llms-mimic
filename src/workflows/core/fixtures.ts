import { assertManifestConformance, createObservation } from "./observation";
import { assertDeclaredMeasureIds } from "./measures";
import type {
  AtomicCode,
  DerivedMeasure,
  JsonValue,
  ObservationRecord,
  ReferenceFixture,
  ReferenceFixtureExpectation,
  RunContext,
  SemanticAction,
  WorkflowModule,
  WorkflowState,
} from "./types";

export interface FixtureResult {
  passed: boolean;
  errors: string[];
  trace: ObservationRecord[];
  stateIds: string[];
  exposureIds: string[];
}

function compareExpected(actual: unknown, expected: unknown, label: string, errors: string[]) {
  if (expected !== undefined && JSON.stringify(actual) !== JSON.stringify(expected)) errors.push(`${label} did not match`);
}

function comparePartialValues(
  actual: Array<AtomicCode | DerivedMeasure>,
  expected: Record<string, JsonValue | { value: JsonValue; status?: string }> | undefined,
  label: string,
  errors: string[],
) {
  if (!expected) return;
  const byId = new Map(actual.map((item) => [item.id, item]));
  for (const [id, specification] of Object.entries(expected)) {
    const item = byId.get(id);
    if (!item) {
      errors.push(`${label} ${id} was not produced`);
      continue;
    }
    const normalized = specification !== null && !Array.isArray(specification) && typeof specification === "object" && "value" in specification
      ? specification
      : { value: specification };
    if (JSON.stringify(item.value) !== JSON.stringify(normalized.value)) errors.push(`${label} ${id} value did not match`);
    if ("status" in normalized && normalized.status !== undefined && item.status !== normalized.status) errors.push(`${label} ${id} status did not match`);
  }
}

export function executeReferenceFixture<State extends WorkflowState, Action extends SemanticAction>(
  module: WorkflowModule<State, Action>,
  fixture: ReferenceFixture<Action>,
): FixtureResult {
  const context: RunContext = {
    runId: `fixture:${fixture.id}`,
    workflowId: module.metadata.id,
    phase: "test",
    conditionVariant: fixture.conditionVariant,
    presentationId: `${fixture.id}:presentation:1`,
  };
  let state = module.createInitialState(context);
  let presentation = module.createPresentation(state, context);
  let status = module.getResearchStatus(state);
  let goalAchievedEver = status.goalCurrent;
  const trace: ObservationRecord[] = [];
  const stateIds = [state.stateId];
  const exposureIds = [...presentation.exposedInformationIds];

  fixture.actions.forEach((action, index) => {
    const before = state;
    const beforeStatus = status;
    const result = module.transition({ state, action, context });
    state = result.state;
    status = module.getResearchStatus(state);
    const observation = createObservation({
      runId: context.runId,
      workflowId: context.workflowId,
      observationIndex: trace.length + 1,
      stateBefore: before,
      stateAfter: state,
      presentation,
      availableInformationIds: module.getAvailableInformationIds(before, context),
      representationEvidenceId: `fixture:${presentation.id}`,
      actorAction: action,
      systemEvents: result.systemEvents,
      beforeStatus,
      afterStatus: status,
      goalAchievedEverBefore: goalAchievedEver,
      endingStatus: result.endingStatus,
    });
    assertManifestConformance(observation, module.observationManifest);
    trace.push(observation);
    goalAchievedEver = observation.goalAchievedEverAfter;
    stateIds.push(state.stateId);
    context.presentationId = `${fixture.id}:presentation:${index + 2}`;
    presentation = module.createPresentation(state, context);
    exposureIds.push(...presentation.exposedInformationIds.filter((id) => !exposureIds.includes(id)));
  });

  if (fixture.fault?.type === "technical_invalid") {
    const invalidPresentation = fixture.fault.exposedInformationIds
      ? { ...presentation, exposedInformationIds: fixture.fault.exposedInformationIds }
      : presentation;
    const invalid = createObservation({
      runId: context.runId,
      workflowId: context.workflowId,
      observationIndex: trace.length + 1,
      stateBefore: state,
      stateAfter: state,
      presentation: invalidPresentation,
      availableInformationIds: module.getAvailableInformationIds(state, context),
      representationEvidenceId: null,
      actorAction: null,
      systemEvents: [{ id: "core.technical_invalid", family: "technical_invalid", payload: { reason: fixture.fault.reason } }],
      beforeStatus: status,
      afterStatus: status,
      goalAchievedEverBefore: goalAchievedEver,
      endingStatus: "technical_invalid_ending",
      qualityStatus: "technical_invalid",
    });
    assertManifestConformance(invalid, module.observationManifest);
    trace.push(invalid);
    stateIds.push(state.stateId);
    exposureIds.push(...invalidPresentation.exposedInformationIds.filter((id) => !exposureIds.includes(id)));
  }

  const errors = module.validateTrace(trace).errors;
  compareFixtureExpectation(module, trace, stateIds, exposureIds, fixture.expected, errors);
  return { passed: errors.length === 0, errors, trace, stateIds, exposureIds };
}

function compareFixtureExpectation<State extends WorkflowState, Action extends SemanticAction>(
  module: WorkflowModule<State, Action>,
  trace: ObservationRecord[],
  stateIds: string[],
  exposureIds: string[],
  expected: ReferenceFixtureExpectation,
  errors: string[],
) {
  compareExpected(stateIds, expected.stateIds, "State sequence", errors);
  compareExpected(exposureIds, expected.exposureIds, "Exposure sequence", errors);
  const atomicCodes = module.deriveAtomicCodes(trace);
  compareExpected(atomicCodes, expected.atomicCodes, "Atomic codes", errors);
  comparePartialValues(atomicCodes, expected.atomicCodeValues, "Atomic code", errors);
  const measures = module.deriveMeasures(trace);
  assertDeclaredMeasureIds(measures, module.measureManifest.definitions.map((definition) => definition.id));
  compareExpected(measures, expected.derivedMeasures, "Derived measures", errors);
  comparePartialValues(measures, expected.derivedMeasureValues, "Derived measure", errors);
  compareExpected(trace.at(-1)?.endingStatus ?? null, expected.endingStatus, "Ending status", errors);
  compareExpected(trace.at(-1)?.qualityStatus ?? "valid", expected.qualityStatus, "Quality status", errors);
}

export function runWorkflowFixtures(module: WorkflowModule): FixtureResult[] {
  return module.referenceFixtures.map((fixture) => executeReferenceFixture(module, fixture));
}
