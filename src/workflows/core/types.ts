export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export const WORKFLOW_IDS = [
  "course_configuration",
  "information_decision",
  "troubleshooting_recovery",
] as const;

export type WorkflowId = (typeof WORKFLOW_IDS)[number];
export type StudyPhase = "test" | "study";
export type WorkflowImplementationStatus = "scaffold" | "conformance_ready";

export const SEMANTIC_ACTION_FAMILIES = [
  "navigate",
  "open_information",
  "close_information",
  "select_option",
  "change_value",
  "apply_filter",
  "clear_filter",
  "add_to_set",
  "remove_from_set",
  "request_guidance",
  "progress_guidance",
  "verify",
  "attempt_progression",
  "commit_provisional",
  "reverse_commitment",
  "commit_final",
  "attempt_recovery",
  "finish",
  "abandon",
] as const;

export type SemanticActionFamily = (typeof SEMANTIC_ACTION_FAMILIES)[number];

export const SYSTEM_EVENT_FAMILIES = [
  "state_presented",
  "information_exposed",
  "feedback_shown",
  "substantive_state_changed",
  "verification_failed",
  "verification_succeeded",
  "readiness_invalidated",
  "commitment_recorded",
  "object_created",
  "action_rejected",
  "goal_achieved",
  "goal_lost",
  "administrative_stop",
  "technical_invalid",
  "ending_recorded",
] as const;

export type SystemEventFamily = (typeof SYSTEM_EVENT_FAMILIES)[number];

export type EndingStatus =
  | "successful_finish"
  | "incomplete_finish"
  | "explicit_abandonment"
  | "administrative_action_limit"
  | "human_time_limit"
  | "technical_invalid_ending";

export type QualityStatus = "valid" | "missing_critical_evidence" | "technical_invalid";
export type MeasureValueStatus = "valid" | "not_applicable" | "censored" | "technical_invalid" | "missing";

export interface WorkflowMetadata {
  id: WorkflowId;
  title: string;
  workflowVersion: string;
  observationSchemaVersion: string;
  derivationVersion: string;
  representationVersion: string;
  rendererId: string;
  implementationStatus: WorkflowImplementationStatus;
  humanTimeLimit: number | null;
  actionLimit: number | null;
}

export interface RunContext {
  runId: string;
  workflowId: WorkflowId;
  phase: StudyPhase;
  conditionVariant: JsonValue;
  presentationId: string;
}

export interface WorkflowState {
  stateId: string;
  [key: string]: JsonValue;
}

export interface ActionDescriptor {
  id: string;
  family: SemanticActionFamily;
  label: string;
  target?: string;
  payloadSchema?: JsonValue;
  existsInState: boolean;
  exposed: boolean;
  enabled: boolean;
}

export interface SemanticAction {
  id: string;
  family: SemanticActionFamily;
  target?: string;
  before?: JsonValue;
  after?: JsonValue;
  payload?: JsonValue;
}

export interface Presentation {
  id: string;
  workflowId: WorkflowId;
  workflowVersion: string;
  observationSchemaVersion: string;
  representationVersion: string;
  stateId: string;
  stateParameters: JsonValue;
  conditionVariant: JsonValue;
  displayOrder: JsonValue;
  exposedInformationIds: string[];
  actions: ActionDescriptor[];
  viewModel: JsonValue;
}

export interface PresentationReceipt {
  presentationId: string;
  renderedSemanticInformationIds: string[];
  renderedSemanticActionIds: string[];
  viewport: { width: number; height: number };
  clientMonotonicTimestamp: number;
  tabNonce: string;
}

export interface SystemEvent {
  id: string;
  family: SystemEventFamily;
  payload: JsonValue;
}

export interface ResearchStatus {
  goalCurrent: boolean;
  commitmentState: JsonValue | null;
}

export interface TransitionInput<State extends WorkflowState, Action extends SemanticAction> {
  state: State;
  action: Action;
  context: RunContext;
}

export interface TransitionResult<State extends WorkflowState> {
  state: State;
  systemEvents: SystemEvent[];
  endingStatus: EndingStatus | null;
}

