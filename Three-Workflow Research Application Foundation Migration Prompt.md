You are modifying an existing Next.js research application. This is a migration of an already functioning research instrument, not a greenfield rewrite.

Your task in this pass is to **build the shared implementation foundation for the current three frozen workflows**. Do **not** implement the actor-visible Course / Configuration, Information / Decision, or Troubleshooting / Recovery workflows themselves yet. The output of this pass must be a stable generic base on which those three workflow modules can subsequently be implemented without further architectural redesign.

# 1. First inspect the existing application

Before changing code, inspect at minimum:

- `README.md`
- the Drizzle database schema, especially `schema.ts`
- `src/app/study/**`
- `src/app/api/**`
- `src/app/admin/**`
- `src/workflows/**`
- the complete current `src/workflows/c03/**`
- the current C03 API route handlers
- `C03Preview.tsx`
- the current reference-fixture infrastructure
- the current export implementation
- the current participant/cohort assignment logic
- the current presentation receipt, tab nonce, idempotency, resume, invalidation, and semantic-event logic
- existing Vitest and Playwright suites

Do not assume the architecture from this prompt when the repository already contains a reusable implementation. Extract and preserve working generic infrastructure wherever possible.

After inspection, implement the migration. Do not merely give me a migration plan.

# 2. Authoritative research documents

The current research design has superseded the old six-workflow/C03 design.

Treat the following as authoritative, in this order:

1. `course-configuration-workflow-exact-interaction-specification.md`
2. `information-decision-workflow-exact-interaction-specification-frozen.md`
3. `troubleshooting-recovery-workflow-exact-interaction-specification-frozen.md`
4. `frozen-three-workflow-observation-coding-specification`
5. the updated application requirements produced from this migration

The exact interaction specifications control what actors may see and do.

The frozen observation/coding specification controls shared observation semantics, atomic coding, derived measures, reference traces, ending semantics, and human–LLM parity requirements.

Old C03 specifications, old six-workflow portfolio documents, C03 I1/R1 mappings, pilot-specific documents, and old C04/C08/C18/C19/C20 specifications are historical only. They must not drive the new active implementation.

Do not infer the new Information / Decision workflow from C03. It is a different task.

# 3. Preserve the existing technical stack

Do not rewrite the application into another framework.

Preserve:

- Next.js App Router
- React/TypeScript
- Supabase/PostgreSQL
- Drizzle ORM
- Zod validation
- existing authentication strategy
- pseudonymous participant codes
- server-authoritative workflow transitions
- append-only research traces
- transactionality
- action idempotency
- presentation receipts
- tab nonce/session-interruption protection
- same-tab resume
- Vitest
- Playwright
- the existing UI component/design system
- current privacy/security protections
- existing survey scoring unless directly contradicted below
- existing export architecture where it can be generalized

Participant browsers must never write research state directly to Supabase.

# 4. New active workflow universe

The only active research workflows are:

```ts
type WorkflowId =
  | "course_configuration"
  | "information_decision"
  | "troubleshooting_recovery";
```

Remove the old workflow IDs from all active participant assignment and workflow-selection logic:

```text
C03
C04
C08
C18
C19
C20
```

Do not immediately throw away the functioning C03 implementation.

First use C03 as a temporary regression harness while extracting generic infrastructure. Once the generic workflow path is proven, move it under a clearly non-production legacy/deferred location such as:

```text
src/workflows/_legacy/c03/
```

C03 must not remain:

- assignable to participants;
- part of the active workflow registry;
- part of final study exports;
- an active production admin preview;
- a source of new observation/measure definitions.

# 5. New study phases

Replace:

```ts
"test" | "pilot" | "confirmatory"
```

with:

```ts
"test" | "study"
```

Meaning:

- `test` = engineering, fixture, researcher preview, and end-to-end conformance data;
- `study` = the single planned 20–25-human research dataset.

There is no empirical pilot.

Remove all runtime or admin logic whose purpose is:

- pilot-to-confirmatory promotion;
- accepting/rejecting indicators after a pilot;
- pilot balancing separate from confirmatory balancing;
- C08 pilot/confirmatory ethics gating;
- pilot export categories.

Do not delete the distinction between test data and actual study data.

