# Three-Workflow Human Study

Next.js application for collecting pseudonymous human interaction traces across three frozen research workflows:

- `course_configuration`
- `information_decision`
- `troubleshooting_recovery`

This repository is the human data-collection application only. It does not call LLM APIs, construct prompts, execute agents, infer participant facets from behavior, or calculate behavioral fidelity.

## Current implementation state

The shared foundation and all three frozen workflow implementations are complete. Each module is marked `conformance_ready` and includes its full state machine, canonical presentation/exposure contract, human renderer, frozen atomic codes and derived measures, and reference-trace suite. `study` activation therefore proceeds through the existing consent/instrument/environment gates rather than an implementation scaffold gate.

## Study design

The application has exactly two phases: `test` and `study`. Every participant receives all three workflows in one of the six fixed balanced three-workflow order sequences, O1–O6. Information / Decision also receives one of the seven frozen cyclic room orders, R1–R7. Both allocations select a least-used variant within the cohort and randomly break ties. Course / Configuration and Troubleshooting / Recovery always store an empty condition object.

The participant sequence is:

```text
browser gate → study code → consent → neutral practice
→ workflow 1 → workflow 2 → workflow 3
→ familiarity inventory → completion
```

GenderMag is administered externally through Google Forms using the existing participant/study identifier as the join key. The application does not collect, display, score, or store GenderMag responses; familiarity responses never alter workflow behavior.

## Architecture

`src/workflows/core` defines the canonical workflow contract, presentation representation, semantic action and system-event vocabularies, observations, exposure semantics, endings, measure statuses, registry, representation evidence, and generic fixture engine. The three explicit TypeScript modules live beside it under `src/workflows/course-configuration`, `src/workflows/information-decision`, and `src/workflows/troubleshooting-recovery`.

Workflow modules are pure research logic. Database transactions, participant authorization, tab nonces, idempotency, persistence, and HTTP handling remain in the server execution layer. Participant workflow and API routes are generic and resolve modules through the exact three-entry registry.

For a human action, the server requires an accepted presentation receipt, verifies the source presentation and semantic descriptor, links the action to a stable representation-evidence ID, performs the deterministic transition, appends a strict canonical observation, persists the next immutable presentation, and updates materialized run state in one transaction.

## Data and export

Raw canonical observations and immutable presentation evidence are authoritative. Materialized run state and derived measures are reproducible conveniences. Measure statuses distinguish valid zero/false values from `not_applicable`, `censored`, `technical_invalid`, and `missing`.

Normal study exports accept only `study` cohorts. Test cohorts require the explicit test-export scope. ZIP exports include versioned CSV/JSONL data, workflow/action/information/measure codebooks, quality summaries, and SHA-256 checksums. Credentials, cookies, authentication secrets, IP addresses, and participant PII are excluded.

## Local development

Use Node.js 22 or newer and pnpm 11.

```powershell
pnpm install
pnpm dev
```

The generic previews are at `/admin/preview/course_configuration`, `/admin/preview/information_decision`, and `/admin/preview/troubleshooting_recovery`. The fixture interface is at `/admin/fixtures`.

Collected routes require the values documented in `.env.example` and the migrations in `supabase/migrations`. Migration `0002_three_workflow_foundation.sql` deliberately stops if participant-linked legacy rows exist; archive and explicitly clear those rows before applying the clean-break schema.

## Verification

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

The test suite covers the workflow universe, O1–O6 and R1–R7 balancing, immutable assignment rules, receipt/action validation, idempotency policy, observation ordering, exposure, ending and quality distinctions, measure-value statuses, export separation, survey scoring, synthetic fixture conformance, and the frozen Course, Information/Decision, and Troubleshooting/Recovery reference traces. The active workflow suite contains 31 frozen reference fixtures in total (10 Course, 11 Information/Decision, 10 Troubleshooting/Recovery).

See [docs/README.md](docs/README.md) for research authorities and [the application requirements](docs/05-application/research-web-application-requirements.md) for the implemented contract.