export interface ObservationRecord {
  runId: string;
  workflowId: WorkflowId;
  observationIndex: number;
  stateBeforeId: string;
  stateBeforeParameters: JsonValue;
  representationEvidenceId: string | null;
  exposedInformationIds: string[];
  /** Server-side one-action information opportunity set for the state before the action. */
  availableInformationIds: string[];
  availableActionIds: string[];
  actorAction: SemanticAction | null;
  systemEvents: SystemEvent[];
  stateAfterId: string;
  stateAfterParameters: JsonValue;
  goalCurrentBefore: boolean;
  goalCurrentAfter: boolean;
  goalAchievedEverBefore: boolean;
  goalAchievedEverAfter: boolean;
  commitmentStateBefore: JsonValue | null;
  commitmentStateAfter: JsonValue | null;
  endingStatus: EndingStatus | null;
  qualityStatus: QualityStatus;
}

export interface AtomicCode {
  id: string;
  value: JsonValue;
  status: MeasureValueStatus;
  evidenceObservationIndexes: number[];
}

export interface DerivedMeasure {
  id: string;
  value: JsonValue;
  status: MeasureValueStatus;
  numerator?: number;
  denominator?: number;
  evidenceObservationIndexes: number[];
}

export interface TraceValidation {
  valid: boolean;
  errors: string[];
}

export interface MeasureDefinition {
  id: string;
  valueType: string;
  /** Frozen machine-readable valid-value/range and special-status contract. */
  valueDomain: MeasureValueDomain;
  description: string;
  interpretation: {
    behavioralFamily: string;
    candidateFacetRelevance: string[];
    evidenceStatus: string;
    majorCompetingExplanations: string[];
  };
}

export interface MeasureValueDomain {
  validValues?: JsonPrimitive[];
  minimum?: number;
  maximum?: number;
  denominator?: number;
  allowedNonValidStatuses: Exclude<MeasureValueStatus, "valid">[];
}

export interface ObservationManifest {
  stateIds: string[];
  stateParameterIds: string[];
  informationUnitIds: string[];
  actionIds: string[];
  systemEventIds: string[];
  conditionVariantIds: string[];
  goalSemantics: string;
  commitmentSemantics: string;
  endingStatuses: EndingStatus[];
}

export interface MeasureManifest {
  definitions: MeasureDefinition[];
}

export interface ReferenceFixtureExpectation {
  stateIds?: string[];
  exposureIds?: string[];
  atomicCodes?: AtomicCode[];
  derivedMeasures?: DerivedMeasure[];
  /** Partial assertions are preferable for paper-specified fixtures whose table lists only load-bearing outputs. */
  atomicCodeValues?: Record<string, JsonValue | { value: JsonValue; status?: MeasureValueStatus }>;
  derivedMeasureValues?: Record<string, JsonValue | { value: JsonValue; status?: MeasureValueStatus }>;
  endingStatus?: EndingStatus | null;
  qualityStatus?: QualityStatus;
}

export interface ReferenceFixtureFault {
  type: "technical_invalid";
  reason: string;
  /** Inject after this many actor actions (defaults to all listed fixture actions). */
  afterActionCount?: number;
  /** Optional deliberately-invalid current exposure set, used for parity fixtures. */
  exposedInformationIds?: string[];
}

export interface ReferenceFixture<Action extends SemanticAction = SemanticAction> {
  id: string;
  purpose: string;
  conditionVariant: JsonValue;
  actions: Action[];
  fault?: ReferenceFixtureFault;
  expected: ReferenceFixtureExpectation;
}

export interface WorkflowModule<
  State extends WorkflowState = WorkflowState,
  Action extends SemanticAction = SemanticAction,
> {
  metadata: WorkflowMetadata;
  observationManifest: ObservationManifest;
  measureManifest: MeasureManifest;
  createInitialState(context: RunContext): State;
  createPresentation(state: State, context: RunContext): Presentation;
  /** Server-side only; must not be included in actor representations or receipts. */
  getAvailableInformationIds(state: State, context: RunContext): string[];
  getAvailableActions(state: State, context: RunContext): ActionDescriptor[];
  transition(input: TransitionInput<State, Action>): TransitionResult<State>;
  getResearchStatus(state: State): ResearchStatus;
  deriveAtomicCodes(trace: ObservationRecord[]): AtomicCode[];
  deriveMeasures(trace: ObservationRecord[]): DerivedMeasure[];
  validateTrace(trace: ObservationRecord[]): TraceValidation;
  referenceFixtures: ReferenceFixture<Action>[];
}