# 6. Participant workflow ordering

Every participant completes all three workflows.

Implement exactly these six balanced workflow-order assignments:

```ts
O1 = [
  "course_configuration",
  "information_decision",
  "troubleshooting_recovery",
];

O2 = [
  "course_configuration",
  "troubleshooting_recovery",
  "information_decision",
];

O3 = [
  "information_decision",
  "course_configuration",
  "troubleshooting_recovery",
];

O4 = [
  "information_decision",
  "troubleshooting_recovery",
  "course_configuration",
];

O5 = [
  "troubleshooting_recovery",
  "course_configuration",
  "information_decision",
];

O6 = [
  "troubleshooting_recovery",
  "information_decision",
  "course_configuration",
];
```

Continue using least-used sequence allocation within the cohort, with random tie-breaking.

Assignments become immutable when the participant code is issued.

# 7. Within-workflow variants

The active frozen workflows have these condition requirements:

## Course / Configuration

No randomized within-workflow condition in the current frozen specification.

Use:

```ts
conditionVariant = {};
```

## Troubleshooting / Recovery

No randomized within-workflow condition in the current frozen specification.

Use:

```ts
conditionVariant = {};
```

Do not introduce retry-order, help-order, button-order, or other counterbalances that are not in the frozen interaction.

## Information / Decision

Implement:

```ts
type RoomOrderVariant =
  | "R1"
  | "R2"
  | "R3"
  | "R4"
  | "R5"
  | "R6"
  | "R7";
```

The exact room orders come from the frozen Information / Decision interaction specification.

Assign room order using the existing least-used-variant balancing approach, randomizing ties.

The selected room order must remain immutable and consistent everywhere room cards are listed during that run.

# 8. Study sequence

Update the native-survey participant flow to:

```text
browser gate
→ study-code entry
→ consent
→ neutral practice
→ three assigned workflows
→ GenderMag Facet Survey
→ familiarity inventory
→ completion
```

Remove C08-specific debrief behavior.

Retain the existing external-survey path if it is already functioning, unless implementation makes it impossible to preserve cleanly.

Do not expose GenderMag scores/classifications to workflow modules.

No workflow UI, available action, condition assignment, feedback, or task outcome may depend on a participant's GenderMag facet values.

# 9. Preserve neutral practice

Keep the existing neutral practice unless a technical migration requires minor code movement.

Do not redesign it to resemble any of the three new workflows.

It must not teach:

- room comparison;
- multi-section information acquisition;
- shortlisting;
- backup selection;
- Practice Board setup;
- Quick Tour behavior;
- Check Setup;
- troubleshooting;
- file conversion;
- recovery/help strategy.

Only retain practice completion in research data, as in the current application.

# 10. Create a real shared workflow core

Refactor generic C03 infrastructure into:

```text
src/workflows/core/
```

At minimum create or extract:

```text
types.ts
registry.ts
engine.ts
observation.ts
exposure.ts
endings.ts
measures.ts
fixtures.ts
representation.ts
```

Do not build a workflow DSL or database-defined state-machine framework.

The workflows remain explicit TypeScript modules.

Create scaffolds for:

```text
src/workflows/course-configuration/
src/workflows/information-decision/
src/workflows/troubleshooting-recovery/
```

Do not implement their full actor-visible logic in this pass.

# 11. Update the workflow-module interface

Use the existing interface where possible, but it must support this semantic contract:

```ts
interface WorkflowModule<State, Action> {
  metadata: WorkflowMetadata;
  observationManifest: ObservationManifest;
  measureManifest: MeasureManifest;

  createInitialState(context: RunContext): State;

  createPresentation(
    state: State,
    context: RunContext
  ): Presentation;

  getAvailableActions(
    state: State,
    context: RunContext
  ): ActionDescriptor[];

  transition(
    input: TransitionInput<State, Action>
  ): TransitionResult<State>;

  getResearchStatus(
    state: State
  ): ResearchStatus;

  deriveAtomicCodes(
    trace: ObservationRecord[]
  ): AtomicCode[];

  deriveMeasures(
    trace: ObservationRecord[]
  ): DerivedMeasure[];

  validateTrace(
    trace: ObservationRecord[]
  ): TraceValidation;

  referenceFixtures: ReferenceFixture[];
}
```

