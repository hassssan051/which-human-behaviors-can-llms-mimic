# Adversarial Review of the Exact Workflow Specifications

**Reviewed document:** `exact-workflow-specifications.md`  
**Documentation area:** Historical portfolio review  
**Review date:** August 11, 2026  
**Review purpose:** Find and resolve ambiguities, undefined terminology, internal contradictions, construct-threatening design choices, impossible state transitions, and non-computable measures before the observation-schema stage. The specification subsequently received a fresh second pass in which the first-pass edits were treated as untrusted, followed by a final independent pass focused on replayability, measurement computability, counterbalancing feasibility, and human–LLM action equivalence.

## 1. Verdict

After three adversarial passes using partly different review methods, the specification is sufficiently coherent to serve as the input to the exhaustive observation schema. The six-workflow portfolio is unchanged.

The review did **not** conclude that every proposed indicator is already validated. It concluded that:

1. the behavior to be offered and logged is now defined consistently enough to implement;
2. the proposed calculations have explicit eligibility conditions or denominators;
3. task completion is separated from task ending;
4. human and LLM access is equivalent in task-relevant state and actions without falsely claiming identical sensory input;
5. all named state references resolve to defined states; and
6. remaining construct-validity questions are explicitly assigned to piloting or survey-linked human validation rather than hidden inside vague wording.

The C08 purpose manipulation additionally requires ethics approval and appropriate consent/debriefing before deployment.

## 2. Review standard

The document was challenged using five questions:

- Can two implementers build materially different studies while both claiming to follow the text?
- Can every proposed measure be calculated from specified events without an unstated judgment?
- Can an actor reach a state or outcome that the state model does not represent?
- Does a route contain an unintended utility, effort, aesthetic, or information advantage that could masquerade as a facet effect?
- Does the text claim stronger construct specificity or human–LLM equivalence than the design supports?

## 3. Resolved global findings

| ID | Problem found | Why it mattered | Resolution in the specification |
|---|---|---|---|
| G01 | The old status described the pre-pilot document as complete while listing material open decisions. | “Complete” could be mistaken for implementation-ready or validated. | Status now says workflow logic is fixed while Section 16 decisions remain open. |
| G02 | Earlier wording could be read as giving humans and agents the same representation. | Humans see a rendered interface; agents receive a screenshot plus a derived interface description. These are not the same sensory input. | The document now claims equivalence of task-relevant state, information, actions, and feedback—not identical representation. Humans never see simplified HTML. |
| G03 | `Diagnostic episode`, `opportunity`, `goal-achieved state`, and `terminal state` were easy to confuse. | The terms obscured what is actually logged. | Main terminology now uses **measurement window**, **available choice**, **task-completed state**, and **task-ended state**, each with a plain-language C19 example. |
| G04 | “Reasonable route” had no testable meaning. | A route could be called reasonable despite hidden cost, poor success probability, or missing information. | **Viable response or route** now means goal-reachable using in-workflow information without hidden penalty or lower success probability; effort differences must be recorded and piloted. |
| G05 | “Substantive action” was repeatedly used but undefined. | Counts could differ across analysts. | The term now has a global boundary, while each measurement window must still name the exact counted actions. |
| G06 | The denominator rule incorrectly treated choice measures and coverage measures as the same. | Information coverage does not require every information unit to be visible simultaneously. | Choice measures use valid simultaneous available choices; coverage measures use a fixed reachable universe. Zero versus `not applicable` is now explicit. |
| G07 | Exposure could be interpreted as reading or attention. | That would overclaim what logs establish. | `rendered_exposure` means the complete label/value was rendered in the human viewport and represented to the agent. Reading and comprehension are explicitly not inferred. |
| G08 | Task completion and workflow termination were conflated. | C08 and C18 need to observe optional behavior after success. | `goal_achieved` records objective completion; explicit Finish or another ending rule ends recording. |
| G09 | Help was embedded in an action-failure definition even though help is a valid study strategy. | The same event could be labeled both valid behavior and failure. | The 60-second-or-help rule is now a human-only replication benchmark with an exact workflow-specific subgoal, never the primary CSE or usability score. |
| G10 | Familiarity controls sounded as though they were administered before each task. | That would prime route choices. | Generic feature familiarity is collected post-session but asks about pre-study familiarity; indicator wording now matches this timing. |
| G11 | The agent description could have leaked hidden HTML, future state, or scoring metadata. | Privileged information would invalidate human–LLM comparison. | The description is restricted to currently visible task content and actions; off-screen, hidden, future, condition, and scoring metadata are prohibited. |
| G12 | Several state tables used undefined shorthand such as `S2`, `S3`, or “earlier states.” | Those transitions were not deterministic enough for implementation or replay. | Transitions now use defined full state identifiers or a precisely stored return state. A state-reference check found no undefined full state IDs. |
| G13 | Retrospective rationales risked becoming a second task or changing later behavior. | Excessive prompting can produce memory error and reactivity. | Rationales remain secondary, use a small pre-registered event subset, and occur after the workflows. The remaining recall limitation is acknowledged below. |
| G14 | Earlier workflow documents can now differ from the audited redesign. | Silent version drift could reintroduce rejected features. | The exact specification now explicitly supersedes earlier route, feature, state, and measure wording while preserving those documents as selection-history sources. |

