# Human Workflow Study Web Application — Requirements

**Status:** Application-level source of truth for implementation  
**Research authority:** [Persona Perception Filtering Working Document](../01-foundations/persona-perception-filtering-working-document.md) and [Exact Workflow Specifications](../02-workflow-design/exact-workflow-specifications.md)  
**First production-ready workflow:** C03  
**Application scope:** Human study administration and collection only

## 1. Purpose and boundaries

The application administers six controlled web-usability workflows to pseudonymous human participants and records reconstructable semantic interaction traces. It does not infer GenderMag facets from behavior. Human facet values come from the validated GenderMag Facet Survey, administered natively after the workflows or imported from a separate earlier screening cohort.

The application must support later human–LLM comparison by preserving workflow version, condition, presented semantic state, available actions, accepted actions, exposures, state effects, endings, and derived behavioral measures. It does **not** generate LLM data, call model APIs, create LLM prompts, encode facet profiles for models, or decide the later agent representation.

This is one research instrument, not a reusable study platform. It has:

- one Next.js application;
- one researcher role;
- three fixed phases: `test`, `pilot`, and `confirmatory`;
- six fixed workflow IDs: C03, C04, C08, C18, C19, and C20; and
- explicit source-code workflow modules rather than a workflow builder.

Out of scope are multi-tenancy, participant accounts, demographics, stimulated recall, mobile/tablet layouts, general analytics, arbitrary questionnaires, background job orchestration, and LLM execution.

## 2. Implementation readiness

| Workflow | Purpose | Implementation status |
|---|---|---|
| C03 | Plan selection; information processing and technology-risk candidates | Ready: exact interaction, observation/coding schema, derived measures, and reference traces are frozen |
| C04 | Multi-step form and standardized difficulty | Blocked until its individual exact interaction, observation, derivation, and trace documents are complete |
| C08 | Enrollment and optional exploratory activity | Blocked on individual specification and ethics gate for ambiguous-purpose condition |
| C18 | Notification/preference configuration | Blocked until individual specification is complete |
| C19 | Recoverable upload/processing failure | Blocked until individual specification is complete |
| C20 | Help-center/support resolution | Blocked until individual specification is complete |

No blocked workflow may be approximated from the portfolio-level description. Each must complete the same workflow methodology used for C03 before implementation.

## 3. Roles and entry points

### 3.1 Participant

A participant uses a high-entropy issued study code. The code is a credential and never appears in exported research data. A separate pseudonymous participant reference appears in imports, exports, and the completion screen.

The participant can:

- enter or resume an authorized session;
- review and accept the active consent version;
- complete practice and assigned workflows;
- complete the native survey and familiarity inventory when applicable;
- review the required C08 debrief;
- withdraw from the study; and
- receive a non-secret completion reference.

### 3.2 Researcher

One allowlisted researcher authenticates through Supabase Auth. The researcher can:

- create and lock cohorts;
- activate approved consent/debrief versions;
- issue and revoke participant codes;
- inspect progress and run dispositions;
- import external survey responses;
- preview C03 with controlled variants and a trace overlay;
- execute reference fixtures;
- export a versioned data bundle; and
- hard-delete participant-linked data after a withdrawal request.

Raw semantic events are append-only. The researcher may classify or exclude a run but cannot edit its events.

## 4. Participant protocol

### 4.1 Browser gate

Production sessions require current desktop Chrome or Edge and a viewport of at least `1280 × 800` CSS pixels. The app records browser family/version, viewport, device-pixel ratio, and representation version but does not store IP addresses. An unsupported browser or viewport is blocked before consent or workflow exposure.

### 4.2 Standard sequence

For a native-survey cohort:

1. browser check;
2. study-code entry;
3. consent;
4. neutral practice;
5. six workflows in the assigned Williams order;
6. 20-item GenderMag Facet Survey;
7. post-study familiarity inventory;
8. C08 debrief when required; and
9. completion reference.

For an external-survey cohort, valid imported responses must exist before the study code is activated. The native survey step is skipped. Survey mode is fixed for the entire cohort.

### 4.3 Neutral practice

Practice is unmeasured and structurally distinct from the evaluation workflows. Its fixed task is:

> Enter `RIVER` as the practice label, select `Weekly`, scroll to Continue, review the values, use Back once, and then finish practice.

The practice flow contains:

1. a brief and Begin;
2. a simple text field, one select control, task-card toggle, and Continue below the initial viewport;
3. a review page with Back;
4. a safe `Cannot complete` confirmation that must be opened and cancelled; and
5. `Finish practice` after the required interactions occur.