Define:

```ts
interface ResearchStatus {
  goalCurrent: boolean;
  commitmentState: JsonValue | null;
}
```

The shared engine maintains `goalAchievedEver` from the sequence of `goalCurrent` states.

Do not make the engine understand workflow-specific fields such as `workspace_ready`, `primary_room`, or file formats.

# 12. Shared canonical semantic action families

Create a shared semantic action-family enum/type containing exactly:

```ts
type SemanticActionFamily =
  | "navigate"
  | "open_information"
  | "close_information"
  | "select_option"
  | "change_value"
  | "apply_filter"
  | "clear_filter"
  | "add_to_set"
  | "remove_from_set"
  | "request_guidance"
  | "progress_guidance"
  | "verify"
  | "attempt_progression"
  | "commit_provisional"
  | "reverse_commitment"
  | "commit_final"
  | "attempt_recovery"
  | "finish"
  | "abandon";
```

Each workflow action also contains its own stable workflow-specific action ID and target/value payload.

Do not use raw clicks, DOM selectors, mouse coordinates, or keyboard events as cross-actor semantic actions.

# 13. Shared system-event vocabulary

Support these shared system-event families:

```ts
type SystemEventFamily =
  | "state_presented"
  | "information_exposed"
  | "feedback_shown"
  | "substantive_state_changed"
  | "verification_failed"
  | "verification_succeeded"
  | "readiness_invalidated"
  | "commitment_recorded"
  | "object_created"
  | "action_rejected"
  | "goal_achieved"
  | "goal_lost"
  | "administrative_stop"
  | "technical_invalid"
  | "ending_recorded";
```

Workflow-specific detail belongs in the event payload, not in new competing top-level semantic systems.

# 14. Canonical observation record

The shared human–LLM trace is no longer C03-specific action/effect/boundary logging.

One canonical observation represents:

```text
state before
→ currently exposed information / available actions
→ accepted actor action
→ deterministic system consequences
→ state after
```

Implement an append-only record equivalent to:

```ts
interface ObservationRecord {
  runId: string;
  workflowId: WorkflowId;
  observationIndex: number;

  stateBeforeId: string;
  stateBeforeParameters: JsonValue;

  representationEvidenceId: string;

  exposedInformationIds: string[];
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
```

Initial presentation, administrative stopping, or technical invalidation may produce an observation with `actorAction = null`.

Technical browser/network records may continue to exist separately, but do not convert them into semantic actor actions.

# 15. Presentation as the parity boundary

Preserve and generalize the existing presentation-receipt mechanism.

A server-generated `Presentation` must contain at least:

```ts
interface Presentation {
  id: string;
  workflowId: WorkflowId;
  workflowVersion: string;
  schemaVersion: string;
  representationVersion: string;

  stateId: string;
  stateParameters: JsonValue;

  conditionVariant: JsonValue;
  displayOrder: JsonValue;

  exposedInformationIds: string[];
  actionDescriptors: ActionDescriptor[];

  viewModel: JsonValue;
}
```

`actionDescriptors` must distinguish at least:

```ts
existsInState
exposed
enabled
```

The participant UI only exposes actions appropriate to the current presentation.

The accepted client presentation receipt must continue recording:

- source presentation;
- rendered semantic content IDs;
- rendered controls;
- viewport;
- client monotonic time;
- current tab nonce.

Substantive controls remain disabled until the presentation receipt is accepted.

Every accepted actor action must link to the exact accepted presentation/receipt that made it possible.

# 16. Representation evidence

Add an explicit `representationEvidenceId` concept.

For the human application, representation evidence is the immutable combination of:

- server presentation snapshot;
- workflow/representation versions;
- accepted presentation receipt.

Do not add human-screen screenshots unless the existing technical design already needs them.

The future LLM harness is out of scope for this application, but it must later consume the same canonical workflow modules, presentation state, information IDs, and action descriptors.

Do not implement model APIs or agent execution in this pass.

Do make the workflow core actor-neutral so it can be imported by a separate future agent harness.

# 17. Shared exposure engine

Implement study-wide exposure semantics.

Registered information can have these conceptual states:

```text
available_not_exposed
exposed_current
exposed_previous
never_available
```