## 4. Resolved workflow-specific findings

### C03 — Plan selection

| ID | Problem found | Resolution |
|---|---|---|
| C03-01 | PlanGuide previously functioned as a recommendation route, making the “unfamiliar” route objectively easier and confounding risk with automation utility. | PlanGuide is now a five-step viewer of the same five attribute rows as the comparison table. It does not recommend, rank, preselect, save, purchase, or hide anything. |
| C03-02 | Actors could choose a plan directly, but the risk variables forced every exposed actor into a Compare-versus-PlanGuide binary. | `first_route_response` now includes Compare, PlanGuide, explanation, individual details, direct selection, or no response. The two binary route-order variables are `not applicable` when neither named route is entered. |
| C03-03 | `comparison_use` counted the table or multiple detail pages but omitted comparable cross-plan use of PlanGuide. | It is now `cross_plan_comparison_use` and includes an exposed comparison-table or PlanGuide attribute row, or at least two plan-detail panels. |
| C03-04 | “Selected plan's details” described a state reached before a selection. | The state now refers to the **opened** plan. |
| C03-05 | Route matching was asserted rather than testable. | C03-R1 now requires equal exposure and passes only if first-route success differs by at most 15 percentage points and usefulness, expected accuracy, and perceived effort each differ by less than 0.5 pooled standard deviations. |

### C04 — Form and schedule recovery

| ID | Problem found | Resolution |
|---|---|---|
| C04-01 | A generic scheduling conflict could be interpreted as an external-world change rather than a technology-mediated problem. | The exact message now states that the schedule changed while the form was open and that the displayed schedule must be refreshed. |
| C04-02 | The supplied alternate could be selected before the conflict, eliminating the intended common recovery situation. | Before the conflict, the preferred slot is the only selectable supplied slot; the alternate remains visible on the request card and becomes selectable after refresh. |
| C04-03 | “First valid submission” was ambiguous and could make study-correct values a prerequisite for encountering the conflict. | The trigger is now the first **structurally complete** submission, regardless of whether entered values match the study card. Inline format/completeness validation is separate. |
| C04-04 | “Help-only termination” was not a defined ending category. | The window now ends on resubmission, finish, abandonment, action-budget end, or human time limit. |
| C04-05 | “Productive recovery actions” implied a directional judgment from action count. | The measure is now the pre-coded `valid_recovery_action_count`, interpreted jointly with strategy and task-ending outcome; count alone has no facet direction. |
| C04-06 | The literature benchmark did not state the workflow-specific subgoal. | It now uses selection/application of the 14:00–15:00 alternate within 60 seconds after the error. |

### C08 — Enrollment and optional exploration

