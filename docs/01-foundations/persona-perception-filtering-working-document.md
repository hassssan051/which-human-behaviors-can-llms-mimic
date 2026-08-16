# Persona Perception Filtering — Working Document

**Documentation area:** Research foundations and decisions  

This is the living decision document for the study. It will be updated from our discussion in this conversation. Resolved items remain visible with strikethrough and a concise record of the decision.

## Current research question

> To what extent can LLM agents conditioned on independently measured GenderMag facet profiles reproduce facet-associated human behavior and usability outcomes in web interaction, and which of the five facets are reproduced most faithfully?

The primary target is **facet-conditioned behavioral fidelity**: whether agents reproduce the behavioral distributions and usability outcomes associated with humans who have the same measured facet values. Exact reproduction of a particular person's trajectory is not implied by a five-facet profile; participant-level trajectory similarity is a secondary analysis. The comparison is between behavioral constructs, not model-input modalities. Simplified HTML plus a screenshot is fixed infrastructure rather than an experimental variable.

## Study scope constraints

The study must remain at the intersection of **human behavior** and **web usability testing**. A behavioral construct is eligible only if:

- It manifests through interaction with a web interface, rather than merely being measurable on a webpage.
- It explains meaningful differences in navigation, information use, task execution, errors, recovery, or similar interaction behavior.
- Measuring it can produce findings relevant to evaluating or improving usability.
- It has an established theoretical definition and defensible measurement within HCI, usability, or closely related web-interaction research.
- It can be operationalized through observable interaction traces, ideally alongside an established validated instrument.

General behavioral constructs whose web interface is only a delivery mechanism are outside scope. **Delay discounting is therefore rejected**: it is methodologically measurable online, but its core behavior is intertemporal choice rather than interaction with or usability of the interface.

### Behavioral-construct requirement specification

A candidate construct must satisfy every mandatory requirement:

1. **Established:** It has a stable name and theoretical definition in peer-reviewed HCI, usability, or directly relevant web-interaction literature.
2. **Person-level:** It captures a meaningful way users differ, rather than an interface property, temporary experimental condition, demographic category, or usability outcome.
3. **Interaction-manifested:** Prior work connects it to observable web-interaction behavior such as navigation, information acquisition, errors, recovery, help use, or task execution.
4. **Usability-relevant:** The resulting differences can inform diagnosis, comparison, or improvement of interface usability.
5. **Measurable:** It has an established instrument or reproducible measurement procedure, plus defensible behavioral indicators; we must not infer it from one convenient trace.
6. **Validatable here:** Human measurements can be checked for reliability, convergent/discriminant validity, and consistency across more than one task.
7. **Simulatable without leakage:** It can be measured on calibration tasks and evaluated from the same indicators on held-out web tasks without giving the agent the target behavior.
8. **Distinct and feasible:** It is sufficiently different from the other selected constructs and can be elicited within the study's participant, task, and interface budget.

Preference should be given to constructs with validated behavioral measures, multiple observable indicators, replicated web-task evidence, and clear implications for usability practice.

### Selected behavioral constructs — GenderMag facets

The study will use all five GenderMag facets, with their established definitions and boundaries, as its behavioral constructs:

1. **Computer self-efficacy:** confidence in one's ability to succeed at unfamiliar computing tasks; lower self-efficacy is associated with self-blame and possible disengagement after difficulty, whereas higher self-efficacy is associated with continued attempts and attributing problems to the technology.
2. **Motivations:** using technology as a means to accomplish the task at hand versus also being motivated by technology and its features for their own sake.
3. **Technology-learning style (process-oriented–tinkering):** preferring explicit guidance and an ordered process versus learning through experimentation with features.
4. **Information-processing style (comprehensive–selective):** gathering and considering a relatively complete body of relevant information before acting versus pursuing the first promising option and backtracking if necessary.
5. **Attitude toward technological risk (risk-averse–risk-tolerant):** preferring familiar, predictable actions versus accepting uncertainty while exploring unfamiliar features.

GenderMag is the theoretical and measurement foundation for these constructs. Gender is not used to assign a participant's values, and participants are not assigned a single complete Abi, Pat, or Tim persona; each participant receives a separately measured value for every facet.

### Paper-ready justification for using the facets

> We adopt GenderMag's five facets—computer self-efficacy, motivations, learning style, information-processing style, and attitude toward technological risk—as the behavioral constructs in this study. GenderMag originally operationalizes these evidence-based technology problem-solving styles through faceted personas and a cognitive walkthrough for identifying inclusivity-related usability barriers, while its validated Facet Survey measures each individual's values on the five facets relative to a peer population. We do not redefine the facets or assume that GenderMag validates LLM simulation. Instead, we use the established constructs and survey as an independent, theory-grounded representation of user differences and test whether LLM agents conditioned on those measured profiles reproduce human behavior on matched web-usability tasks. This use is appropriate because the facets were developed to explain differences in how people interact with technology, and prior GenderMag research has related survey-measured facet values to observed task difficulties and in-situ problem-solving behavior. Measuring the profile independently of the evaluation behavior also avoids circularly defining a construct from the same behavior used to judge the agent.

