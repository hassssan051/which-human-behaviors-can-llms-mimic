# Observation Schema: Concise Requirements

**Status:** Authoritative scope for the next stage  
**Source authority:** [Exact Workflow Specifications](../02-workflow-design/exact-workflow-specifications.md), followed by each workflow's exact interaction specification

**Project sequencing decision:** Complete all six exact interaction specifications first; then derive every workflow schema in one harmonized pass so shared events, boundaries, missing-value rules, and human–agent parity are consistent.

**Prerequisite:** Do not finalize a workflow's observation schema until its actor-visible screens, controls, states, parameters, transitions, exposure behavior, and human–agent representation mapping are fixed in an exact interaction specification.

**Sequencing:** Derive a draft schema from the exact interaction specification so prototype logging can be implemented; freeze it after prototype and trace conformance but before empirical pilot data collection. Empirical pilot success determines whether a candidate indicator is retained; it is not a prerequisite for defining the records and derivations needed to run that pilot. Auxiliary randomized instruments require their own administrative and analysis records outside the human–agent behavioral schema.

## Purpose

Translate the workflows into an exhaustive, machine-computable account of **what is observed, how it is coded, and how each measure is derived** for humans and LLM agents. It connects the research design to logging; it is not the database or statistical analysis plan.

## Required contents

For every workflow, define:

1. **Observation catalogue:** every possible state, exposure, available choice, actor action, system event, goal change, and ending, each with a stable identifier.
2. **Observation rule:** exact question, allowed values, eligibility, required event/state evidence, coding rule, and `zero/no` versus `not applicable` versus invalid handling.
3. **Derived-measure rule:** measurement-window start/end, cutoff, numerator, denominator, category precedence, and formula for every candidate indicator and usability outcome.
4. **Trace contract:** required event fields and the canonical semantic-action rules shared by humans and agents.
5. **Parity and quality rules:** checks for equivalent human/agent information and actions, log completeness, and exact replay.
6. **Interpretation metadata:** proposed facet, evidence status, confounds, and candidate/exploratory/pilot-contingent/global status.
7. **Actor-specific stopping rule:** classify `human_time_limit` as human-only administrative censoring in primary human–agent behavioral-fidelity comparisons, not as a task-failure category comparable to an agent ending. Retain the goal/current state and incomplete outcome at censoring for sensitivity and descriptive human-usability reporting. Keep `technical_invalid` outside behavioral endings and exclude it under quality rules.
8. **Technical-attrition rule:** retain the technical-invalid category, reason, and pre-exclusion trace; report its rate by actor type and assigned condition; and never treat infrastructure survival as an unexamined inclusion criterion.
9. **Evidentiary-artifact rule:** retain versioned or otherwise reproducible evidence of the state and task-relevant representation supplied to each actor, and link every accepted action to that represented state. Exact artifact formats, hashes, storage, and model-invocation provenance belong in the study-wide technical protocol.

Questions should be binary only when the observation is genuinely binary. Use `yes/no/not applicable`, categorical, count, proportion, or ordered-sequence values as appropriate; do not force all behavior into binary questions.

## Required outputs

- Shared event/variable dictionary.
- Six exhaustive workflow schemas.
- Derived-measure catalogue linking measures to raw observations.
- Validation rules and test traces covering valid, invalid, premature-ending, recovery, reversal, and non-eligibility paths.

## Boundaries

The schema must not:

- alter the fixed workflows, routes, states, measurement windows, or denominators;
- infer a participant's facet value from behavior;
- treat exposure as attention or comprehension;
- treat clicks, dwell time, or action volume as facet indicators by themselves;
- assign one behavior uniquely to a facet where confounds remain; or
- decide final indicator validity, direction, statistical models, or aggregation metrics before piloting and survey-linked validation.

## Completion gate

The observation schema is complete only when:

1. every possible event and ending has a defined record;
2. every measure is computable without unstated judgment and has explicit eligibility/missing-value rules;
3. every measure traces back to raw events and forward to its research role;
4. humans and agents use the same semantic coding rules;
5. test traces cover every branch and reproduce the expected coded values;
6. actor-specific stopping categories cannot enter a pooled human–agent outcome distribution as if they were equivalent endings;
7. technical exclusions are cause-complete and cannot selectively redefine the analyzed facet-conditioned sample without detection;
8. the represented task state supplied to each actor can be reconstructed well enough to verify semantic human–agent parity.