For each registered information unit, the trace/derivation layer must be able to recover:

```text
first_exposure_index
last_exposure_index
exposure_count
new/repeated exposure
```

Exposure means the information was represented in the actor's current presentation.

It never means attention, reading, comprehension, or memory.

Critical invariant:

> Hidden, collapsed, filtered-out, or future-state information must not appear in `exposedInformationIds`.

Do not infer exposure merely because an information item exists in workflow data.

# 18. Ending, censoring, and quality semantics

Implement exactly these behavioral/quality distinctions:

```ts
type EndingStatus =
  | "successful_finish"
  | "incomplete_finish"
  | "explicit_abandonment"
  | "administrative_action_limit"
  | "human_time_limit"
  | "technical_invalid_ending";

type QualityStatus =
  | "valid"
  | "missing_critical_evidence"
  | "technical_invalid";
```

Maintain separate data-value statuses sufficient to represent:

```text
valid zero/no
not_applicable
censored
technical_invalid
missing
```

Never encode `not_applicable` as zero.

Never encode technical failure as participant abandonment.

The current same-tab/new-tab protection should map an invalid active-run interruption such as wrong/missing tab nonce to:

```text
qualityStatus = "technical_invalid"
technicalReason = "session_interruption"
```

The participant may then proceed according to the existing study-continuation rules, but that run is not a behavioral abandonment.

Study withdrawal is also not workflow abandonment.

# 19. Human time/action limits

Keep schema support for:

```text
administrative_action_limit
human_time_limit
```

but configure them as disabled/null for the current study unless an explicit pre-data protocol later enables them.

Do not calibrate a threshold using the first study participants.

# 20. Database migration

Preserve the current relational model where possible.

Update the schema to support at least:

```text
cohorts
  phase = test | study

workflow_assignments
  participant
  workflow_id
  order_position
  workflow_version
  condition_variant JSONB

workflow_runs
  workflow_id
  workflow_version
  current_state
  goal_current
  goal_achieved_ever
  commitment_state
  ending_status
  quality_status
  disposition

workflow_presentations
  immutable server presentation snapshots

presentation_receipts
  accepted client render evidence

workflow_events
  append-only canonical ObservationRecord-compatible semantic records

derived_measures
  measure_id
  derivation_version
  value
  value_status
  numerator
  denominator
  evidence
```

If equivalent presentation/receipt tables already exist under different names, reuse them rather than duplicating them.

Existing development C03 rows may remain as test/legacy records if doing so simplifies migration, but they must be impossible to include in a new `study` cohort or final three-workflow export.

Use migrations rather than ad hoc production database mutations.

# 21. Participant routes

Generalize workflow rendering away from C03-specific pages.

Prefer a structure equivalent to:

```text
src/app/study/workflow/[workflowId]/page.tsx
```

with a generic workflow shell.

The generic shell owns:

- study toolbar;
- representation/presentation lifecycle;
- presentation receipt;
- action submission;
- loading/error handling;
- resume behavior;
- finish/cannot-complete affordances where enabled by the presentation.

The workflow renderer owns only workflow-specific actor-visible content.

Do not let individual workflow React components perform authoritative transitions locally.

# 22. API routes

Refactor C03-specific API handlers into generic workflow routes equivalent to:

```text
POST /api/workflows/[workflowId]/start
POST /api/workflows/[workflowId]/presentation-receipt
POST /api/workflows/[workflowId]/action
GET  /api/workflows/[workflowId]/current
```

Use the central workflow registry to resolve the module.

Preserve:

- Zod validation;
- participant/session authorization;
- row locking;
- source presentation validation;
- tab nonce validation;
- idempotency;
- action-availability validation;
- strict event sequencing;
- transactional state update;
- terminal derivation.

One request must not be able to invoke an action from another workflow or stale presentation.

# 23. Server transaction

For one accepted action, the transaction should conceptually:

1. lock the active workflow run;
2. validate participant/session/run;
3. validate tab nonce;
4. validate source presentation and accepted receipt;
5. validate idempotency;
6. validate the requested semantic action and target are currently exposed/enabled;
7. snapshot state-before;
8. execute the module transition;
9. compute research status before/after;
10. append exactly ordered canonical observation data;
11. update materialized run state;
12. generate the next immutable presentation if nonterminal;
13. close the run if terminal;
14. derive atomic codes/measures where appropriate;
15. commit.