It contains no comparison table, guided route, optional feature, error, recovery, help branch, scoring, or research measurement opportunity. Only practice completion is retained in the research database.

### 4.4 Workflow isolation and checkpoints

Each workflow starts from a clean fictional product state and has its own version and assigned condition. Between workflows, the application writes a durable checkpoint. Participants cannot revisit completed or invalidated workflows.

Same-tab reload is identified with a tab nonce held in `sessionStorage` and restores the last committed state. Reload/restoration is logged and must not duplicate actions or exposures. A new tab, reopened browser, or missing/mismatched tab nonce while a run is active invalidates that partial run as `session_interruption`; the participant continues with the next workflow and never repeats the exposed workflow.

Network retries use action idempotency keys. A repeated request returns the stored result and creates no new semantic action.

### 4.5 Withdrawal

`Withdraw from study` is separate from workflow-level `Cannot complete`. Withdrawal requires confirmation, stops all further collection, invalidates any active run without recoding it as abandonment, and marks the participant for researcher review. The admin may hard-delete every participant-linked row. Deletion records retain only a non-linkable administrative count and timestamp.

## 5. Cohorts, assignments, and survey classifications

Each cohort has one phase, survey mode, consent version, optional debrief version, workflow versions, and status: `draft`, `active`, or `locked`.

- Test, pilot, and confirmatory balancing are independent.
- A participant receives one of the six fixed Williams sequences from the least-used sequence count in the cohort; random choice breaks ties.
- Within-workflow variants use the least-used complete valid variant combination; random choice breaks ties.
- Assignments become immutable when a participant code is issued.
- C08 ambiguous-purpose pilot/confirmatory assignments are prohibited until an approved consent and debrief version is active.
- Locking rejects new codes, imports, and response changes.

The native and external survey paths both produce the same 20 integer responses (`1..9`). The application applies the published reverse scoring and stores five separate sums. It never creates an overall score.

When a cohort is locked, the application computes the median of every facet from all valid survey records in that cohort. Values below and above the median receive the appropriate endpoint classification; exact matches receive `at_median`. A post-lock deletion invalidates the classification revision and requires an explicit re-lock/recalculation before export is final.

## 6. Workflow-module contract

Every workflow is a source-code module implementing a small typed contract:

```ts
interface WorkflowModule<State, Action> {
  metadata: WorkflowMetadata;
  observationManifest: ObservationManifest;
  createInitialState(context: RunContext): State;
  createPresentation(state: State, context: RunContext): Presentation;
  getAvailableActions(state: State, context: RunContext): ActionDescriptor[];
  transition(input: TransitionInput<State, Action>): TransitionResult<State>;
  deriveMeasures(trace: SemanticRecord[]): DerivedMeasure[];
  validateTrace(trace: SemanticRecord[]): TraceValidation;
  referenceFixtures: ReferenceFixture[];
}
```

The contract is only a consistency boundary. It is not a plug-in framework, runtime workflow language, or database-defined state machine.

### 6.1 Presentation

A presentation contains:

- unique presentation ID;
- workflow, schema, and representation versions;
- complete semantic state;
- condition and actual display order;
- visible semantic content IDs;
- enabled semantic action IDs and targets; and
- actor-visible view model.

The client sends a completed-presentation receipt only after rendering. It contains the semantic content actually visible, complete available controls, viewport, and client monotonic time. Substantive controls remain disabled until the server accepts the receipt.

### 6.2 Semantic action

An action contains a stable action ID, target where applicable, source presentation ID, idempotency key, tab nonce, and descriptive client time. The server rejects stale, unavailable, wrong-target, duplicate-with-conflicting-payload, terminal, or wrong-tab actions.

### 6.3 Transition and records

Transitions are server-authoritative and transactional. One accepted action produces an ordered transition result containing the accepted action, required effects or boundary, next state, and next presentation or ending. Every record receives a strict run-local sequence. Server sequence is authoritative; human timestamps are descriptive.

### 6.4 Observation specification

Every module must explicitly enumerate:

- state and condition registries;
- information and auxiliary content IDs;
- valid available-action sets;
- completed-presentation rules;
- exposure-start rules;
- measurement opportunities and boundaries;
- accepted actions and state effects;
- endings, administrative stopping, and invalidity;
- atomic coding rules;
- derived formulas and status precedence; and
- valid and invalid reference traces.

Exposure records presentation, not attention, reading, or comprehension.

## 7. Server execution and persistence

Participant clients never write directly to Supabase. Next.js server routes authenticate the participant session, validate Zod inputs, execute the workflow module, and commit through Drizzle in PostgreSQL.

