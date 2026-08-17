# Three-Workflow Human Study Application Requirements

**Status:** Implemented three-workflow application contract
**Application scope:** Pseudonymous human study administration and collection only
**Active workflows:** Course / Configuration, Information / Decision, Troubleshooting / Recovery

## 1. Boundary and authority

The application collects reconstructable human semantic interaction traces. It does not call LLM APIs, execute agents, construct model prompts, send participant profiles to models, infer GenderMag facets from workflow behavior, or compute human–LLM fidelity.

The three frozen exact interaction specifications are authoritative for actor-visible workflow behavior. The frozen three-workflow observation/coding specification is authoritative for observation, exposure, coding, measures, ending/quality semantics, and conformance fixtures. This document specifies the application layer that implements those authorities.

The shared foundation and all three frozen workflow modules are implemented. Each active module is `conformance_ready` and includes its complete participant interaction, canonical observation/exposure contract, derivations, and frozen reference fixtures.

## 2. Study phases and readiness

The only phases are:

- `test`: developer tests, admin previews, fixture execution, E2E runs, and internal dry runs;
- `study`: the actual 20–25 participant human study.

Each registry entry declares `scaffold` or `conformance_ready`. A study cohort cannot activate or issue participant codes unless all three selected versions are registered and conformance-ready. Human and administrative action/time limits are represented as nullable configuration and are disabled by default.

## 3. Participant protocol

The ordered participant protocol is:

1. desktop Chrome/Edge browser and 1280 × 800 viewport gate;
2. high-entropy pseudonymous study code;
3. approved, versioned consent;
4. unmeasured neutral practice;
5. all three assigned workflows;
6. 20-response GenderMag Facet Survey when native;
7. familiarity inventory;
8. completion reference.

Practice teaches only opening a task card, typing a supplied label, selecting a supplied value, continuing, scrolling, using Back, cancelling `Cannot complete`, and finishing. It teaches no workflow-specific information, configuration, comparison, recovery, verification, reservation, export, or help behavior. Only completion readiness is persisted.

Withdrawal is a separate confirmed study action. It deactivates the participant and closes an active run as withdrawn without recording workflow abandonment. Approved hard deletion removes all participant-linked records and leaves only a non-linkable audit count/action.

## 4. Assignment

Every participant receives exactly one immutable sequence from O1–O6, the six complete permutations of the three workflows. The server selects a least-used sequence within the cohort and randomly breaks ties.

Information / Decision independently receives exactly one least-used R1–R7 cyclic room-order variant. The assigned order persists wherever room cards will be listed. Course / Configuration and Troubleshooting / Recovery accept only `{}` and reject invented conditions.

Workflow ID, ordinal, sequence, workflow version, and condition variant become immutable when the code is issued. The database migration adds an update trigger enforcing this rule.

## 5. Canonical workflow modules

`src/workflows/core/types.ts` defines the shared contract. Each explicit workflow module provides:

- versioned metadata and readiness;
- observation and measure manifests;
- initial state and canonical presentation;
- available semantic actions;
- deterministic transition logic;
- current goal and commitment status;
- atomic code and measure derivation;
- trace validation;
- reference fixtures.

Core logic has no Drizzle, PostgreSQL, Supabase, cookie, session, or HTTP dependency. It is the future parity boundary for both the human renderer and a separate agent harness. It is not a workflow DSL, no-code builder, or database-defined state machine.

## 6. Presentation and representation evidence

A canonical presentation contains workflow/schema/representation versions, state ID and parameters, condition, display order, currently exposed information IDs, complete action descriptors, and an actor-visible view model.

Substantive controls remain disabled until the client reports a receipt containing the presentation ID, rendered semantic information/action IDs, viewport dimensions, client monotonic timestamp, and tab nonce. The server compares the receipt with the immutable canonical presentation. A mismatch produces technical invalidity.

Every accepted substantive action links to `human:{presentationId}:{receiptId}` representation evidence, identifying the server presentation and accepted human render receipt immediately preceding the action.

## 7. Canonical observations and exposure

One canonical observation reconstructs:

```text
state before → exposed information + available actions
→ accepted semantic actor action → deterministic system events → state after
```

Initial presentation, administrative stopping, and technical invalidation may have a null actor action. Observation indexes are strict and run-local. Raw observations and immutable presentations are authoritative; materialized run state and measures are reproducible caches.

Exposure means represented in the current canonical presentation. The shared engine can derive first/last exposure index, exposure count, current/previous status, and new/repeated exposure. Exposure does not imply attention, reading, comprehension, or memory.