| ID | Problem found | Resolution |
|---|---|---|
| C08-01 | “Two-action check” did not match the state model. | Eligibility now requires entering the workspace and activating `Check workspace` once. |
| C08-02 | The workshop state omitted the transition to enrollment review after eligibility. | C08-S1 now transitions conditionally to incomplete preparation before the check or enrollment review after it. |
| C08-03 | The outcome section mentioned choosing another workshop/time, which the interface never offered. | Incorrect finish is now simply finishing before the specified enrollment is confirmed. |
| C08-04 | The earlier optional feature risked measuring aesthetic layout preference. | The optional feature is now a fixed automatic-card-sorting preview with a precise substantive-use action. |
| C08-05 | The ambiguous-purpose condition temporarily withholds the enrollment consequence but did not specify the ethical constraint. | The specification now requires ethics approval, suitable consent language, and debriefing; otherwise C08-MR1 cannot run. |
| C08-06 | Optional-action count could be inflated by repetition. | It now counts distinct use of `Run sample rule` and `Reset sample`, bounded from 0 to 2. |

### C18 — Notification configuration

| ID | Problem found | Resolution |
|---|---|---|
| C18-01 | The old Style Lab could primarily measure aesthetic preference rather than technology-oriented motivation. | It is replaced by `Notification Insights`, containing two fictional-data charts with an explicit statement that it neither changes nor verifies the target settings. |
| C18-02 | Entering the optional feature prematurely ended the learning-route window. | The visit is now a logged detour; the learning window continues until the first configuration change or task end. |
| C18-03 | Optional entry was a ratio over repeated page exposures, so navigation alone could alter the denominator. | Pre- and post-completion entry are now separate binary variables with explicit `0` and `not applicable` rules. |
| C18-04 | “Meaningful optional actions” was undefined. | Pre/post substantive use is now chart exposure, and post-completion exploration is the number of distinct charts exposed divided by two. |
| C18-05 | Toggle-return patterns could not distinguish experimentation from errors or corrections. | Probe measures are explicitly candidate patterns. Confirmatory retention requires pilot replay classification with Krippendorff's alpha at least .80; otherwise they are excluded. |
| C18-06 | The guide and full table were described as effort-identical despite unavoidable navigation differences. | They now require identical target-setting changes; intrinsic navigation overhead and perceived effort are recorded rather than denied. |

### C19 — File-processing recovery

| ID | Problem found | Resolution |
|---|---|---|
| C19-01 | Manual and QuickConvert routes were claimed to have equal action counts, but the state descriptions did not implement those counts. | Each route now has an explicit three-action sequence after entry and before the common ready-PDF state. |
| C19-02 | The measurement window omitted incorrect Finish as a possible end. | Finish is now an explicit end alongside acceptance, abandonment, and fixed limits. |
| C19-03 | The action-failure benchmark did not define discovery for this workflow. | It now uses production of `Attendance Record.pdf` within 60 seconds after the standardized error. |
| C19-04 | A generic `S3` return target did not exist. | Ready-PDF return now goes to the defined C19-S2 recovery-choice state. |
| C19-05 | The induced error could be mistaken for a naturally observed usability defect. | The text now states that error occurrence is experimental and only post-error behavior is compared. |

### C20 — Help-center resolution

| ID | Problem found | Resolution |
|---|---|---|
| C20-01 | Permanent deletion was an irreversible branch even though the design promised reversible alternatives. | Deletion now has a warning, cancel path, incorrect-result state, and immediate Undo before finish. |
| C20-02 | Free-text assistant requests would introduce language-understanding variability and non-deterministic semantic coding. | The assistant uses four fixed, equally visible follow-up topic buttons and scripted answers for both actor types. |
| C20-03 | `followup_request_rate` divided distinct requests by one initial response, so it was not a meaningful rate. | The measures are now any-follow-up, distinct follow-up count 0–4, and topic coverage divided by four. |
| C20-04 | The branch-breadth denominator was route-dependent and unclear. | The fixed universe is six branches: direct Settings, four help articles, and the support assistant. |
| C20-05 | Four information units were named but their exact sources were not mapped. | Exact article text, assistant answers, interface statements, and the unit-exposure map are now specified. |
| C20-06 | Applying the unchanged `Show archived items = On` state incorrectly had the same transition as applying Off. | Apply reaches the successful hidden-item state only when Off is saved; otherwise it returns to the still-visible Home state. |
| C20-07 | The assistant state simultaneously contained a Start control and the response that Start was meant to produce. | Entering the assistant now exposes the scripted initial response and four buttons in one defined state. |
| C20-08 | The direct Tier A follow-up evidence could be read as validation of the new button measure. | The document explicitly labels the button behavior as an adaptation requiring Facet Survey validation in this web context. |