One transaction must:

1. lock the current run;
2. validate participant, tab, presentation, action availability, and idempotency;
3. allocate sequence numbers;
4. append action/effect/boundary records;
5. update the materialized current state;
6. append or prepare the next presentation; and
7. close and derive the run when terminal.

Raw records are authoritative. Materialized run state and derived measures are reproducible caches with explicit versions.

## 8. Data model

The relational model contains:

- `study_configs` and versioned `study_documents`;
- `cohorts`;
- `participants` and hashed `participant_access_codes`;
- `participant_sessions`, consent, practice, withdrawal, and completion records;
- immutable `workflow_assignments`;
- `workflow_runs` with current state and disposition;
- append-only `workflow_events` with JSONB payloads;
- `derived_measures` with value/status/numerator/denominator/evidence/version;
- `survey_responses`, `facet_scores`, and classification revisions;
- `familiarity_responses`;
- survey import/export audit records; and
- researcher audit records.

Participant access codes are generated with at least 128 bits of entropy and stored as keyed hashes. The participant cookie is HTTP-only, Secure in production, SameSite=Lax, signed, and revocable. Research exports use participant references, never access credentials.

## 9. Research administration

The admin UI provides cohort status, balancing counts, participant progress, run dispositions, exclusion markers, survey completeness, and version coverage. It does not perform inferential statistics.

### 9.1 C03 preview

The admin can choose route-position and plan-order variants, reset the workflow, and view a debug panel containing current state, visible content IDs, available actions, sequence records, cutoff status, provisional selection, and current derived values. Preview events remain isolated from research data.

Test-phase participant codes exercise the real consent/session/persistence path and remain excluded from pilot and confirmatory exports by default.

### 9.2 External survey import

CSV import requires `participant_reference` and the 20 fixed item columns. The app validates headers, integer ranges, duplicates, cohort membership, survey mode, and existing responses. It shows a dry validation result and commits the entire valid file atomically. The application computes sums; imported scores are not trusted.

### 9.3 Export

One ZIP export contains:

- `manifest.json` with cohort, phase, export time, application/workflow/schema/derivation/document versions, and file checksums;
- flat CSV files for participants, assignments, runs, measures, surveys, scores, familiarity, and dispositions;
- complete ordered semantic traces as JSONL;
- condition and event codebooks; and
- exclusion and deletion-accounting summaries.

It excludes access codes, cookies, authentication data, and IP addresses.

## 10. C03 requirements

C03 implementation must ultimately follow [C03 Exact Interaction Specification](../03-workflows/c03/c03-exact-interaction-specification.md) plus the observation schema and reference suite regenerated after all workflow specifications are complete. The current [prior observation schema](../03-workflows/c03/deferred-prior-artifacts/c03-observation-schema.md) and [prior reference suite](../03-workflows/c03/deferred-prior-artifacts/c03-reference-trace-suite.md) are retained for history only and must not drive the redesigned implementation.

The first S1 presentation has requirements and PlanGuide explanation collapsed and simultaneously exposes both named routes, the explanation control, four plan-detail actions, and four plan-choice actions. The module preserves fixed plan data, RP-A/RP-B, PO-1–PO-4, all states S0–S4/ST, all legal actions, reversible provisional choice, irreversible confirmation, neutral endings, reload semantics, exposure continuity, I1/R1 measures, task outcomes, action distributions, and ordered sequences.

No correctness feedback is shown. Human time and action limits remain nullable and disabled until calibrated.

## 11. Security and privacy

- TLS is required in production.
- Supabase service credentials remain server-only.
- Participant and admin routes are separated and origin/CSRF checked.
- No participant PII is requested.
- Logs must not print access codes, survey answers, or event payloads in production.
- Database migrations enable row-level restrictions so anonymous clients cannot read study tables.
- Consent/debrief text is versioned and immutable once used.
- Production collection cannot start with placeholder documents or survey wording.

## 12. Acceptance gates

C03 is ready for researcher testing when:

1. all legal transitions and availability rules pass;
2. all valid and invalid reference fixtures reproduce their predetermined results;
3. duplicate/stale/wrong-tab requests cannot create behavioral events;
4. preview and persisted test-code runs yield the same semantic trace for the same path;
5. all RP/PO conditions render correctly;
6. first-S1 visibility and keyboard/focus behavior pass at the minimum viewport;
7. exported trace data independently reproduce stored measures; and
8. no participant-visible debug or scoring information is present.

Pilot collection additionally requires approved consent, survey, familiarity, and any C08 debrief text plus successful end-to-end export restoration.