### Human facet measurement decision

Participants will complete the validated GenderMag Facet Survey, adapted only by replacing its `<insert type of technology>` placeholder with the study's declared technology domain. The published scoring procedure will produce five separate facet sums and peer-relative facet classifications per participant. Raw item responses and facet sums will be retained; binary Abi-like/Tim-like labels may be used for preregistered group comparisons, but the five facets will not be collapsed into one persona label. Any ranks or standardized scores will be supplementary derived variables. To minimize priming, the survey should normally follow the workflow tasks; if it is required to recruit a facet-diverse sample, it should instead be administered during an earlier screening session rather than immediately before the tasks.

The survey is an independent construct measure. Interaction logs and optional think-aloud data will be collected separately as outcomes to be explained or reproduced. They will not be used to assign facet values in the primary analysis, because doing so would make the human labels and the human–LLM evaluation criterion circular. Any behavior-based facet inference will be a separate, explicitly trained and held-out secondary analysis.

#### Exact survey format and scoring retained for the study

- The instrument has 14 numbered questions, with seven sub-items under Question 1, for **20 rated statements** in total.
- Every statement uses the published nine-point scale from completely disagree to completely agree.
- Self-efficacy uses Questions 1a–1g and 2; motivations use Questions 3–5; learning style uses Questions 6–8; information processing uses Questions 9–11; and risk uses Questions 12–14.
- Responses to Questions 2 and 9–13 are reverse-scored using `10 − response`; the items for each facet are then summed.
- The published interpretation is peer-relative: the median facet sum of the defined study population separates the two endpoint classifications, with a preregistered treatment of exact-median cases.
- Each participant retains five separate outputs. After orientation, higher scores represent higher self-efficacy, more technology-oriented motivation, more tinkering, more selective information processing, and greater risk tolerance.
- No overall GenderMag score will be calculated. Raw responses and facet sums will be retained alongside the official peer-relative classifications so that information is not lost through median splitting; any ranks or standardized scores will be clearly identified as supplementary derived variables rather than part of the original instrument.

### Agreed human–LLM study structure

1. Human participants complete several controlled web workflows while the study records clicks, selected targets, navigation, scrolling, form actions, help use, errors, backtracking, recovery, completion, and abandonment. Timing may describe human behavior, but model computation latency will not be treated as equivalent to human task time.
2. The GenderMag Facet Survey independently supplies five facet values for each participant. It is normally administered after the workflows to reduce priming, or in a separate earlier screening session when facet-diverse recruitment is required.
3. Optional human reasoning data are secondary. If collected, retrospective task replay or another minimally disruptive protocol is preferred when natural interaction and timing matter.
4. The LLM receives the same task, initial interface state, fixed simplified-HTML-plus-screenshot representation, and a semantically described five-facet profile. It does not receive the target participant's evaluation-workflow actions or rationales.
5. Any example used to explain a facet to the LLM must be generic or come from a separate calibration task; it must not disclose behavior from an evaluation workflow.
6. Each profile–task condition is run repeatedly so the LLM is evaluated as a behavioral distribution rather than from one stochastic trajectory.
7. The primary comparison is between facet-conditioned human and agent distributions and usability outcomes. Participant-level action or trajectory distance is secondary and is interpreted as conditional individual-level fidelity, not complete individual simulation.
8. An unconditioned-agent baseline is required. A shuffled-profile control is also planned if feasible to test whether fidelity depends on the correct profile rather than merely receiving behavioral language.
9. Direct trajectory distance alone is insufficient because multiple action paths may validly complete a workflow. Primary evaluation will therefore include task outcomes, preregistered construct-specific behavioral indicators, and action/target distributions; sequence and trajectory similarity will be secondary.

### Selected and specified workflow portfolio

The smallest adequate portfolio contains six controlled web workflows:

1. plan or subscription selection;
2. multi-step form or application;
3. course or event enrollment with an optional exploratory activity;
4. notification and preference configuration;
5. recoverable upload or processing failure; and
6. help-center or support-path resolution.

Together they provide at least two primary task contexts for every facet and span selection, data entry, enrollment, settings, recovery, and support. Their exact pre-pilot prompts, fictional content, states, viable routes, measurement windows, conditions, event and available-choice requirements, outcomes, rationale prompts, and candidate indicator shapes are recorded in `exact-workflow-specifications.md`. The design prioritizes construct interpretation, human–LLM state/action equivalence, observable behavioral choices, and distributional comparison. The workflows do not assign facet values and do not reveal expected facet-consistent behavior.

