# Research Documentation Index

This directory is the single entry point for the study documentation. Application code remains in `src/`, browser tests in `e2e/`, and database migrations in `supabase/`.

## Current workflow-design sequence

1. C03 has a finalized redesigned exact interaction specification.
2. Create exact interaction specifications for the five remaining workflows: C04, C08, C18, C19, and C20.
3. After all six are fixed, create their observation schemas together in one harmonized pass.
4. Regenerate reference traces and align the application only after the corresponding observation schemas are accepted.

The global definitions for all six workflows are in [Exact Workflow Specifications](02-workflow-design/exact-workflow-specifications.md).

## Documentation contents

| Area | Document | What it contains |
|---|---|---|
| Foundations | [Persona Perception Filtering — Working Document](01-foundations/persona-perception-filtering-working-document.md) | Living record of the research question, terminology, construct decisions, survey use, and study-level decisions. |
| Foundations | [GenderMag Behavioral Indicators Literature Review](01-foundations/gendermag-behavioral-indicators-literature-review.md) | Evidence review for the five GenderMag facets, candidate behavioral indicators, operationalizations, limitations, and sources. |
| Workflow design | [Workflow and Behavioral Indicators — Working Document](02-workflow-design/workflow-and-behavioral-indicators-working-document.md) | Running history of workflow requirements, candidate tasks, and indicator-related decisions. |
| Workflow design | [Workflow Task Selection and Facet Mapping](02-workflow-design/workflow-task-selection-and-facet-mapping.md) | Candidate-task screening, acceptance/rejection rationales, facet mapping, and selection of the minimum six-workflow portfolio. |
| Workflow design | [Exact Workflow Specifications](02-workflow-design/exact-workflow-specifications.md) | **Canonical global specification:** shared terminology, research rules, and the global definitions of C03, C04, C08, C18, C19, and C20. |
| Workflow design | [Single-Workflow Creation Methodology](02-workflow-design/single-workflow-creation-methodology.md) | Concise sequence and rationale for taking one workflow from research intention to an implementable specification. |
| Workflow design | [Single-Workflow Conversation Primer](02-workflow-design/single-workflow-conversation-primer.md) | Reusable context prompt, attachment list, authority hierarchy, and staged collaboration process for designing one workflow with another LLM. |
| Workflow design | [Bounded Adversarial Review Prompt](02-workflow-design/bounded-workflow-adversarial-review-prompt.md) | Reusable instructions and stopping conditions for reviewing future exact interaction specifications. |
| Workflow design | [Exact Workflow Specifications — Adversarial Review](02-workflow-design/exact-workflow-specifications-adversarial-review.md) | Historical audit of the global workflow specification and the issues resolved during that review. |
| C03 | [C03 Exact Interaction Specification](03-workflows/c03/c03-exact-interaction-specification.md) | **Canonical C03 specification:** natural project scenario, plan facts, routes, states, transitions, measurement opportunities, and conformance requirements. |
| C03 | [C03 Route-Balance Pilot Brief](03-workflows/c03/c03-route-balance-pilot-brief.md) | Separate randomized pilot for determining whether Compare and PlanGuide are both practically viable before interpreting route choice. |
| C03 — deferred | [Prior C03 Observation Schema](03-workflows/c03/deferred-prior-artifacts/c03-observation-schema.md) | Pre-redesign event, coding, and derivation specification retained only as historical input; it must be rebuilt later. |
| C03 — deferred | [Prior C03 Reference-Trace Suite](03-workflows/c03/deferred-prior-artifacts/c03-reference-trace-suite.md) | Pre-redesign expected traces and validation cases retained only as historical input; it must be regenerated later. |
| Observation | [Observation Schema Requirements](04-observation/observation-schema-requirements.md) | Short authoritative definition of what every later workflow observation schema must specify. |
| Application | [Research Web Application Requirements](05-application/research-web-application-requirements.md) | Study protocol, architecture, data model, security, workflow-module contract, administration, export, and testing requirements. |
| Archive | [Pre-foraging C03 Specification](archive/pre-foraging-c03/c03-exact-interaction-specification.md) | Superseded C03 interaction design retained for decision history. |
| Archive | [Pre-foraging Global Workflow Specification](archive/pre-foraging-c03/exact-workflow-specifications.md) | Superseded global specification retained to preserve the pre-redesign C03 version. |

## Repository map

| Path | Purpose |
|---|---|
| `docs/` | Research, workflow, observation, and application documentation. |
| `src/app/` | Next.js pages and server routes. |
| `src/components/` | Participant, researcher, C03, and shared UI components. |
| `src/workflows/` | Executable workflow state machines, events, fixtures, and derivations. |
| `src/lib/` | Shared application and study infrastructure. |
| `src/db/` | Database access and schema code. |
| `e2e/` | Browser-level tests. |
| `supabase/` | Versioned database migrations. |