## 5. Additional issues found and resolved in the independent second pass

| ID | Problem found on re-read | Final resolution |
|---|---|---|
| P2-01 | `Available choice` required every response to be a viable route even though retry, help, Finish, and abandon are legitimate recorded alternatives. | Available responses and viable task-progressing routes are now distinguished explicitly. |
| P2-02 | `required-subgoal outcome` appeared in the data products without a definition. | **Required subgoal** is now defined as a researcher-side necessary intermediate state. |
| P2-03 | Global counterbalancing said agents reproduce human condition proportions, while C08 crossed both substantive wording conditions equally. | The global rule now distinguishes non-substantive variants from the equally crossed C08 experiment. |
| P2-04 | `goal_achieved` could be mistaken for “currently correct” after an actor later changed a previously correct state. | The first achievement event and continuously updated `goal_current` flag are now separate; successful finish requires `goal_current = 1`. |
| P2-05 | C03-I1 and C20-I1 ended at first commitment while also claiming to measure later backtracking. | Both windows now continue to goal/task end while using an explicit pre-commitment cutoff for coverage measures. |
| P2-06 | C03 called a potentially wrong confirmed selection a goal result and allowed changes after “final” confirmation. | The state is `Recorded selection`, and confirmation now locks the product choice until Finish. |
| P2-07 | C04 called a potentially incorrect submitted request a goal result. | The state is `Recorded request`; study correctness remains separate. |
| P2-08 | C04's manual and TimeResolver routes were only described as comparable, and post-conflict editing could retrigger the standardized error. | Each recovery route now has an exact three-action sequence. A persistent `conflict_seen` flag permits correction of any field without firing the conflict twice. |
| P2-09 | C08's two wording conditions used different titles, and the workspace check lacked a stable checked state. | Both conditions now use the title `Practice workspace`; only purpose wording differs. `workspace_ready` is set in C08-S2 before Return. |
| P2-10 | New-feature controls used invitation language (`Try`, `Explore`) that could itself encourage novelty-seeking. | PlanGuide, TimeResolver, QuickConvert, C08 preview, and Notification Insights now use parallel neutral labels and descriptions. |
| P2-11 | C18 post-completion entry could be counted after reopening settings or losing the correct state, and unsaved changes did not update correctness. | The first post-completion response is now categorical; the Insights measure uses the first response only, and `goal_current` becomes false when unsaved changes are pending. |
| P2-12 | C19's ready-PDF state sent any upload to success, including a repeated DOCX upload. | PDF upload reaches success; DOCX upload returns the same deterministic error and increments retry behavior. Duplicate simulated PDFs are replaced deterministically. |
| P2-13 | C20 displayed an enabled Restore control without modeling its result. | Restore now has a distinct incorrect state and immediate Undo route; its commitment and backtracking effects are included in both measurement windows. |
| P2-14 | C20 still contained subjective or retired labels such as `first-promising branch` and `direct-action-first`. | These are replaced by the directly observable first branch, number of alternatives before commitment, `settings_before_help`, and explicit post-commitment reversals. |
| P2-15 | Several cross-workflow summary cells and the final “next step” sentence described superseded measures or an already completed review step. | The research map now names the final variables and marks C18 probes as pilot-contingent; the next step is the exhaustive observation schema. |
| P2-16 | Pilot criteria used unbounded phrases such as nearly absent, meaningful difference, and comparable routes. | General minimum variation rules and workflow-specific C03, C08, C18, and C19 thresholds are now stated quantitatively. |
| P2-17 | C08-MR1 ended at workspace entry even though it also measured check completion after entry. | The window now closes on check completion, incomplete-preparation feedback, or task end; entry and the ineligible enrollment attempt remain events inside it. |
| P2-18 | C18 reused `Northstar`, the product name from C03, despite the requirement for distinct fictional identities. | The C18 project is now `Orion`, preventing an unnecessary cross-workflow association. |
| P2-19 | C04, C19, and especially C20 did not distribute every alternative equally across display positions. | Recovery controls now use balanced permutations, and all four C20 articles appear equally often in every result position. |
| P2-20 | Earlier running documents retained old terminology, the recommendation-route version of C03, and an underspecified description of human versus agent representations. | Direct contradictions were synchronized while the exact specification remains authoritative for workflow implementation. |
| P2-21 | C04 and C19 called tool/help copy deterministic without specifying the copy, allowing implementers to change route utility. | Exact TimeResolver, scheduling-help, QuickConvert, and format-help explanations are now fixed. |
| P2-22 | The optional features could acquire animation, rewards, or customization during implementation and thereby change what “optional use” measures. | C08's preview and C18's Insights now have fixed static behavior and explicitly prohibit animation, scoring, rewards, recommendations, personalization, and task effects. |
| P2-23 | C03 called the PlanGuide panel a consequence check even though the viewer has no adverse consequence and the panel text was unspecified. | The exact function/reversibility text is fixed, and the variable is now the observable `pre_attempt_explanation_view`. |