A duplicate idempotent request returns the original result without adding a new semantic action or exposure.

# 24. Derived-code architecture

Do not put GenderMag facet inference into the workflow engine.

Each workflow eventually provides:

```text
raw observation catalogue
atomic coding rules
derived measures
minimal interpretation metadata
reference fixtures
```

The base built in this pass must support those concepts even though the actual three workflow derivations will be implemented in their later workflow passes.

`MeasureManifest` must allow minimal interpretation metadata:

```ts
interface MeasureInterpretationMetadata {
  behavioralFamily: string;
  candidateFacetRelevance: string[];
  evidenceStatus: string;
  majorCompetingExplanations: string[];
}
```

This metadata is research/codebook metadata only.

It must not affect participant behavior, state transitions, scoring, or feedback.

# 25. Generic admin preview

Replace the C03-only preview architecture with:

```text
/admin/preview/[workflowId]
```

Build a generic debug shell capable of displaying:

- workflow ID/version;
- assigned condition;
- current state ID;
- full state parameters;
- presentation ID;
- exposed information IDs;
- action descriptors;
- commitment state;
- `goalCurrent`;
- `goalAchievedEver`;
- ordered canonical observations;
- atomic codes;
- derived measures;
- quality state.

Preview data must remain isolated from participant research data.

Do not expose debug information in participant routes.

The three active workflows may initially show scaffold/not-yet-implemented renderers until their implementation passes are completed.

# 26. Generic reference-fixture infrastructure

Replace C03-only fixture execution with:

```text
/admin/fixtures
/admin/fixtures/[workflowId]
```

The fixture system must support:

- valid traces;
- incomplete finishes;
- abandonment;
- reversals;
- censored traces;
- technical-invalid traces;
- expected raw exposures;
- expected atomic codes;
- expected derived measures.

The frozen observation specification contains:

```text
12 Course fixtures
11 Information / Decision fixtures
10 Troubleshooting / Recovery fixtures
33 total
```

Do not implement all 33 workflow-specific fixture paths in this foundation pass if doing so requires implementing the workflows themselves.

Do implement the generic fixture engine and fixture type so the later workflow passes can encode all 33 without changing infrastructure.

# 27. Research export

Generalize the current export to the three-workflow model.

The final bundle architecture should support:

```text
manifest.json

participants.csv
workflow_assignments.csv
workflow_runs.csv
derived_measures.csv

survey_responses.csv
facet_scores.csv
familiarity_responses.csv

observations.jsonl
presentation_evidence.jsonl

workflow-codebook.json
action-codebook.json
information-unit-codebook.json
measure-codebook.json

quality-and-exclusion-summary.csv
```

Retain cryptographic manifest checksums.

Never export:

- access codes;
- session cookies;
- Supabase authentication secrets;
- IP addresses.

Remove C03-specific I1/R1 terminology from active final codebooks.

# 28. Admin/cohort changes

Update researcher administration so that:

- cohorts contain exactly the three workflow versions;
- cohort phase is `test` or `study`;
- assignment balancing displays O1–O6 counts;
- Information room-order balancing displays R1–R7 counts;
- Course and Troubleshooting do not show invented condition selectors;
- old C08 consent/debrief gates disappear;
- the admin can preview each active workflow;
- the admin can execute fixtures for each workflow;
- raw events remain immutable;
- researchers may classify/exclude but never rewrite trace history.

# 29. Survey and familiarity

Preserve the existing 20-item GenderMag survey and scoring implementation.

Retain:

- raw 1–9 responses;
- published reverse scoring;
- five separate facet sums;
- no overall GenderMag score.

If the existing cohort-lock median classification system is retained, keep it clearly separate from workflow execution.

Do not let participant deletion silently alter previously exported classification revisions without the existing revision/relock safeguards.

Retain the familiarity inventory as non-workflow study data.

# 30. README and requirements

Rewrite the project README and application requirements so they no longer claim:

- six workflows;
- C03 as the production workflow;
- C04/C08/C18/C19/C20 as blocked workflows;
- test/pilot/confirmatory phases;
- six-workflow Williams design;
- C08 debrief gating;
- C03 I1/R1 as the active research measurement model.

