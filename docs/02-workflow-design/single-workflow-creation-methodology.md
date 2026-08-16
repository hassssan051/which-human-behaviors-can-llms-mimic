# Methodology for Creating a Single Research Workflow

**Documentation area:** Reusable workflow methodology  

## Overall purpose

Each workflow creates a controlled web interaction in which humans and facet-conditioned LLMs receive equivalent opportunities. Their observable behavior can then be compared.

The workflow does **not** measure or assign GenderMag facet values. Human facet values come independently from the validated GenderMag Facet Survey; workflow behavior is an outcome.

## Methodology

| Step | What we do | Why it is necessary | Assessment |
|---|---|---|---|
| 1. Fix the research role | State which facet-related behavior the workflow may elicit, the proposed mechanism, and the major confounds. | Prevents designing a realistic task that does not answer the research question. | Essential |
| 2. Define the task and objective | Specify the scenario, supplied information, correct outcome, and completion rule. | Gives humans and LLMs the same unambiguous usability problem. | Essential |
| 3. Design measurement opportunities | Create meaningful alternative actions through which the proposed behavior could appear, and define when each opportunity starts and ends. | A construct cannot be studied unless the interface actually permits distinguishable responses. | Essential |
| 4. Specify the exact interaction | Define every visible state, control, action, transition, reversal, ending, exposure rule, and counterbalanced variant. | Removes ambiguity about what actors can experience and do and makes implementation reproducible. | Essential |
| 5. Establish human–LLM equivalence | Ensure both actor types receive the same task-relevant information and semantic actions. | Otherwise, behavioral differences could result from different interfaces rather than facet conditioning. | Essential |
| 6. Run one bounded adversarial review | Test research alignment, path completeness, neutrality, observability, parity, and contradictions; then allow one correction-verification pass. | Finds material design defects before the workflow is frozen. | Essential, but previously overused. Further open-ended reviews create unnecessary scope expansion. |
| 7. Create the raw observation catalogue | Enumerate what must be recorded: presentations, available actions, exposures, accepted actions, state changes, measurement opportunities, outcomes, and endings. | Ensures every intended behavior can be reconstructed from the trace. | Essential |
| 8. Define exact coding rules | Specify how every raw fact becomes an atomic value, including `yes`, `no`, zero, not applicable, censored, and invalid cases. | Makes human and LLM traces consistently and reproducibly codable. | Essential |
| 9. Define derived measures | Convert coded facts into measures such as information coverage, route choice, switching, or backtracking, with exact eligibility rules and denominators. | Produces the variables eventually compared between facet-matched humans and LLMs. | Essential |
| 10. Create reference traces | Write representative action paths and predetermine their expected observations, codes, and derived values. | Tests whether the interaction, logging, coding, and formulas agree before data collection. | Essential |
| 11. Build and conformance-test the prototype | Implement the workflow and verify it against the interaction specification and reference traces. | A correct specification does not guarantee a correct experimental implementation. | Essential before piloting |
| 12. Pilot empirically | Check usability, behavioral variation, route viability where relevant, participant burden, confounds, and survey-linked facet associations. | Determines whether candidate indicators work empirically; a specification alone cannot validate them. | Essential before the confirmatory study |

## Scope and redundancy controls

- The literature review, candidate-task generation, and portfolio selection are study-level stages. Do not repeat them for every workflow.
- The portfolio-level specification defines the research requirements; the individual interaction specification implements them. Do not duplicate both documents in full.
- Raw observations and coding rules are distinct conceptual stages but may be sections of one observation-schema document.
- A specialized pilot, such as C03 route balancing, is required only when a particular interpretation depends on it.
- Limit adversarial review to one full pass and one correction-verification pass. Reopen a frozen interaction only for a material defect or relevant empirical result.
- Statistical models, database architecture, pixel-level visual design, and general infrastructure-failure handling do not belong in the workflow interaction specification.

## Minimal sequence

**Research role → task and measurement opportunities → exact interaction → bounded review → raw observations → coding rules → derived measures → reference traces → prototype conformance → empirical validation.**

## Current project position

C03 has a finalized redesigned exact interaction specification. Its earlier observation schema and reference traces are deferred historical artifacts because they predate that redesign. The next stage is to complete exact interaction specifications for C04, C08, C18, C19, and C20, followed by one harmonized observation-schema pass across all six workflows.