## 6. Remaining risks that are not specification ambiguities

These issues cannot honestly be “resolved” by wording. They are empirical risks with explicit decision rules.

| ID | Remaining risk | Required treatment |
|---|---|---|
| R01 | C03 new-route use can still reflect learning style, curiosity, self-efficacy, or interface novelty as well as technology risk. | Model all five facet scores and familiarity; invalidate C03-R1 if any Section 13.2 route-balance threshold fails. |
| R02 | C04's schedule recovery may provide a weaker CSE signal than C19's file-processing failure. | Treat C19 as the cleaner primary CSE task; retain C04 only if pilot actors understand the standardized difficulty and show multiple viable recovery strategies. |
| R03 | C08 purpose-dependent engagement is intentionally a joint motivation/risk mechanism. | Test the condition interactions rather than assigning each skip or entry to one facet; require ethical approval and debriefing. |
| R04 | Optional-feature use in C08 and C18 may reflect general curiosity, demand characteristics, spare time, or learning style. | Validate against all five survey scores, task order, familiarity, and rationale codes; do not label a single event as motivation. |
| R05 | C18 reversible probing may remain impossible to infer reliably from traces. | Apply the fixed reliability rule and remove it from confirmatory indicators if the pilot fails. |
| R06 | C20 fixed-button follow-ups sacrifice some ecological richness compared with open-ended support. | Retain deterministic buttons for comparability and treat the resulting measure as an adapted candidate, not a literal replication. |
| R07 | Stimulated recall can be incomplete or reconstructed after the fact. | Keep it secondary, sample few events, and never use it to replace action logs or facet scores. |
| R08 | Human and agent observation modalities remain different. | Verify content/action correspondence technically; report the modality difference rather than claiming perceptual identity. |
| R09 | Exact task-time and action-budget thresholds are not yet known. | Set them from pilot distributions before preregistration and apply the same action-budget rule across actor types; human elapsed time remains separate. |
| R10 | Some intended choices may still be too rare or dominated by one route. | Apply the numerical global variation rule and workflow-specific redesign/replacement rules before freezing the experiment. |
| R11 | The proposed directions and indicator-to-facet associations are not established merely by implementation. | Perform survey-linked multivariate human validation before selecting primary indicators or comparing profile-conditioned agents. |

## 7. Readiness gate for the next stage

The observation-schema stage may proceed using the audited exact specification as its sole workflow authority. That stage must not silently settle the still-open matters in Section 16. It should produce event-level questions and coding rules that preserve:

