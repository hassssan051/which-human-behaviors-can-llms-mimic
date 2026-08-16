export type ValueStatus =
  | "observed"
  | "not_applicable"
  | "technical_invalid"
  | "trace_invalid"
  | "pending";

export interface WorkflowMetadata {
  id: string;
  title: string;
  workflowVersion: string;
  schemaVersion: string;
  derivationVersion: string;
  representationVersion: string;
}

export interface ActionDescriptor {
  id: string;
  label: string;
  targetId?: string;
  family: string;
}

export interface SemanticAction {
  id: string;
  targetId?: string;
  sourcePresentationId: string;
  idempotencyKey: string;
}

export interface Presentation<State> {
  id: string;
  workflowId: string;
  workflowVersion: string;
  representationVersion: string;
  state: State;
  visibleContentIds: string[];
  availableActions: ActionDescriptor[];
  displayOrder: string[];
}

export interface SemanticRecord {
  sequence: number;
  type: string;
  presentationId?: string;
  actionId?: string;
  targetId?: string;
  stateId?: string;
  payload?: Record<string, unknown>;
}

export interface TransitionInput<State> {
  state: State;
  action: SemanticAction;
}

export interface TransitionResult<State> {
  state: State;
  events: Omit<SemanticRecord, "sequence">[];
}

export interface DerivedMeasure {
  id: string;
  value: string | number | boolean | string[] | null;
  status: ValueStatus;
  numerator?: number;
  denominator?: number;
  evidenceSequences?: number[];
}

export interface TraceValidation {
  valid: boolean;
  errors: string[];
}

export interface ReferenceFixture {
  id: string;
  purpose: string;
  actions: Array<{ id: string; targetId?: string }>;
  expected?: Record<string, string | number | boolean | null>;
}

export interface ObservationManifest {
  eventTypes: string[];
  contentIds: string[];
  measureIds: string[];
}

export interface WorkflowModule<State> {
  metadata: WorkflowMetadata;
  observationManifest: ObservationManifest;
  createInitialState(): State;
  createPresentation(state: State, presentationId: string): Presentation<State>;
  getAvailableActions(state: State): ActionDescriptor[];
  transition(input: TransitionInput<State>): TransitionResult<State>;
  deriveMeasures(trace: SemanticRecord[]): DerivedMeasure[];
  validateTrace(trace: SemanticRecord[]): TraceValidation;
  referenceFixtures: ReferenceFixture[];
}
