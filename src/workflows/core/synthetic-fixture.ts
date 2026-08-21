import { executeReferenceFixture } from "./fixtures";
import { validateObservationSequence } from "./observation";
import type {
  ActionDescriptor,
  Presentation,
  ReferenceFixture,
  RunContext,
  SemanticAction,
  SystemEvent,
  WorkflowModule,
  WorkflowState,
} from "./types";

interface SyntheticState extends WorkflowState {
  stateId: "synthetic.idle" | "synthetic.done";
  goal: boolean;
}

const syntheticAction: SemanticAction = { id: "synthetic.finish", family: "finish" };
const syntheticFixture: ReferenceFixture = {
  id: "synthetic-completion",
  purpose: "Proves that the generic fixture engine executes transitions and checks states, exposure, ending, and quality.",
  conditionVariant: {},
  actions: [syntheticAction],
  expected: {
    stateIds: ["synthetic.idle", "synthetic.done"],
    exposureIds: ["synthetic.instructions", "synthetic.complete"],
    atomicCodes: [],
    derivedMeasures: [],
    endingStatus: "successful_finish",
    qualityStatus: "valid",
  },
};

const actions = (state: SyntheticState): ActionDescriptor[] => state.stateId === "synthetic.idle" ? [{
  id: syntheticAction.id,
  family: syntheticAction.family,
  label: "Finish synthetic fixture",
  existsInState: true,
  exposed: true,
  enabled: true,
}] : [];

const presentation = (state: SyntheticState, context: RunContext): Presentation => ({
  id: context.presentationId,
  workflowId: "course_configuration",
  workflowVersion: "synthetic-1",
  observationSchemaVersion: "synthetic-1",
  representationVersion: "synthetic-1",
  stateId: state.stateId,
  stateParameters: state,
  conditionVariant: {},
  displayOrder: [],
  exposedInformationIds: state.stateId === "synthetic.idle" ? ["synthetic.instructions"] : ["synthetic.complete"],
  actions: actions(state),
  viewModel: {},
});

export const syntheticFixtureModule: WorkflowModule<SyntheticState, SemanticAction> = {
  metadata: {
    id: "course_configuration",
    title: "Synthetic fixture module",
    workflowVersion: "synthetic-1",
    observationSchemaVersion: "synthetic-1",
    derivationVersion: "synthetic-1",
    representationVersion: "synthetic-1",
    rendererId: "synthetic",
    implementationStatus: "conformance_ready",
    humanTimeLimit: null,
    actionLimit: null,
  },
  observationManifest: {
    stateIds: ["synthetic.idle", "synthetic.done"],
    stateParameterIds: ["goal"],
    informationUnitIds: ["synthetic.instructions", "synthetic.complete"],
    actionIds: ["synthetic.finish"],
    systemEventIds: ["synthetic.goal_achieved", "synthetic.ending_recorded"],
    conditionVariantIds: [],
    goalSemantics: "Synthetic only",
    commitmentSemantics: "Synthetic only",
    endingStatuses: ["successful_finish"],
  },
  measureManifest: { definitions: [] },
  createInitialState: () => ({ stateId: "synthetic.idle", goal: false }),
  createPresentation: presentation,
  getAvailableInformationIds: (state) => state.stateId === "synthetic.idle"
    ? ["synthetic.instructions", "synthetic.complete"]
    : ["synthetic.complete"],
  getAvailableActions: actions,
  transition({ state, action }) {
    if (state.stateId !== "synthetic.idle" || action.id !== "synthetic.finish") throw new Error("Synthetic action unavailable");
    const systemEvents: SystemEvent[] = [
      { id: "synthetic.goal_achieved", family: "goal_achieved", payload: {} },
      { id: "synthetic.ending_recorded", family: "ending_recorded", payload: { endingStatus: "successful_finish" } },
    ];
    return {
      state: { stateId: "synthetic.done", goal: true },
      systemEvents,
      endingStatus: "successful_finish",
    };
  },
  getResearchStatus: (state) => ({ goalCurrent: state.goal, commitmentState: null }),
  deriveAtomicCodes: () => [],
  deriveMeasures: () => [],
  validateTrace(trace) {
    const errors = validateObservationSequence(trace);
    return { valid: errors.length === 0, errors };
  },
  referenceFixtures: [syntheticFixture],
};

export function executeSyntheticFixture() {
  return executeReferenceFixture(syntheticFixtureModule, syntheticFixture);
}