- explicit `yes`, `no`, and `not applicable` distinctions;
- the fixed coverage universes and choice denominators;
- task-completed versus task-ended status;
- workflow state and condition identifiers;
- human and agent representation parity checks;
- candidate versus confirmatory status; and
- the documented cross-facet confounds.

No pilot-dependent indicator may be promoted to a validated or facet-specific measure merely because the event is easy to log.

## 8. Final mechanical verification

The second pass ended with the following checks on the saved files:

- 54 workflow states are defined and all 54 referenced state identifiers resolve;
- no state identifier is defined twice;
- every state table and evidence table has a consistent column count;
- all six selected workflow headings are present exactly once;
- no malformed UTF-8/mojibake sequence was found;
- retired variable names remain only where the audit explicitly records what was replaced; and
- direct contradictions in the three earlier running/selection documents were synchronized with the authoritative exact specification.

These checks establish structural consistency. They do not replace the technical viewport/exposure test, usability pilot, manipulation checks, or survey-linked construct validation that remain explicitly required.

## 9. Final independent pass: newly resolved findings

The final pass did not assume that a readable narrative was executable. It reconstructed the document as a state machine, a measurement specification, and a counterbalanced human–agent experiment.

| ID | Problem exposed by the new check | Resolution |
|---|---|---|
| P3-01 | A payload hash was allowed without requiring the corresponding dynamic state values to remain retrievable, so an apparently complete log might still be impossible to replay. | Every event now stores the full before/after state-parameter payload inline or uses a deterministic hash that resolves to an immutable stored payload. |
| P3-02 | Human keystrokes, wheel ticks, and duplicate DOM events could inflate action counts relative to an agent's single semantic tool call. | A cross-actor canonicalization rule now defines control activations, committed field values, deliberate invalid attempts, and viewport transitions as semantic units while excluding raw device noise and system events. |
| P3-03 | Ineffective actions were excluded by the earlier definition of a “comparable” step even though repeated ineffective actions must consume the common action budget. | Deliberate ineffective activations are now canonical `invalid_action_attempt` steps and count toward termination without being mistaken for viable recovery strategies. |
| P3-04 | “Balanced six-task order” did not identify a reproducible schedule or guarantee first-order carryover balance. | The specification now fixes six Williams-design sequences. A complete block places every workflow once in every serial position and contains every ordered immediate predecessor–successor pair once. |
| P3-05 | Crossing task order with every route position and wording variant would create an impractically large assignment table. | Human variants now use constrained marginal balance while preserving task-order allocation; realized joint assignments and marginal counts are logged and reproduced in agent runs. |
| P3-06 | The familiarity inventory did not cover every interaction family invoked by a proposed familiar-route or experience control. | Calendar editing, automated conflict resolution, enrollment portals, project-board automation/sorting, analytics panels, file upload, and dashboard settings are now included using the same post-session pre-study familiarity scale. |
| P3-07 | C18's event names (`on_off_probe`, `probe_rate`) asserted deliberate probing before intent had been established, and the reliability rule had no minimum evidence volume. | The raw patterns are now `toggle_return_candidate`, `probe_candidate_rate`, and `probe_candidate_sequence`. Confirmatory retention requires at least 30 candidate events from at least 10 human pilot actors, independent double coding, and alpha at least .80. |
| P3-08 | Several binary or categorical measures did not explicitly cover task ending before the focal behavior. | C04-L1, C08-MR1, C18-L1, C04-C1, and C19-C1 now state their `0`, `not applicable`, or no-response categories explicitly; C20 follow-up measures now state subwindow eligibility. |
| P3-09 | State tables did not repeat Finish and Cannot complete on every row, leaving premature endings superficially absent from some transitions. | The global toolbar is now explicitly present after Begin in every nonterminal state. Premature Finish is an incorrect finish, and Cannot complete is explicit abandonment. |
| P3-10 | Reload, browser history, double activation, and mid-transition interaction could create unregistered or duplicated paths. | Transitions are atomic and deduplicated; reload restores the entire last committed state instance and measurement history; native history is disabled or mapped to the same logged in-app return action. |
| P3-11 | Identifier resolution alone missed available actions whose same-screen transition was implicit—for example explanation panels, detail inspection, preview Run/Reset, chart switching, file selection, and an unsaved setting toggle. | Each such action now has an explicit self-transition and, where needed, an updated state parameter. |
| P3-12 | C04 and C18 counted pre-route explanation use without fixing the explanation text or whether opening it blocked the competing route; C03 fixed its text but not its display behavior. | All three explanations now have exact neutral copy, inline non-obscuring behavior, a logged Open/Close self-transition, and persistent exposure history. |