The README should state that the current application is a human-study instrument for three frozen workflows and that the shared workflow core is deliberately compatible with a later separate agent harness but does not execute LLMs.

# 31. Security and privacy

Preserve the current security/privacy model.

Do not weaken:

- server-only Supabase credentials;
- participant/admin route separation;
- origin/CSRF protection;
- hashed high-entropy study codes;
- HTTP-only secure cookies;
- no participant PII;
- append-only raw research data;
- hard withdrawal deletion;
- production log redaction;
- TLS;
- RLS/restrictions preventing anonymous research-table access.

# 32. Testing required in this pass

Add or update automated tests for the new foundation.

At minimum test:

1. only the three active WorkflowIds can be assigned to new study cohorts;
2. all six O1–O6 sequences contain every workflow exactly once;
3. across O1–O6 each workflow appears equally in every serial position;
4. Information R1–R7 balancing can be allocated;
5. Course/Troubleshooting reject invented variant payloads where appropriate;
6. the workflow registry rejects legacy C03 as an active participant workflow;
7. generic API dispatches to the correct workflow module;
8. a stale source presentation is rejected;
9. an unavailable action is rejected;
10. duplicate idempotent submission does not create a second semantic observation;
11. wrong-tab/session interruption creates technical invalidity, not abandonment;
12. hidden information cannot appear in the canonical presentation exposure list;
13. `not_applicable` and zero are distinct derived-value statuses;
14. a presentation receipt is required before substantive action;
15. an accepted action links to its representation evidence;
16. workflow observations have strict monotonic sequence numbers;
17. preview/test data cannot enter study exports;
18. legacy C03 data cannot enter the new active study export;
19. study withdrawal is not workflow abandonment;
20. the generic fixture engine can execute a synthetic fixture independent of C03.

Keep existing working C03 tests temporarily while extracting infrastructure, then move them with the legacy implementation.

Run the repository's existing:

- typecheck;
- lint;
- Vitest suite;
- relevant Playwright tests;
- database migration checks.

Do not leave the repository with failing pre-existing tests unless the test explicitly encodes a superseded research rule; in that case replace the test with the new rule rather than simply deleting coverage.

# 33. Explicit non-goals for this pass

Do NOT:

- implement the full Course / Configuration workflow;
- implement the full Information / Decision workflow;
- implement the full Troubleshooting / Recovery workflow;
- implement LLM execution;
- call OpenAI APIs;
- implement profile-conditioning prompts;
- infer facets from behavior;
- implement statistical analysis;
- add a generalized workflow builder;
- invent additional workflow conditions;
- change frozen task wording;
- change frozen room/file/board content;
- add convenience shortcuts not in the frozen interactions;
- use old C03 measures as substitutes for the new frozen observation schema.

# 34. Required final repository state

When this pass is complete, I expect:

```text
1. The application still runs.
2. Participant authentication/consent/practice/survey/export infrastructure still works.
3. The database has migrated to the three-workflow/test-study model.
4. The old C03 research workflow is no longer active.
5. A generic workflow registry and engine exist.
6. Generic API routes operate through the registry.
7. Canonical presentations and presentation receipts form the representation-evidence contract.
8. Canonical ObservationRecord logging exists.
9. Shared exposure/action/ending/quality types exist.
10. Participant workflow sequencing uses O1–O6.
11. Information room-order assignment supports R1–R7.
12. Generic admin preview infrastructure exists.
13. Generic fixture infrastructure exists.
14. The three new workflow directories/scaffolds exist.
15. No workflow-specific design has been invented beyond the frozen documents.
16. README/application requirements describe the current three-workflow study.
17. Typecheck, relevant unit tests, and integration tests pass.
```

# 35. How to report completion

After implementing, give me:

1. a concise architecture summary;
2. every created file;
3. every materially modified file;
4. every database migration;
5. which C03 code was extracted, retained as legacy, or deleted;
6. test results;
7. any remaining blockers before implementing `course_configuration`;
8. any place where the current repository forced a deviation from this prompt.

Do not claim completion if the implementation merely adds types or documentation while participant/session/API/database paths still depend on C03.