### Boundary on behavior-derived facet assignment

Behavior from the evaluation workflows will not be used to create the facet labels against which those same workflows are evaluated. A behavior-to-facet model is permissible only as a separate secondary study using survey-labelled training data, calibration workflows, and held-out participants and tasks. Without an external measurement such as the Facet Survey, discovered behavioral clusters cannot be claimed to be GenderMag facet values.

Key sources:

- [GenderMag method and empirical foundations](https://huang.isis.vanderbilt.edu/cs8395/paper/gendermag.pdf)
- [Validated GenderMag Facet Survey and scoring](https://link.springer.com/chapter/10.1007/978-1-4842-9651-6_27)
- [Empirical GenderMag usability evaluation](https://www.microsoft.com/en-us/research/wp-content/uploads/2019/02/GenderMag_cameraReady.pdf)
- [Official facet definitions and usability design examples](https://gendermag.org/dc/about.php)

**Novelty caution:** A 2026 study already used GenderMag personas in LLM-agent usability evaluation. It compared LLM and human **expert-generated usability-problem reports**, not agents matched to empirically measured individual end users on held-out action traces. Our study would need to make this distinction central. [Geuenich et al., 2026](https://doi.org/10.1145/3801978)

Strong alternatives previously considered were **Internet skills** and **Internet self-efficacy**. They are not selected because the five GenderMag facets provide one coherent, validated framework directly concerned with differences in technology problem solving and usability.

## Decision list

1. ~~**Core research question**~~ — *(Resolved and refined: test how faithfully profile-conditioned LLM agents reproduce facet-associated human behavior and usability outcomes, and compare fidelity across the five GenderMag facets.)*
2. ~~**Terminology**~~ — *(Resolved: use **behavioral constructs** for the five theoretically defined facets, **behavioral indicators** for their observable manifestations, **facet-conditioned behavioral fidelity** for the primary target, and **conditional individual-level fidelity** for secondary participant comparisons. A possible composite score is a separate open decision under item 18.)*
3. ~~**Which user characteristics to study**~~ — *(Resolved: use all five GenderMag facets exactly as the study's behavioral constructs.)*
4. ~~**Theoretical grounding**~~ — *(Resolved at the framework level: use GenderMag's evidence-based technology problem-solving facets and validated Facet Survey; empirical validation of the task-specific indicators remains under items 5 and 7.)*
5. **Operationalization** — *(Partially resolved: candidate operational shapes, event boundaries, and opportunity denominators are specified for all six workflows. Final indicator acceptance, direction, and primary/secondary status require pilot and survey-linked human validation.)*
6. ~~**Workflow design**~~ — *(Resolved at the pre-pilot specification level: six exact controlled workflows now define neutral prompts, content, states, viable routes, measurement windows, conditions, outcomes, and interpretation boundaries. Material pilot changes require re-auditing portfolio coverage.)*
7. **Construct validity** — *(Partially resolved at the design level: every proposed mapping has a mechanism, controlled opportunity, competing explanations, and cross-facet separation rule. Empirical construct validation remains required.)*
8. ~~**Human data collection: core protocol**~~ — *(Resolved: independently collect the Facet Survey and controlled-workflow interaction logs; prefer post-task or earlier screening administration to avoid priming. Exact instrumentation and optional reasoning protocol remain implementation choices.)*
9. ~~**Participant representation: conceptual form**~~ — *(Resolved: represent a participant by five separate survey-measured facet values, never one overall persona or a profile inferred from evaluation behavior. The exact numerical/text encoding is finalized under item 10.)*
10. **LLM conditioning implementation** — the core rule is resolved: provide semantic definitions plus the five measured facet values, with no target-workflow behavior or rationale. Exact prompt wording, categorical-versus-graded encoding, and calibration examples remain open.
11. **Rationale usage** — partially resolved: rationales are optional secondary observable data, not facet labels or privileged evaluation-task inputs. Decide whether and how to collect human retrospective rationales and comparable agent explanations.
12. **History usage** — how much previous interaction history the agent receives.
13. ~~**Interface representations**~~ — *(Resolved: representation is not varied among agent conditions. Humans use the normal rendered web app; agents consistently receive the corresponding screenshot plus agent-only visible-state description. This is task-state/action equivalence, not identical sensory representation.)*
14. **Action space** — what actions agents are allowed to perform/predict.
15. ~~**Human–agent matching protocol**~~ — *(Resolved: primary comparison is facet-conditioned behavioral distributions and usability outcomes; participant-level conditional fidelity is secondary. A five-facet profile is not treated as sufficient to recreate a unique person.)*
16. ~~**Experimental conditions and baseline structure**~~ — *(Resolved in part: remove modality ablations; require an unconditioned-agent baseline and plan a shuffled-profile control if feasible.)*
17. **Evaluation metrics** — partially resolved: estimate agent distributions from repeated runs; prioritize task outcomes, construct-specific indicators, and action/target distributions; use action-sequence and trajectory distances secondarily; do not equate model computation latency with human task time. Exact formulas, repetition counts, and aggregation remain open.
18. **Behavioral Fidelity Score/Profile** — partially resolved: use **facet-conditioned behavioral fidelity** for the target concept and **conditional individual-level fidelity** for secondary participant comparisons. Whether to create a composite score remains open.
19. **Calibration vs evaluation tasks** — partially resolved: prohibit evaluation-trace leakage and restrict demonstrations to generic or separate calibration tasks; define the exact task split and whether any behavior-to-facet secondary model will be included.
20. **Web application design** — minimum pages/manipulations needed once the above are fixed.

## Discussion order

Workflow design under **#6** is resolved at the pre-pilot level. The next methodological step is to review and freeze the workflow specification for prototyping, then use technical and human pilots to resolve **#5: Operationalization** and the empirical part of **#7: Construct validity** before preregistration.

## Decision log

| Item | Status | Decision |
|---|---|---|
| 1. Core research question | Resolved | Test whether LLM agents conditioned on independently measured GenderMag profiles reproduce facet-associated human behavior and usability outcomes, and which facets are reproduced most faithfully. |
| 2. Terminology | Resolved | Use **behavioral constructs**, **behavioral indicators**, **facet-conditioned behavioral fidelity**, and **conditional individual-level fidelity**. The separate question of a composite fidelity score remains under item 18. |
| 3. Construct eligibility | Resolved | Use all five GenderMag facets: computer self-efficacy, motivations, learning style, information-processing style, and attitude toward technological risk. Gender is not a proxy for facet assignment. |
| 4. Theoretical grounding | Resolved | Adopt GenderMag's definitions and validated Facet Survey; extend their use from diagnosing inclusivity barriers to testing LLM reproduction of independently measured user differences on matched web-usability tasks. |
| 5. Operationalization | Partially resolved | Candidate event definitions, episode boundaries, denominators, and formulas are specified workflow by workflow. Their facet associations remain hypotheses until pilot and survey-linked human validation. |
| 6. Workflow design | Resolved at pre-pilot level | Use the six exact controlled workflows specified in `exact-workflow-specifications.md`; preserve their neutral prompts, multiple valid routes, deterministic conditions, objective outcomes, and human–LLM equivalence. |
| 7. Construct validity | Partially resolved | Design-level mechanisms, confound controls, and separation rules are fixed. Empirical convergent/discriminant evidence and cross-workflow consistency remain to be established. |
| 8. Human facet measurement | Resolved | Administer the GenderMag Facet Survey independently of the workflows and retain five separate scores/classifications per participant. Prefer post-task administration, or earlier screening when needed for facet-diverse recruitment, to reduce priming. Behavioral traces are outcomes, not the primary source of facet labels. |
| 9. Participant representation | Resolved at conceptual level | Represent each participant with five separate survey-measured facet values, not a single persona label. Final numerical/text encoding belongs to the conditioning design. |
| 10. LLM conditioning | Partially resolved | Provide the five-value profile with evidence-grounded semantic definitions; withhold target-workflow traces and rationales. Final prompt and graded/categorical encoding remain open. |
| 11. Rationales | Partially resolved | Treat human rationales and agent explanations as optional secondary observable data, not equivalent internal reasoning and not the source of facet labels. |
| 13. Interface representations | Resolved | Humans use the rendered app; every agent condition uses the corresponding screenshot plus agent-only visible-state description. Representation is not varied within actor type. |
| 15. Matching target | Resolved | Evaluate facet-conditioned human–agent distributions primarily and participant-level conditional fidelity secondarily; do not claim that the facet profile uniquely identifies a person. |
| 16. Baselines and ablations | Partially resolved | Remove HTML-versus-screenshot ablations, require an unconditioned-agent baseline, and plan a shuffled-profile control if feasible. |
| 17. Evaluation | Partially resolved | Primary families are usability outcomes, construct-specific indicators, and action/target distributions; trajectory distance is secondary. Exact metrics remain open. |
| 19. Separation and leakage | Partially resolved | Survey measurement is independent; evaluation traces are withheld from the agent; demonstrations must be generic or use separate calibration tasks. Exact split remains open. |
| Secondary behavior-to-facet inference | Resolved boundary | Exclude from the primary label assignment. It is valid only as a separately trained and held-out secondary analysis anchored to survey labels. |