Action families and system-event families are the frozen shared vocabularies in `src/workflows/core/types.ts`. Workflow-specific details remain in IDs, targets, before/after values, and payloads.

## 8. Endings, quality, and derived values

Ending statuses are successful finish, incomplete finish, explicit abandonment, administrative action limit, human time limit, and technical-invalid ending. Quality is independently valid, missing critical evidence, or technical invalid.

Study withdrawal and infrastructure/session failure are not behavioral abandonment. A wrong/missing active-run tab nonce creates `technical_invalid` quality with reason `session_interruption`. Same-tab reload restores the last committed state. Network retries use idempotency keys; same-payload duplicates return the stored response, while conflicting reuse is rejected.

Derived values use `valid`, `not_applicable`, `censored`, `technical_invalid`, or `missing`. Valid values may be `0`, `false`, or `"no"`; none is interchangeable with another status.

## 9. Server execution and security

The generic server layer authenticates the participant, locks the active run, checks workflow/run/tab/source-presentation/receipt/idempotency/action/target validity, executes the module, appends one ordered observation, updates materialized state, persists the next presentation, derives terminal values, and commits transactionally.

Participant clients never write directly to the database. PostgreSQL study tables have RLS enabled and public/`authenticated` Data API access revoked. Supabase service/database credentials remain server-only. Mutating routes validate same-origin requests; sessions use signed HTTP-only, Secure-in-production, SameSite cookies. Production requires TLS. Access codes use at least 128 bits of entropy and keyed hashing. The application requests no participant PII and stores no IP address as research data.

## 10. Administration and export

Generic admin previews at `/admin/preview/[workflowId]` execute the active pure workflow module locally and display module/version/readiness, condition, state, presentation exposure/actions, goal status, observations, atomic codes, and derived measures without writing study data.

`/admin/fixtures` executes the synthetic engine check plus all active frozen workflow fixture suites and links to `/admin/fixtures/[workflowId]` for per-fixture results. The active suites contain 31 frozen fixtures: 10 Course, 11 Information / Decision, and 10 Troubleshooting / Recovery.

Exports are scoped explicitly to `study` or `test`; phases cannot cross scopes. Active exports reject unknown workflow IDs. Bundles include the manifest, participant/assignment/run/measure/survey/facet/familiarity CSVs, observation and presentation-evidence JSONL, four codebooks, and quality/exclusion summary. The manifest records application, workflow, observation-schema, derivation, consent, export versions/times, and SHA-256 checksums. Credentials, cookies, secrets, IP addresses, and participant PII are excluded.

## 11. Survey and familiarity

The existing validated survey computation is retained: 20 integer responses from 1–9, fixed reverse scoring, and five separate facet sums with no overall score. Native and external survey paths use the same scoring functions. Cohort-relative medians may remain derived metadata but never control workflow assignment, content, state, actions, feedback, or success.

Familiarity responses remain separate post-study control/competing-explanation data and do not alter workflow execution. Participant wording must be source-verified before a production collection surface is activated.

## 12. Database migration and data preservation

The active schema stores test/study cohort status and versions, participant progress, immutable assignments, run goal/commitment/ending/quality state, immutable presentations and receipts, ordered observations, idempotent action results, derived values, survey/facet/familiarity records, transfer manifests, and researcher audit actions.

Migration `0002_three_workflow_foundation.sql` is intentionally not a compatibility migration. Because this checkout has no configured live database, it cannot classify existing rows. The migration therefore aborts if participant-linked legacy rows exist. A researcher must archive/export and explicitly clear those rows before the clean active schema is applied. Empty cohort metadata can be mapped safely; no participant research record is silently reinterpreted or destroyed.

## 13. Verification gates

The application test suite verifies:

- the exact three-workflow universe and rejecting unknown/obsolete IDs;
- O1–O6 completeness, position balance, least-used allocation, and immutability;
- R1–R7 validity/allocation and empty-condition enforcement;
- receipt, stale/disabled/missing/wrong-target action checks and evidence linkage;
- idempotent replay/conflict, observation order, terminal rejection, and session quality;
- exposure, ending, quality, and derived-value distinctions;
- test/study export separation and active workflow filtering;
- 20-response survey scoring;
- synthetic fixture state, exposure, ending, and quality checks;
- generic preview/fixture browser accessibility;
- complete Course / Configuration, Information / Decision, and Troubleshooting / Recovery state/transition invariants;
- the frozen workflow reference traces and their expected observation/coding outputs.

Production study activation additionally requires approved consent, source-verified participant survey/familiarity wording, migration application, configured services, and successful end-to-end export restoration. The workflow implementation gate itself is satisfied by the three conformance-ready modules.