## 10. Computability and state-machine assurance

### 10.1 Measurement-window audit

All 12 proposed measurement windows were checked for a defined start, end, available-choice or exposure eligibility rule, and operational calculation/coding rule.

| Window | Eligibility and denominator assurance | Edge outcome assurance |
|---|---|---|
| C03-I1 | Starts only at C03-S1; fixed universes are 20 information units and 4 plans. | Task end before selection closes the window; backtracking is `not applicable` without a provisional selection. |
| C03-R1 | Requires simultaneous C03-S1 route exposure. | Direct selection, details, explanation, and no response remain explicit alternatives; route-order binaries are `not applicable` if neither route is entered. |
| C04-L1 | Requires simultaneous exposure of both entry routes. | Guide-first, direct-entry-first, and no route response are exhaustive; the binaries are `not applicable` if neither qualifying event occurs. |
| C04-C1 | Begins only after the standardized conflict and exposes all three viable recovery classes. | Strategy breadth can be zero; first response includes ineffective action, explicit abandon, and ending without a recovery response. |
| C08-MR1 | Requires the condition-specific card and enrollment control to be exposed together. | Feedback or task end before entry/check yields zero; lack of start exposure yields `not applicable`. |
| C08-M1 | Requires successful enrollment and the post-completion choice. | Non-use after exposure is zero; failure to reach task completion is `not applicable`. |
| C18-L1 | Requires simultaneous guide and direct-route exposure. | Guide-first, direct-first, and no route response are exhaustive; the binaries use an explicit `not applicable` rule. |
| C18-L2 | Requires exposure of at least one reversible configuration control. | No exposed control yields `not applicable`; event classification remains exploratory unless the fixed pilot gate passes. |
| C18-M1 | Uses separate pre- and post-completion eligibility phases. | Zeros require exposure of the relevant phase; an unreached phase is `not applicable`; post-completion first response is categorical. |
| C19-C1 | Begins only after the standardized format error and exposes the recovery alternatives. | Breadth may be zero; retry and ineffective action are distinct; ending without recovery is an explicit category. |
| C20-L1 | Initial route eligibility is separate from assistant-follow-up eligibility. | Guidance is `not applicable` without commitment/help; all follow-up measures are `not applicable` unless the initial response and all four buttons were exposed. |
| C20-I1 | Uses fixed universes of 4 information units and 6 branches with an explicit pre-commitment cutoff. | No first branch is coded `none`; no commitment makes backtracking `not applicable`; post-commitment reversals have a closed event list. |

### 10.2 Mechanical and adversarial path checks

The final saved specification passed these additional checks:

- 54 state identifiers are defined exactly once, with zero undefined state references;
- every defined state can terminate through the global toolbar or a specified system-ending rule;
- all 12 measurement-window blocks contain the four required specification fields;
- the six fixed task sequences contain 30 distinct immediate ordered pairs, exactly the full set possible among six workflows, and every workflow occurs once in each serial position;
- all Markdown tables have consistent column counts and all six workflow headings occur once;
- dynamic state values, exposure history, goal status, action counters, and condition/variant identifiers are now sufficient for deterministic replay; and
- adversarial cases—premature Finish, immediate abandon, repeated invalid retry, goal achievement followed by reversal, same-screen actions, reload, double activation, browser history, failure to reach a subwindow, and a pilot with too few probe events—now have specified handling.

This final assurance means the document is internally implementable, not that the candidate indicators have already acquired construct validity. The remaining empirical risks in Section 6 still require piloting and survey-linked multivariate validation.
