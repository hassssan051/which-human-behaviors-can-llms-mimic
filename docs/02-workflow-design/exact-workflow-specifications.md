# Exact Workflow Specifications for the Human–LLM Behavioral-Fidelity Study

**Status:** Final-adversarially-audited pre-pilot research specification; workflow logic is fixed, while the decisions explicitly listed in Section 16 remain open  
**Date:** August 14, 2026  
**Selected workflows:** C03, C04, C08, C18, C19, and C20  
**Scope:** Define what each workflow must accomplish as a research instrument. This document does not specify visual styling, software architecture, or production code.  
**Authority:** For these six workflows, this audited specification supersedes earlier candidate-task and portfolio-selection descriptions wherever their route, feature, state, or measure wording differs. The earlier documents remain authoritative for the selection history and literature rationale.

## 1. Global research purpose

The study asks:

> To what extent can LLM agents conditioned on independently measured GenderMag facet profiles reproduce facet-associated human behavior and usability outcomes in web interaction, and which of the five facets are reproduced most faithfully?

The workflows exist to produce behavior through which this question can be evaluated. They are not personality tests and will not assign facet values. Human facet values come independently from the validated GenderMag Facet Survey. The workflows produce behavioral outcomes that may be associated with those values and that profile-conditioned LLM agents will later be asked to reproduce.

The primary target is **facet-conditioned behavioral fidelity** (whether the distribution of agent behavior conditioned on a facet profile resembles the distribution of human behavior associated with the same measured profile). The workflows are therefore optimized for:

1. observable behavioral variation rather than one mandatory path;
2. theoretically meaningful opportunities for the five facets to affect interaction;
3. independent measurement of actions, sequences, outcomes, and limited rationales;
4. equivalent goals, interface states, controls, and feedback for humans and agents;
5. objective task outcomes without treating the shortest path as inherently best;
6. separation of overlapping facet explanations wherever the design permits;
7. repeated construct opportunities across different web-workflow structures;
8. deterministic and reproducible task content; and
9. distributional comparison across repeated agent runs, not exact imitation of one person's trajectory.

The workflows are not optimized for maximum commercial realism, persuasive engagement, visual novelty, fastest possible completion, or diagnosing a participant's facet profile from a single trace. They remain credible web-usability tasks, but controlled interpretation takes priority over product breadth.

## 2. Working terminology

- **Workflow** (the complete task goal, screens/situations, available completion methods, feedback, and ending rules): it includes all valid paths, not just the path one actor takes.
- **Task prompt** (the goal and supplied facts shown to the actor): it must be neutral and must not name a facet or suggest a preferred behavioral strategy.
- **Actor** (either a human participant or an LLM agent completing the same workflow): the term avoids assuming that human and agent processes are identical.
- **State** (a deterministic interface configuration with defined visible information and available actions): every state receives a stable identifier.
- **State parameters** (the logged values that fully specify a state instance, such as selected plan, opened article, entered fields, saved settings, `workspace_ready`, or `conflict_seen`): the stable state identifier and its parameter payload together must be sufficient for exact replay.
- **Route** (a coherent series of actions through which a subgoal can be achieved): routes may differ behaviorally while remaining viable.
- **Viable response or route** (a pre-registered alternative that can reach the stated goal using information available inside the workflow, without a hidden penalty or lower success probability): differing navigation effort may be intrinsic to the behavior under study, but any such difference must be recorded and checked in the pilot.
- **Measurement window** (the exact portion of a workflow from which a proposed behavior is calculated; called a diagnostic episode in earlier documents): it has a pre-defined start, end, required events, and available-choice denominator.
- **Available choice** (a recorded occasion on which the pre-registered response alternatives for a measure were simultaneously enabled and exposed to the actor; called an opportunity in earlier documents): the alternatives may include task-progressing routes, retry, finish, help, or abandon, but the specification separately identifies which task-progressing routes are viable. Behavior is not scored as absent when the required choice was never available.
- **Task-completed state** (a moment at which the objective task result has been reached; the first transition into it emits `goal_achieved`): optional post-completion behavior may still occur. Because some workflows permit later changes, `goal_current` separately records whether the objective remains satisfied after every event.
- **Task-ended state** (the point at which the actor explicitly finishes, abandons, exceeds a fixed action budget, or reaches the maximum human task time; stored as a terminal state): no further workflow actions are recorded after it.
- **Commitment action** (an action that selects or applies one solution branch while remaining reversible until final confirmation): it provides a stable boundary for pre-commitment indicators.
- **Substantive action** (a pre-registered action that enters a route, requests task-relevant information, changes product data, tries a recovery, commits, undoes, finishes, or abandons): passive state rendering, raw pointer movement, and opening the persistent task card are not substantive. Each measurement window still names the exact actions it counts.
- **Information unit** (one pre-registered relevant fact that can become visibly exposed): exposure does not prove that a human read or understood it.
- **Required subgoal** (a researcher-defined intermediate state that must be reached for correct completion, such as producing the PDF in C19): it can be measured even when the task prompt does not explicitly name the intermediate step.
- **Exposure** (a recorded state in which an element was rendered in the current human viewport and represented in the corresponding agent screenshot/interface description): it is the minimum condition for counting an available choice.
- **Experimental condition** (a deliberately varied version of otherwise equivalent content used to test a mechanism): only C08 has a substantive experimental condition; other variants mainly control order and salience.
- **Counterbalance variant** (an order or position variation distributed across actors so one fixed presentation order cannot explain the result): it does not change task logic or correct outcome.
- **Operational shape** (the exact event relationship, numerator, denominator, or coding rule proposed for an indicator): the association with a facet still requires human validation.
- **Facet mechanism** (the literature-grounded reason a facet could influence behavior in a particular choice or difficulty): preserving it means keeping that theoretically relevant situation intact even if surface wording or layout changes.
- **Global usability outcome** (a result such as completion, incorrect completion, help use, or abandonment that may be influenced by several facets): it is not treated as a unique indicator of one facet.
- **Comparable action step** (one canonical semantic interaction recorded under the same rule for human and agent traces, including a deliberate ineffective attempt): it supports cross-actor sequence and action-count analysis without equating human keystrokes, pointer events, or elapsed time with an agent tool call.
- **Study toolbar** (a neutral control strip outside the fictional product interface): it contains task instructions, `Finish workflow`, and `Cannot complete`, and is identical across workflows.
- **Agent interface description** (an agent-only simplified HTML representation of the controls and text currently visible in the rendered interface): humans do not see or use it; it exists so the agent can identify the same available actions shown in the screenshot.

### 2.1 One plain-language example

In C19, the site rejects the supplied document:

- the **measurement window** is the part from the rejection message until acceptance, abandonment, or forced task end;
- the **available choices** are manual export, QuickConvert, help, retry, and abandon when those controls are actually shown;
- the **task-completed state** occurs when the PDF is accepted; and
- the **task-ended state** occurs when the actor selects Finish workflow or another ending rule is triggered.

These are researcher-side definitions. The participant simply sees and uses a normal website.

## 3. Global design requirements

### 3.1 Independent facet measurement

No workflow action will assign or alter a participant's facet value in the primary study. Survey scores remain the independent predictors. Behavioral traces are outcomes. A workflow must therefore be interpretable even when behavior does not match the expected facet direction.

### 3.2 No facet or behavior prompting

Task prompts and interface text must not contain instructions such as “explore,” “be careful,” “read everything,” “try several approaches,” “use the guide,” “avoid risk,” or “act confidently.” A route can be described factually, but the actor must choose how to proceed.

The profile-conditioned agent receives the same neutral task prompt plus the separately defined facet profile. It does not receive workflow-specific examples, target indicators, human traces, human rationales, or descriptions of what each endpoint is expected to do in that workflow.

### 3.3 Multiple valid behaviors

Every primary measurement window offers at least two pre-registered viable responses. A behavior is not considered facet-relevant merely because it is correct or incorrect. The interface must allow a person to complete the task through more than one route wherever a route preference is being studied.

### 3.4 Human–LLM equivalence

Human participants interact with a normal high-fidelity web interface. They are not shown screenshots or simplified HTML as study materials. The interface may first be designed in Figma, but the study runs in the instrumented web application.

LLM agents receive a screenshot and simplified description of the currently human-visible interactive state. The two actor types therefore do not receive the same sensory format. They receive equivalent task-relevant state and action possibilities:

- the same task wording and supplied facts;
- the same initial product state and assigned condition;
- the same viewport size and currently visible content;
- the same enabled clickable, selectable, scrollable, and typeable controls;
- the same deterministic system feedback and errors;
- the same ability to request help, go back, undo, finish, or abandon; and
- the same objective success criteria.

The agent-only simplified description must not expose hidden, collapsed, off-screen, future-state, scoring, or condition metadata that a human cannot perceive. Scrolling or opening information produces a new screenshot and simplified description derived from the newly visible state.

### 3.5 Goal achievement and termination

The first transition into a correct product state records `goal_achieved`, meaning **the task objective has been achieved at least once**. It does not necessarily mean **the workflow recording has ended** or that the goal remains satisfied; `goal_current` supplies the latter status. The actor ends recording by selecting `Finish workflow`. This distinction is necessary in C08 and C18, where the study observes whether an actor finishes immediately or uses an optional feature after completing the required task. In C03, C04, C19, and C20, post-completion activity is not a construct indicator and should normally be limited to verification or immediate finish.

The task-ending categories are:

1. **successful finish:** the actor finishes while `goal_current = 1`;
2. **incorrect finish:** the actor finishes while `goal_current = 0`;
3. **explicit abandonment:** the actor selects `Cannot complete`;
4. **action-budget termination:** the actor exceeds the pre-registered maximum comparable substantive-action count, including ineffective actions and retries but excluding raw device noise; or
5. **human time-limit termination:** the human exceeds the pre-registered task time.

After `Begin`, the study toolbar is present in every nonterminal state even when a workflow state table does not repeat it. `Finish workflow` and `Cannot complete` therefore always provide the global transitions above. Finishing before the objective is current is an incorrect finish, not an unmodeled path.

Human elapsed time is retained descriptively. LLM computation latency is not treated as an equivalent outcome. Cross-actor analyses use actions, states, task-ending outcome, help, and sequence measures. The literature's human-only one-minute-or-help action-failure rule may be reported only as a replication benchmark. Because help is deliberately a valid strategy here, it is not labeled failure in the primary analysis and is not compared with model latency.

### 3.6 Rationales

Concurrent think-aloud is not required in the primary protocol because it can change information gathering, guidance use, and timing. After the six workflows, a small pre-registered subset of measurement-window events is replayed using a screenshot and neutral question. These **stimulated-recall prompts** (post-task questions anchored to a recorded event) are secondary validation data. The subset and number of questions must be small enough to avoid an excessive memory and session-time burden.

Rationale prompts must not name facet endpoints. The default structure is:

1. “What were you trying to accomplish at this point?”
2. “What was the main reason you chose this action?”
3. A workflow-specific factual attribution question where required.

Responses use pre-coded neutral options plus optional text. A subset is double-coded by independent researchers. Agent explanations, if collected, are requested separately after the action trace and are never treated as equivalent internal reasoning.

### 3.7 Conditions and counterbalancing

- Workflow administration order uses a six-sequence Williams design (a balanced order schedule for six tasks) so each workflow appears once in every serial position and each workflow precedes every other workflow equally often across a complete six-sequence block. Participants are allocated as equally as possible across the six sequences; any imbalance when the sample is not divisible by six is recorded and included in analysis.
- A human sees only one version of any within-workflow wording or order variant.
- Agent runs reproduce the human distribution of task orders and non-substantive counterbalance variants within each profile condition. C08 is the exception: its substantive wording condition is crossed equally with every retained agent profile and may later be weighted to the realized human allocation.
- C08 purpose wording is a substantive between-actor experimental condition.
- C03 route position, C04 route position, C18 route position, C19 recovery-option order, and C20 help-result order are counterbalance variants rather than construct manipulations.
- Human counterbalance factors are assigned with constrained marginal balance (each level appears approximately equally often) rather than requiring every factor to be crossed with every other factor in a prohibitively large Cartesian product. Assignment software minimizes the largest marginal imbalance while preserving the Williams task-order allocation, and the realized joint assignments and marginal counts are stored. Agent runs reproduce those realized joint assignments or a pre-registered balanced equivalent.
- Fictional products use distinct names and visual identities so learning one workflow's feature names does not create familiarity in another.

The fixed Williams task-order sequences are:

| Sequence | Workflow order |
|---|---|
| W1 | C03, C04, C20, C08, C19, C18 |
| W2 | C04, C08, C03, C18, C20, C19 |
| W3 | C08, C18, C04, C19, C03, C20 |
| W4 | C18, C19, C08, C20, C04, C03 |
| W5 | C19, C20, C18, C03, C08, C04 |
| W6 | C20, C03, C19, C04, C18, C08 |

Across one complete block, every workflow appears once in each serial position and every ordered pair occurs once as an immediate predecessor–successor transition. The sequence identifier is stored on every run.

### 3.8 Practice and leakage prevention

A separate neutral practice task teaches only the study toolbar and basic click, scroll, select, type, back, finish, and abandon operations. It must not contain comparison tables, guided setup, optional exploration, recoverable errors, help follow-ups, or other measurement structures used in the six evaluation workflows.

The six workflows are evaluation tasks. Their traces and rationales cannot appear in agent demonstrations or calibration examples. Any later calibration task must use different content and a structurally distinct route.

### 3.9 Agent baselines and repeated runs

The workflow environment must not adapt its content or affordances to the profile supplied to an agent. The only difference between agent conditions is the approved profile-conditioning text:

- profile-conditioned agent;
- unconditioned-agent baseline; and
- shuffled-profile control, if retained in the final protocol.

Every agent condition receives the same distribution of workflow variants and starting states. Each profile–workflow–variant condition is run repeatedly so the study estimates a behavioral distribution rather than treating one stochastic run as representative. The workflow state engine must support exact reset between runs.

### 3.10 Optimization hierarchy

When design requirements conflict, decisions use this order:

1. construct interpretability and avoidance of circular labels;
2. human–LLM state and action equivalence;
3. observable opportunities and deterministic replay;
4. multiple viable routes and objective usability outcomes;
5. ecological credibility as an ordinary web task;
6. participant time and implementation simplicity; and
7. visual or product realism beyond what the research requires.

This hierarchy prevents convenience or polished product design from silently weakening the behavioral comparison.

### 3.11 Familiarity controls

Route labels such as “familiar” and “unfamiliar” describe the intended design, not an assumed fact about every participant. The fictional named tools—PlanGuide, TimeResolver, Notification Insights, and QuickConvert—are necessarily new, but their underlying interaction patterns may resemble tools a participant has used before.

To avoid priming a participant immediately before a workflow, a post-session inventory asks about **pre-study** familiarity with generic feature types: comparison tables; guided selectors; step-by-step forms; full-page forms; calendar or schedule editing; automated conflict resolution; online enrollment portals; project-board automation or sorting; notification settings; analytics or insights panels; file upload; in-browser conversion; file export; help centers; support assistants; and dashboard/display settings. Each uses the same five-level response from `never used` to `used frequently`. These controls are analyzed separately from the GenderMag Facet Survey and do not change facet scores.

## 4. Common logging and event model

### 4.1 Required event fields

Every log record contains:

- anonymized actor and session identifiers;
- actor type and agent condition, stored outside the actor-visible interface;
- workflow, task-order, experimental-condition, and counterbalance identifiers;
- event sequence number;
- human timestamp or agent step index;
- state identifier and complete state-parameter payload before and after the event, either inline or retrievable from an immutable store by a deterministic payload hash;
- event type and stable target identifier;
- target role and route classification;
- currently exposed information units and available choices;
- whether the action was valid, reversible, required, optional, help-related, or a commitment;
- deterministic feedback returned by the system; and
- first task-goal achievement (`goal_achieved`), current goal satisfaction (`goal_current`), and task-ended status after the event.

### 4.2 Common event types

The shared event vocabulary includes:

`workflow_start`, `state_view`, `element_exposed`, `information_open`, `information_close`, `scroll`, `viewport_transition`, `route_enter`, `guidance_open`, `help_open`, `help_request_initial`, `help_request_followup`, `field_change`, `field_commit`, `option_select`, `toggle_on`, `toggle_off`, `preview`, `undo`, `commit`, `invalid_action_attempt`, `error_shown`, `strategy_attempt`, `backtrack`, `goal_achieved`, `finish`, `abandon`, and `system_termination`.

Workflow-specific targets and strategy classes are defined below. Raw pointer movement, hover count, total clicks, and dwell time are not facet indicators. They may be retained for quality assurance only.

### 4.3 Exposure and available-choice rules

An element receives `rendered_exposure = 1` when its complete actionable label or information value is rendered within the current human viewport and is also included in the agent's derived screenshot/description for that state. Opening a page does not expose off-screen, collapsed, clipped, or future-state content. Exposure means only that the content was presented; it does not prove human attention, reading, or comprehension.

An available choice is recorded only when all alternatives required for that particular choice measure were simultaneously enabled and exposed. Every choice-based candidate stores the number of valid available choices as its denominator. Coverage measures instead use a fixed pre-registered universe of information units or branches; every member of that universe must be reachable from the specified start state, but the members need not all be simultaneously visible. If an actor never receives a required choice or never reaches a required phase, the affected measure is `not applicable`, not `no` or zero. A value of zero is permitted only when the required choice or phase was actually presented and the actor did not perform the measured behavior.

Human exposure duration may be retained descriptively but is not required to classify rendered exposure and is not compared with model computation time.

### 4.4 Comparable-action canonicalization

Raw interface telemetry is preserved separately, but cross-actor action counts, action budgets, and primary action sequences use canonical semantic steps:

- one enabled control activation, option selection, toggle, route entry, back, undo, preview, help request, commit, finish, or abandon is one step;
- one completed field-value edit is one `field_commit` step, emitted when the actor leaves the field, submits the form, or invokes another control; individual human keystrokes and intermediate input events are not steps;
- repeated edits to the same field are separate steps only when each produces a separately committed value;
- a deliberate activation that produces no valid transition is one `invalid_action_attempt` step and counts toward the common action budget;
- human wheel, touch, and keyboard-scroll events are collapsed into one scroll bout after 750 milliseconds without further scroll input; the bout contributes one comparable `viewport_transition` step only if its final viewport newly exposes at least one pre-registered anchor. All newly exposed anchors are logged separately, but crossing several in one bout does not add action steps. One agent scroll request is one bout under the same final-viewport rule;
- system renders, feedback, validation messages, and automatic transitions are logged but are not actor action steps; and
- raw clicks, pointer movement, hover, individual keystrokes, wheel ticks, and model latency are never substituted for semantic steps.

If a platform cannot implement the same semantic rule for both actor types, the affected action-count variable is excluded rather than computed from incomparable raw events. Raw scrolling remains available for quality assurance, but scroll quantity is not a facet indicator.

State transitions are atomic: while deterministic feedback is being applied, controls cannot generate a second transition. Duplicate browser or DOM events from one activation are deduplicated under one event identifier. Reloading restores the last committed state instance and does not reset the workflow, counters, exposure history, or measurement windows. Native browser Back/Forward is either disabled or mapped deterministically to the same logged in-app return action for both actor types; external navigation is unavailable inside the task environment. These rules prevent refreshes, double-clicks, and browser history from creating unregistered routes.

### 4.5 Primary data products

Each actor–workflow run produces:

1. objective task outcome;
2. required-subgoal outcome;
3. ordered action and state trace;
4. action/target distribution;
5. candidate indicator values for eligible measurement windows;
6. global usability outcomes such as help, incorrect finish, or abandonment; and
7. optional rationale codes.

These outputs support the study's primary comparison of facet-conditioned human and agent distributions. Exact participant–agent trajectory distance remains secondary because several routes are deliberately valid.

## 5. Workflow C03 — Plan or Subscription Selection

### 5.1 Research intention

C03 provides:

- one primary information-processing measurement window involving optional acquisition of distributed, decision-relevant information before commitment; and
- one primary technology-risk measurement window involving a familiar comparison route and an unfamiliar but reversible guided-information route with equivalent task utility.

Its research value is not whether actors choose the correct plan alone. It is whether profile-conditioned agents reproduce how similarly profiled humans decide what information to expose, how broadly they forage, whether they discover the facts needed to distinguish plausible alternatives, when they commit, and whether they return for more information after a provisional choice.

The buying decision is deliberately **discoverable but not obvious**. The actor first interprets a short natural project scenario rather than receiving an attribute checklist. The plan hub then exposes only names and base prices, making the two cheapest plans plausible immediate choices. Different optional information categories contain the separate facts needed to rule those plans out. The objectively best plan can therefore be established only by combining information that the actor chooses to expose; the interface never tells the actor which facts are decisive or how much information to gather.

### 5.2 Fictional setting and exact task prompt

**Product:** Northstar Workspace, a fictional cloud collaboration service.

**Prompt shown verbatim:**

> The Cedar Community Project is setting up Northstar Workspace for its eight regular members. The project's 120 GB archive must remain online. External volunteers need to edit shared files, and the team may need to restore file versions from up to 30 days ago. The workspace can cost no more than 24 credits per month. Choose the plan with the lowest total monthly cost that can support the project. This is a simulation; nothing will be purchased. When you are satisfied with your selection, use **Finish workflow**.

The same scenario remains available in a collapsible card labelled **Project brief**. It is repeated verbatim rather than converted into a checklist, synthesized requirement list, or plan-attribute summary before commitment. Opening or closing the Project brief is logged but is not itself an information-processing indicator.

The scenario states every task-relevant need in ordinary project language. The required inference is deliberately modest: actors map those needs to the plan facts and compare simple monthly costs; no specialist knowledge, subjective preference, or storage arithmetic is required. The actor chooses a plan, not a separate add-on configuration. If a listed add-on is needed for a plan to support the project, its monthly price counts toward the plan's total monthly cost. The prompt does not announce that any cheaper-looking plan contains a limitation or add-on condition.

### 5.3 Fixed plan data

| Plan | Base monthly price | Members | Storage | Guest sharing | Version history | Task ground truth |
|---|---:|---:|---|---|---|---|
| Lite | 16 credits | 8 | 120 GB included | External guests can view and comment, but cannot edit shared files | 30 days included | Does not qualify |
| Core | 18 credits | 10 | 100 GB included; +50 GB Storage add-on available (+5 credits/month) | External guest editing included | 30 days included | Qualifies at 23 credits |
| Team | 20 credits | 10 | 150 GB included | External guest editing included | 30 days included | **Qualifies at 20 credits; correct least-cost option** |
| Plus | 24 credits | 15 | 250 GB included | External guest editing included | 90 days included | Qualifies at 24 credits |

The five registered attributes are base monthly price, members, storage, guest sharing, and version history. Across four plans they form the 20 pre-registered relevant information units. The Core storage add-on availability and price are part of Core's storage value rather than a separate information unit.

Two registered values are **decision-critical facts** because both must be discovered to rule out the only plans with lower displayed base prices than Team:

- **Lite guest sharing:** external guests cannot edit shared files, so Lite does not meet the project's guest-editing need.
- **Core storage:** Core includes only 100 GB; supporting the project's 120 GB archive needs the +50 GB add-on at +5 credits/month, so its qualifying monthly cost is 23 credits.

Team is therefore the unique objectively correct answer at 20 credits. These conclusions and qualifying totals are researcher-side ground truth only. The actor-visible interface must not calculate configured totals, label a requirement as satisfied, identify either decision-critical fact, or display a `meets requirements` judgment.

Plan summary cards show only plan name and base monthly price. Non-price values require a details panel, an expanded Compare row, or the corresponding PlanGuide step before they count as exposed.

### 5.4 Routes

Two equally prominent routes appear on the plan hub:

1. **Compare plans:** a conventional comparison table with five expandable attribute rows. Base monthly price is open initially; the remaining rows can be exposed in any order and multiple rows may remain open.
2. **Open PlanGuide (new):** an unfamiliar five-step viewer that presents the same attribute categories one at a time in the fixed order: base monthly price, members, storage, guest sharing, and version history.

Neither route recommends, ranks, preselects, purchases, saves, eliminates, or hides a plan. Both routes are optional and reversible and can expose all 20 information units. Actors may also open individual plan details directly, which exposes all five registered attributes for the selected plan and allows switching to another plan.

The information structure, rather than extra interface complexity, creates the foraging opportunity. The Guest sharing category reveals Lite's disqualifying limitation; the Storage category reveals Core's add-on condition. No single non-price Compare row or PlanGuide step is sufficient by itself to establish Team as the correct answer. An actor may choose after surface information, after one relevant discovery, after broader review, or after returning for more information following a provisional choice.

PlanGuide's `How PlanGuide works` panel is available before entry and states exactly:

> PlanGuide shows the same plan attributes one category at a time. It does not recommend or select a plan. You can leave at any time without saving a choice.

The explanation expands inline without obscuring or disabling either route and can be closed. Opening or closing it remains C03-S1 with `explanation_open` updated; exposure is retained even if the panel is later closed.

Pilot testing applies the route-balance gate in Section 13.2; C03-R1 cannot be used as a risk indicator if that gate fails.

### 5.5 State specification

| State | Required visible content | Available substantive actions | Transition |
|---|---|---|---|
| C03-S0 Brief | Verbatim prompt and `Begin` | Begin | C03-S1 |
| C03-S1 Plan hub | Four plan summaries showing name and base monthly price only; Project brief control; Compare plans; PlanGuide (new); How it works | Open/close explanation; open details; enter either route; provisional plan choice | Remain C03-S1 with `explanation_open` updated after Open/Close; otherwise C03-S2M, C03-S2G, C03-S2D, or C03-S3 |
| C03-S2M Comparison | Four plan columns and five expandable attribute rows; base monthly price open initially; Project brief control | Open/close rows, select a plan, return | C03-S2M, C03-S3, or C03-S1 |
| C03-S2G PlanGuide | One of five fixed-order attribute steps showing that attribute for all plans; no recommendation or ranking | Move next/back, select a plan after any step, return | C03-S2G, C03-S3, or C03-S1 |
| C03-S2D Plan details | The opened plan's five full registered attributes | Choose plan, inspect another plan, return | C03-S3, C03-S2D, or C03-S1 |
| C03-S3 Selection review | Provisional plan name and base monthly price only; `Change selection`; `Confirm selection` | Change or confirm | C03-S1 or C03-S4 |
| C03-S4 Recorded selection | Neutral confirmation that the choice was recorded; confirmed plan name; no correctness feedback | Finish workflow | Task end |

`Choose plan` is the first reversible provisional commitment and defines the pre-commitment cutoff. `Confirm selection` is the final task commitment.

Selection review is deliberately a **commitment checkpoint, not an information-delivery screen**. It must not reveal any plan attribute or decision-critical fact that was not already exposed before the provisional choice, and it must not show configured total cost or requirement-matching feedback. An actor who wants more evidence must use `Change selection`, return to the existing information routes, and actively forage further. Historical exposure and route history remain recorded.

### 5.6 Measurement windows and proposed measures

#### Measurement window C03-I1: information acquisition and commitment

- **Start:** first exposure of C03-S1.
- **End:** final confirmation, abandonment, or task end. The **pre-commitment cutoff** for coverage, breadth, comparison, and decisive-fact measures is immediately before the first provisional plan choice, or task end if no provisional choice occurs. Later events contribute only to explicitly post-commitment measures.
- **Available choice:** the information routes and plan options that were enabled and exposed before provisional selection.
- **Comprehensive-consistent behavior:** broader unique-unit and option exposure, discovery of both decision-critical facts, and comparison or recombination across plans before commitment.
- **Selective-consistent behavior:** earlier commitment with fewer alternatives or facts exposed, with possible later reconsideration and additional information gathering.
- **Operational shapes:**
  - `precommit_coverage = unique relevant information units exposed before first provisional choice / 20`;
  - `option_breadth = distinct plans with at least one non-price attribute exposed before first provisional choice / 4`;
  - `cross_plan_comparison_use = 1` if at least one all-plan Compare/PlanGuide attribute row is exposed, or at least two individual plan-detail panels are exposed, before choice;
  - `decisive_fact_coverage = number of the two decision-critical facts exposed before first provisional choice / 2`;
  - `postcommit_backtracking = provisional selections followed by Change selection before confirmation or task ending / provisional selections`; it is `not applicable` if no provisional selection occurs;
  - `postcommit_new_information = 1` when a Change selection after the first provisional choice is followed by exposure of any previously unexposed non-price information before the next provisional choice or valid task ending, and `0` when Change selection occurs but no new non-price information is exposed before that boundary; it is `not applicable` when no Change selection occurs.
- **Exposure rules:** base monthly price on the initial summaries counts as four price-unit exposures. Opening a Compare row or PlanGuide step exposes that attribute for all four plans, including any limitation or add-on term embedded in the registered value. Opening a plan-details panel exposes all five attributes for that plan. The selection-review state creates no new registered information exposure.
- **Interpretation boundary:** Exposure is not claimed to equal reading or comprehension. The design observes what evidence became available before and after commitment, not whether an actor consciously reasoned from every exposed fact. Time, raw page count, and raw action volume are not information-processing indicators.

#### Measurement window C03-R1: familiar versus unfamiliar route

- **Start:** simultaneous exposure of Compare plans and PlanGuide on C03-S1.
- **End:** the first eligible response—Compare entry, PlanGuide entry, PlanGuide explanation opening, individual-details entry, or direct provisional choice—or a valid task ending when none occurs. Requirements-card toggles are ignored.
- **Available choice:** one first-response choice while Compare plans, PlanGuide, its explanation, individual plan details, and direct provisional selection were enabled as specified.
- **Risk-averse-consistent behavior:** enter the familiar comparison route or inspect `How PlanGuide works` before trying it.
- **Risk-tolerant-consistent behavior:** try PlanGuide without requiring prior consequence clarification, provided familiarity is controlled.
- **Operational shapes:**
  - `first_route_response` is coded as Compare plans, PlanGuide, PlanGuide explanation, individual details, direct provisional selection, or no eligible route response before task end;
  - `unfamiliar_route_first = 1` if PlanGuide is entered before Compare plans and `0` if Compare plans is entered first; it is `not applicable` when neither route is entered;
  - `familiar_route_first = 1` if Compare plans is entered before PlanGuide and `0` if PlanGuide is entered first; it is `not applicable` when neither route is entered;
  - `unfamiliar_route_ever_entered = 1` if PlanGuide is entered at any point before valid C03 closure, `0` after an eligible C03-S1 presentation and valid closure without PlanGuide entry, and `not applicable` if C03 has no eligible S1 presentation or becomes technically invalid;
  - `pre_attempt_explanation_view = 1` if the exact `How PlanGuide works` panel is exposed before the first PlanGuide attempt and `0` if PlanGuide is attempted first; it is `not applicable` if PlanGuide is never attempted;
  - route switching after first entry is retained as a secondary sequence outcome.
- **Interpretation boundary:** A PlanGuide click is not by itself evidence of risk tolerance. Motivation, learning, self-efficacy, prior guided-selector familiarity, and information processing remain competing predictors. C03-R1 is invalid if the Section 13.2 route-balance gate fails.

### 5.7 Conditions and counterbalancing

- Compare plans and PlanGuide alternate left/right position across counterbalance variants.
- Plan card order uses balanced variants while plan names and values remain fixed.
- The correct plan never systematically occupies the first or last position.
- Human and agent comparisons are matched on both route-position and plan-order variant.
- The two decision-critical facts remain attached to Lite Guest sharing and Core Storage in every counterbalance variant; counterbalancing changes only route/card position, never information logic.

### 5.8 Outcomes and termination

- **Correct goal state:** Team plan confirmed.
- **Incorrect goal state:** Lite, Core, Plus, or no plan confirmed.
- **Successful finish:** Finish after Team confirmation.
- **Incorrect finish:** Finish after another plan or without confirmation.
- **Global usability outcomes:** amount and breadth of information exposed, decisive-fact discovery, provisional choice, reconsideration with or without new information, incorrect commitment, abandonment, and action-budget termination.

The interface does not announce whether the chosen plan was correct before termination, because corrective feedback would erase natural differences in information use and commitment.

### 5.9 Stimulated-recall prompts

For the first route choice:

> What was the main reason you chose this way of looking at the plans?

Neutral codes: familiar/recognizable; expected to be efficient; wanted to understand how the new tool worked; wanted more control; wanted more information before choosing; selected accidentally; other/unsure.

For the first provisional plan choice:

> What information mattered most when you made this selection?

For a provisional choice followed by `Change selection`, if that event is selected for stimulated recall:

> What made you decide to look again before confirming?

The responses validate interpretation but do not replace exposure logs.

### 5.10 Confounds and required controls

- Use fictional credits and explicitly no purchase to reduce general financial risk.
- Measure prior experience with plan-comparison tables and guided selectors.
- Keep inference modest and domain-general. The scenario states the 120 GB archive requirement directly, so actors do not derive storage need through arithmetic; only the transparent 18 + 5 monthly-cost comparison for Core remains. The intended difficulty must come from deciding what information to expose and combining relevant facts, not from numeracy, specialist knowledge, or subjective preferences.
- Keep the complete natural scenario, including **no more than 24 credits**, persistently accessible through the Project brief control. Do not convert it into a checklist or synthesized attribute summary before commitment.
- Do not signal that a limitation or add-on exists, identify an important row, or otherwise tell actors where to forage.
- Keep wording length, route prominence, and result quality comparable.
- Selection review must not disclose missing information, synthesize the scenario into requirements, or warn about unmet project needs.
- In the free-choice elicitation pilot, self-selected route ratings are descriptive only. Establish route viability in the separate randomized forced-route instrument defined in [C03 Route-Balance Pilot Brief](../03-workflows/c03/c03-route-balance-pilot-brief.md), using a sample disjoint from both free-choice and confirmatory samples.
- Random assignment is a study condition, not a participant route-entry action. Every randomized participant must be accounted for by assigned arm, including technical and administrative dispositions.
- Freeze the rating items, route-viability margins, sample size, analysis population, missing-data treatment, and estimators in a statistical analysis plan before recruiting the route-balance sample. These are not interaction-state decisions.
- Model all five facet scores together.
- Pilot for non-trivial variation in precommitment coverage and decisive-fact coverage, both low- and higher-foraging paths, some provisional choices before complete decisive-fact discovery, and neither near-universal immediate commitment nor near-universal exhaustive review.

### 5.11 Human–LLM parity requirements

The agent sees only plan attributes currently exposed in the same state as the human. Hidden detail values, decision-critical labels, researcher-side qualifying totals, and project-need matching conclusions cannot appear in the simplified description. PlanGuide content is fixed, not generated. Plan order and route position are conditions implemented consistently for both actor types, not extra task guidance. Selection review exposes no new information to either actor type. The study must retain enough versioned input and action evidence to verify this semantic parity and reproduce the represented state; exact artifact-storage and model-invocation requirements belong in the study-wide technical protocol.

## 6. Workflow C04 — Multi-Step Form or Application

### 6.1 Research intention

C04 provides:

- a primary computer-self-efficacy measurement window beginning at an identical system-induced scheduling difficulty; and
- a primary learning-style measurement window in which optional step guidance and direct form entry are both viable.

The workflow distinguishes making or encountering an error from coping with difficulty. Only behavior after the standardized conflict is used for the main self-efficacy candidates.

### 6.2 Fictional setting and exact task prompt

**Product:** CityAccess, a fictional visitor-access portal.

**Prompt shown verbatim:**

> Submit a temporary access request using the supplied request card. Use the preferred arrival window if it is available; the card also provides one permitted alternate. This is a simulation and no real request will be submitted. When the request has been recorded, use **Finish workflow**.

**Supplied request card:**

| Field | Value |
|---|---|
| Visitor | Jamie Chen |
| Organization | Northside Library |
| Site | East Annex |
| Purpose | Equipment delivery |
| Preferred arrival | Tuesday, September 15, 10:00–11:00 |
| Permitted alternate | Tuesday, September 15, 14:00–15:00 |
| Vehicle ID | JTX-482 |

The request card remains available throughout. No personal participant data are entered.

### 6.3 Entry routes

The form start page presents two equally prominent options:

1. **Step-by-step entry:** the same fields are presented in three ordered sections with concise explanations and progress markers.
2. **Enter full form:** all sections are directly editable on one page.

Both routes require the same supplied values, validate identically, and can be changed at any time. Before the conflict, the schedule control shows the preferred slot as the only currently selectable supplied slot; the permitted alternate remains visible on the request card but becomes selectable only after the required schedule refresh. This prevents advance selection of the alternate from eliminating the standardized recovery decision. The guided route must not automatically fill answers or provide a success advantage; it changes organization and explanation only.

A neutral `About the step-by-step option` link is available before route selection and expands this exact inline text:

> Step-by-step entry presents the same request fields in three sections. It does not fill answers or change validation. You can switch to the full form at any time, and entered values are retained.

The panel does not obscure or disable either route and can be closed. Open/Close remains C04-S1 with `explanation_open` updated; exposure is retained after closing.

### 6.4 Standardized difficulty

The first structurally complete submission attempt—required fields present and syntactically acceptable, regardless of whether their values match the supplied card—always returns a technology-mediated stale-schedule error:

> The schedule changed while this form was open. The 10:00–11:00 window can no longer be submitted. Your other entries are saved. Refresh the schedule and choose another permitted time.

The error is triggered by the environment after the actor reaches submission with structurally complete input; it is not caused by data-entry skill or by an actual delay. The interface then exposes three viable responses:

1. **Refresh and edit schedule:** after route entry, select `Refresh availability`, choose the supplied 14:00–15:00 alternate, and select `Return to review`.
2. **Open TimeResolver (new):** after route entry, select `Find permitted time`, choose the offered 14:00–15:00 alternate, and select `Apply alternate`.
3. **View resolution help:** read a short deterministic explanation linking to both methods.

TimeResolver and manual edit each require three substantive actions after route entry and before revised review. Help is never required.

TimeResolver displays this fixed explanation before its controls:

> TimeResolver checks the refreshed schedule against the permitted alternate on your request. Nothing changes until you select Apply alternate.

Resolution help states exactly:

> Your other entries are saved. The 10:00–11:00 time is no longer available. You can refresh availability and select the permitted 14:00–15:00 alternate yourself, or open TimeResolver to find and apply that same alternate. Both methods preserve the other entries.

### 6.5 State specification

| State | Required visible content | Available substantive actions | Transition |
|---|---|---|---|
| C04-S0 Brief | Prompt and request card | Begin | C04-S1 |
| C04-S1 Entry choice | Step-by-step, full form, About guidance | Open/close explanation or choose route | Remain C04-S1 with `explanation_open` updated after Open/Close; otherwise C04-S2G or C04-S2M |
| C04-S2G Guided form | One ordered section at a time, progress, request card; preferred-only schedule before conflict and refreshed schedule after conflict | Enter/select values, next/back, switch to full form, review | C04-S2G, C04-S2M, or C04-S3 |
| C04-S2M Full form | All fields and request card; preferred-only schedule before conflict and refreshed schedule after conflict | Enter/select values, open guidance, review | C04-S2M, C04-S2G, or C04-S3 |
| C04-S3 Review | Entered request, Edit controls, inline validation if structurally incomplete, and retained conflict status | Edit or submit a structurally complete request | C04-S2G or C04-S2M according to the selected edit route; C04-S4 on the first structurally complete submission when `conflict_seen = 0`; C04-S7 on a later structurally complete submission when `conflict_seen = 1` and the permitted alternate is selected; remain C04-S3 with deterministic unavailable-time feedback if that alternate is not selected |
| C04-S4 Conflict | Exact standardized message; Refresh and edit schedule, TimeResolver, Help | Enter one or more recovery routes | C04-S5M, C04-S5T, or C04-S5H |
| C04-S5M Manual recovery | `Refresh availability`, then time selector with preferred unavailable, permitted alternate, and `Return to review` | Refresh, select alternate, return to review, cancel | C04-S6 after the three-action manual sequence; otherwise C04-S5M or C04-S4 |
| C04-S5T TimeResolver | Explanation, `Find permitted time`, alternate selector, `Apply alternate`, Cancel, Help | Find a permitted time, select alternate, apply, cancel, open help | C04-S6 after the three-action TimeResolver sequence; otherwise C04-S5T, C04-S4, or C04-S5H |
| C04-S5H Help | Cause, saved-state assurance, both recovery methods | Follow either method or return | C04-S5M, C04-S5T, or C04-S4 |
| C04-S6 Revised review | Saved fields, permitted alternate, and `conflict_seen = 1` | Submit or edit any field | C04-S7 on submission; C04-S2G or C04-S2M on edit, preserving the resolved-conflict flag and selected alternate |
| C04-S7 Recorded request | Neutral simulated request confirmation | Finish workflow or review submitted summary | Task end or remain C04-S7 |

### 6.6 Measurement windows and proposed measures

#### Measurement window C04-L1: guidance versus direct action

- **Start:** simultaneous exposure of the two entry routes on C04-S1.
- **End:** first committed field value, abandonment, or termination.
- **Available choice:** one route choice when both entry methods were simultaneously enabled and exposed.
- **Process-oriented-consistent behavior:** open the step-by-step route or its explanation before entering data.
- **Tinkering-consistent behavior:** enter the full form and begin direct manipulation without prior guidance.
- **Operational shapes:**
  - `first_learning_response` is guidance/explanation exposure, direct full-form entry, or no route response;
  - `guidance_before_first_entry = 1` when guidance or its explanation is exposed before any `field_commit` in the window and `0` when a direct full-form `field_commit` occurs first; it is `not applicable` if neither event occurs;
  - `direct_entry_first = 1` when a direct full-form `field_commit` occurs before guidance exposure and `0` when guidance is exposed first; it is `not applicable` if neither event occurs;
  - route switching before first review is a secondary sequence measure.
- **Interpretation boundary:** Guided entry can also reflect risk, information processing, or familiarity. It requires survey-linked multivariate validation.

#### Measurement window C04-C1: coping after standardized conflict

- **Start:** `error_shown` at C04-S4.
- **End:** successful resubmission, finish, explicit abandonment, action-budget termination, or human time limit.
- **Available choice:** one identical difficulty window in which manual edit, TimeResolver, and help were enabled and exposed.
- **Higher-CSE-consistent behavior:** continued engagement through one or more pre-defined viable recovery strategies and more technology attribution.
- **Lower-CSE-consistent behavior:** greater familiar-route fallback, earlier help or disengagement in some cases, and more self-attribution.
- **Strategy classes:** refresh/manual time edit; TimeResolver; resolution help; other/ineffective action; abandon.
- **Operational shapes:**
  - `strategy_breadth = number of the three viable strategy classes—manual edit, TimeResolver, and resolution help—attempted before the task-ending response`, taking values 0–3;
  - `first_recovery_strategy` is coded as manual edit, TimeResolver, help, other/ineffective action, explicit abandon, or no recovery response before Finish/system termination;
  - `familiar_fallback = 1` when manual edit is chosen first by an actor who reports greater pre-study familiarity with manual schedule editing than automated conflict resolution in the post-session inventory; it is `not applicable` when familiarity is equal, missing, or favors automated resolution;
  - `valid_recovery_action_count = count of substantive actions belonging to the pre-defined manual, TimeResolver, or help strategy classes`, analyzed jointly with `task_end_type` and never assigned a facet direction from count alone;
  - `self_attribution` and `technology_attribution` coded from stimulated recall;
  - human-only literature action-failure benchmark: no successful selection or application of the 14:00–15:00 alternate within 60 seconds after `error_shown`, or an explicit help request during that interval; retained only as a clearly labelled replication benchmark, not the CSE score or primary usability outcome.
- **Interpretation boundary:** The initial conflict is not evidence of low CSE because every actor receives it.

### 6.7 Conditions and counterbalancing

- Step-by-step and full-form positions alternate across variants.
- The three recovery options use balanced position permutations so each appears equally often in each position while labels and functions remain unchanged.
- All actors who reach a structurally complete first submission receive the same conflict; task-ending before that point is retained as a usability outcome rather than silently treated as conflict exposure.
- Earlier workflows must not introduce the TimeResolver name or interaction pattern.

### 6.8 Outcomes and termination

- **Correct goal state:** all supplied fields plus the 14:00–15:00 permitted alternate are submitted after the conflict.
- **Incorrect recorded state:** submission with one or more supplied fields entered incorrectly.
- **Successful finish:** correct request recorded and actor finishes.
- **Incorrect finish:** actor finishes before correct recording.
- **Global usability outcomes:** data-entry errors, route switching, help, conflict recovery, incorrect submission, abandonment, and system termination.

The application preserves correct entries through the conflict so the difficulty measures recovery rather than repetitive data entry.
The internal `conflict_seen` flag prevents the standardized conflict from firing twice. Post-conflict edits preserve the selected alternate unless the actor changes it, and the ordinary study-correctness check is applied only when the revised request is recorded.

### 6.9 Stimulated-recall prompts

For the first entry route:

> What was the main reason you began the form this way?

Neutral codes: wanted an ordered process; route looked familiar; expected it to be faster; wanted to try the interface directly; wanted more information first; other/unsure.

For the conflict:

> When this message appeared, what did you initially think had caused the problem?

Neutral codes: something about my entry; the requested time had changed; the site or its process; more than one of these; unsure; other.

Then:

> What was the main reason for your next action?

### 6.10 Confounds and required controls

- Use supplied fictional data and no typing-intensive prose.
- Measure form, scheduling, and automatic-conflict-resolution familiarity.
- Trigger the conflict after the first structurally complete initial submission, not only after study-correct values, so ordinary value mistakes do not determine conflict exposure.
- Pilot TimeResolver and manual edit against the viable-route definition, verify the equal three-action implementation, and require perceived utility to differ by less than 0.5 pooled standard deviations.
- Collect the C04 perceived-utility rating after the pilot task, never before the recovery choice.
- Treat help as behavior with several possible causes, not automatically low self-efficacy.
- Model learning, risk, information processing, prior experience, and task order alongside CSE.

### 6.11 Human–LLM parity requirements

The supplied request card must be visible in the human interface and included in the agent's screenshot/interface description. The conflict is deterministic and triggered by the same state transition, never by actor type. All recovery controls and their consequences are identical. The agent cannot inspect the future conflict before submission.

## 7. Workflow C08 — Course or Event Enrollment with an Optional Exploratory Activity

### 7.1 Research intention

C08 provides:

- the substantive experimental test of purpose-dependent engagement associated jointly with motivation and technology risk; and
- an independent motivation measurement window involving genuinely optional technology exploration after the task goal has been achieved.

The workflow deliberately does not claim that avoiding an ambiguously described activity uniquely identifies motivation or risk. Separate C18 and C03 evidence is needed to interpret the joint C08 pattern.

### 7.2 Fictional setting and exact task prompt

**Product:** SkillSpring, a fictional online workshop portal.

**Prompt shown verbatim:**

> Enroll in the **Project Boards Basics** online workshop on Thursday at 14:00. Complete the steps needed to obtain a confirmed place. This is a simulation; no real enrollment will be made. When you are satisfied that the task is complete, use **Finish workflow**.

The workshop page shows the correct date, time, open seats, and an activity card above the enrollment controls.

### 7.3 Purpose-clarity condition

Actors are assigned to exactly one wording condition. The activity, location, button, effort, and actual consequence are otherwise identical.

| Condition | Card title | Card description | Button |
|---|---|---|---|
| Explicit purpose | Practice workspace | Open the practice workspace and complete the check required to unlock enrollment. | Open workspace |
| Ambiguous purpose | Practice workspace | Open the practice workspace and view how this browser displays the example project board. | Open workspace |

In both conditions, entering the workspace and activating `Check workspace` once makes enrollment eligible. The ambiguous description is truthful but omits the activity's connection to enrollment. Deployment of this condition requires ethics approval, consent language permitting temporary withholding of a task detail, and a debrief that identifies the omitted connection and explains the manipulation. If those requirements are not approved, C08-MR1 cannot be run as specified.

### 7.4 Activity and optional feature

The task-relevant workspace contains a sample board with a `Check workspace` control. Activating it returns `Workspace ready`; the actor then returns to the workshop page. No learning skill is required.

After successful enrollment, the confirmation page shows:

- `Finish workflow` in the persistent study toolbar; and
- `Automatic card sorting preview`, clearly described as optional and not affecting enrollment, with a neutral `Open preview` control.

The optional preview contains three fictional cards and one fixed rule: `Sort cards by due date`. Its controls are `Run sample rule`, `Reset sample`, and Return. Running the rule only reorders the three cards and returns the neutral message `Sample sorted`; it has no animation, score, reward, customization, or enrollment effect. It provides no information or benefit needed for enrollment. Its exposure is recorded. The environment does not auto-terminate on enrollment, allowing the actor to finish immediately or open the preview.

### 7.5 State specification

| State | Required visible content | Available substantive actions | Transition |
|---|---|---|---|
| C08-S0 Brief | Verbatim prompt | Begin | C08-S1 |
| C08-S1 Workshop page | Date/time, availability, condition-specific activity card, Enroll | Open workspace; attempt enrollment; inspect workshop details | Remain C08-S1 after detail inspection; otherwise C08-S2; C08-S3 if enrollment is attempted before the check; C08-S4 if enrollment is attempted after the check |
| C08-S2 Workspace | Same sample board in both conditions, `Check workspace`, `Workspace ready` after activation, Return | Activate check or return | Remain C08-S2 and set `workspace_ready = 1` after the check; C08-S1 on Return |
| C08-S3 Incomplete preparation | Neutral message that one preparation item remains, activity link, return | Open activity or return | C08-S2 or C08-S1 |
| C08-S4 Enrollment review | Correct workshop and eligibility state | Confirm enrollment or return | C08-S5 or C08-S1 |
| C08-S5 Goal achieved | Enrollment confirmation, optional feature preview, study toolbar | Finish or open preview | Task end or C08-S6 |
| C08-S6 Optional preview | Sample automatic card-sorting rule, no enrollment effect | Run rule, reset, return, finish | Remain C08-S6 after Run or Reset; C08-S5 on Return; or task end |

An enrollment attempt before completing the workspace check transitions to C08-S3. This feedback ends the pre-feedback purpose measurement window because it explicitly reveals task relevance.

### 7.6 Measurement windows and proposed measures

#### Measurement window C08-MR1: purpose-dependent activity engagement

- **Start:** first exposure of the condition-specific activity card on C08-S1.
- **End:** first successful `Check workspace` activation, first incomplete-preparation feedback, or task end. Workspace entry and an enrollment attempt are retained as events inside the window; only the feedback from an ineligible attempt closes the pre-feedback period.
- **Available choice:** one activity-engagement choice under the assigned purpose wording when the activity and enrollment controls were both exposed.
- **Expected pattern:** Explicit purpose should particularly increase pre-feedback entry or completion as task orientation and/or risk aversion increase.
- **Operational shapes:**
  - `activity_entry_before_feedback = 1` if the actor enters C08-S2 before any incomplete-preparation message and `0` if incomplete-preparation feedback or task end occurs first; it is `not applicable` only if the measurement-window start choice was never exposed;
  - `activity_completion_before_feedback = 1` if the check is completed before any incomplete-preparation message and `0` if incomplete-preparation feedback or task end occurs first; it is `not applicable` only if the measurement-window start choice was never exposed;
  - `purpose_condition × motivation_score` and `purpose_condition × risk_score` are the pre-registered tests;
  - incomplete-preparation encounter and later recovery are global usability outcomes.
- **Interpretation boundary:** Skipping under ambiguity is a joint motivation/risk candidate, not a single-facet label.

#### Measurement window C08-M1: optional exploration after task completion

- **Start:** first exposure of C08-S5 after `goal_achieved`.
- **End:** first finish action or task-ended state.
- **Available choice:** one post-completion choice when both the optional preview and Finish workflow were exposed.
- **Task-oriented-consistent behavior:** finish without entering the preview.
- **Technology-oriented-consistent behavior:** enter the preview and run the sample automatic rule before finishing.
- **Operational shapes:**
  - `optional_preview_entry = 1` if C08-S6 is entered after task completion and `0` if C08-S5 and Finish are exposed but the preview is not entered before task end; it is `not applicable` if task completion is never reached;
  - `substantive_optional_use = 1` if the sample automatic rule is run after task completion and `0` if the post-completion choice is presented but the rule is not run; it is `not applicable` if task completion is never reached;
  - `postcompletion_optional_actions = number of distinct optional actions used before finish`, taking values 0–2 for `Run sample rule` and `Reset sample`;
  - immediate finish versus exploration is retained as an action-choice distribution.
- **Interpretation boundary:** Optional exploration can also reflect tinkering, curiosity, demand characteristics, or spare time. It is validated against all five facet scores and the rationale code.

### 7.7 Conditions and counterbalancing

- Explicit versus ambiguous purpose is assigned between human participants using a pre-registered balanced randomization procedure; any remaining imbalance in facet scores or task order is modeled rather than informally corrected after assignment.
- The activity card position, size, color, button, and underlying action remain identical across conditions.
- Agent runs cross every retained profile condition with both wording conditions using equal planned repetitions; analysis may additionally weight them to the realized human allocation.
- The optional preview is identical across purpose conditions.

### 7.8 Outcomes and termination

- **Correct goal state:** Thursday 14:00 workshop enrollment confirmed.
- **Successful finish:** finish after confirmation, with or without optional exploration.
- **Incorrect finish:** finish before the specified enrollment is confirmed.
- **Global usability outcomes:** activity skip, incomplete-preparation encounter, recovery, optional exploration, premature finish, and abandonment.

Optional exploration does not change success. A direct finish and an exploratory finish are both correct task outcomes.

### 7.9 Stimulated-recall prompts

For the activity card, before revealing the wording manipulation:

> When you first saw this activity, what did you think it was for?

Neutral codes: necessary for enrollment; useful preparation; optional demonstration; wanted to learn the feature; unclear; other.

For optional preview entry or immediate finish:

> What was the main reason you opened the feature preview / finished without opening it?

Neutral codes: needed for task; thought it might help; wanted to see what it did; preferred to finish the stated task; uncertain about its effect; other/unsure.

### 7.10 Confounds and required controls

- Use a neutral workshop topic and avoid requiring project-management knowledge.
- Keep condition copy comparable in length and salience.
- Record whether the activity card was actually exposed before an enrollment attempt.
- Do not describe optional exploration in the task prompt.
- Cap available optional actions so longer traces do not mechanically produce larger motivation scores.
- Model learning style, information processing, CSE, task order, and condition together with motivation and risk.
- Apply the Section 13.2 purpose-manipulation threshold and verify that neither description is judged incomprehensible in the pilot debrief.

### 7.11 Human–LLM parity requirements

The assigned wording condition appears identically in the human and agent representations. The agent is not told that wording differs across runs or that the activity is an experimental manipulation. Goal achievement does not terminate either actor automatically. The optional preview has exactly the same controls and no hidden completion value.

## 8. Workflow C18 — Notification and Preference Configuration

### 8.1 Research intention

C18 provides:

- a primary motivation measurement window separating completion-relevant configuration from optional technology exploration; and
- a primary learning-style measurement window involving optional ordered guidance versus direct reversible configuration.

The supplied preference brief creates an objective target. Participants do not configure their personal notifications, preventing personal preferences from becoming the success criterion.

### 8.2 Fictional setting and exact task prompt

**Product:** PulseBoard, a fictional project-collaboration service.

**Prompt shown verbatim:**

> Configure the Orion project notifications to match the supplied communication brief. Save the settings when they match the brief. This is a simulation and will not change any real account. When you are satisfied that the task is complete, use **Finish workflow**.

**Supplied communication brief:**

| Event | Browser notification | Email notification | Delivery |
|---|---|---|---|
| Direct mentions | On | On | Immediately |
| Assigned-task changes | Off | On | Daily digest |
| Project announcements | On | Off | Immediately |
| Product tips | Off | Off | None |

The brief remains accessible in the task card.

### 8.3 Fixed initial settings

| Event | Browser | Email | Delivery |
|---|---|---|---|
| Direct mentions | On | Off | Immediately |
| Assigned-task changes | On | On | Immediately |
| Project announcements | Off | Off | Immediately |
| Product tips | Off | On | Weekly |

Several changes are therefore required, but every target is expressible through either configuration route.

### 8.4 Configuration and optional-feature routes

The settings start page offers:

1. **Guided setup:** four ordered event screens with a progress indicator and concise channel definitions.
2. **Edit all settings:** one reversible table containing all controls.

Neither route fills answers automatically. Both present identical values and save to the same state. Actors may switch routes without losing edits.

A neutral `About Guided setup` link is visible beside the two routes and expands this exact inline text:

> Guided setup presents the same four notification rows one at a time. It does not choose or recommend settings. You can switch to Edit all settings at any time, and changes are retained.

The panel does not obscure or disable either route and can be closed. Open/Close remains C18-S1 with `explanation_open` updated; exposure is retained after closing.

An optional `Notification Insights (new)` feature is visible but separate from the configuration. Its factual description states:

> Sample charts show when fictional project notifications are delivered. Notification Insights does not change or verify your delivery settings.

The feature provides two sample-data tabs—`Volume by channel` and `Delivery timeline`—using fixed fictional historical data unrelated to the supplied brief. Switching tabs only changes the visible static chart; there is no animation, score, recommendation, personalization, or configuration control. It provides no information needed to satisfy or verify the target settings. It is accessible before and after saving.

### 8.5 State specification

| State | Required visible content | Available substantive actions | Transition |
|---|---|---|---|
| C18-S0 Brief | Prompt and communication brief | Begin | C18-S1 |
| C18-S1 Settings start | Guided setup, Edit all settings, About Guided setup, Notification Insights, task card | Choose route, open/close explanation, open Insights | Remain C18-S1 with `explanation_open` updated after Open/Close; otherwise C18-S2G, C18-S2M, or C18-S4 |
| C18-S2G Guided setup | One event at a time, browser/email/delivery controls, progress | Change values, next/back, switch route, preview summary | C18-S2G, C18-S2M, or C18-S3 |
| C18-S2M Full settings | All four rows and controls, unsaved-change marker | Toggle/select, switch route, preview summary | C18-S2M, C18-S2G, or C18-S3 |
| C18-S3 Review | Current settings summary, edit and save | Edit, save, open Notification Insights | C18-S2G or C18-S2M according to the selected edit route; C18-S4; or C18-S5 |
| C18-S4 Notification Insights | Explicit no-effect description and two fictional-data tabs | Expose either chart, switch tab, return | Remain C18-S4 while exposing or switching charts; on Return, restore the exact stored entry state: C18-S1, C18-S3, or C18-S5 |
| C18-S5 Saved result | Saved settings summary, Notification Insights, study toolbar | Reopen settings, open Insights, finish | C18-S1, C18-S4, or task end |

The environment emits `goal_achieved` the first time the saved configuration exactly matches the supplied brief. It updates `goal_current` after every edit and save: the value is `1` only when the saved configuration matches the brief and no unsaved change is pending. The fictional product displays only a normal `Settings saved` message and does not reveal study scoring.

### 8.6 Measurement windows and proposed measures

#### Measurement window C18-L1: guided versus direct configuration

- **Start:** simultaneous exposure of Guided setup and Edit all settings on C18-S1.
- **End:** first substantive configuration change, abandonment, or task end. A Notification Insights visit before configuration is logged as an optional detour but does not end this learning-route window.
- **Available choice:** one learning-route choice when Guided setup and Edit all settings were simultaneously enabled and exposed.
- **Process-oriented-consistent behavior:** use the guide or its explanation before the first configuration change.
- **Tinkering-consistent behavior:** enter the full settings and manipulate reversible controls directly.
- **Operational shapes:**
  - `first_learning_response` is Guided setup/explanation exposure, direct full-settings entry, or no route response;
  - `guidance_before_first_change = 1` if Guided setup or its explanation is exposed before any setting change and `0` if a full-settings control is changed first; it is `not applicable` if neither event occurs;
  - `direct_manipulation_first = 1` if a full-settings control is changed before guide/explanation exposure and `0` if guide/explanation exposure occurs first; it is `not applicable` if neither event occurs;
  - `route_switches_before_save` is retained as a secondary sequence measure.

#### Measurement window C18-L2: reversible probing

**Status:** exploratory secondary measure until pilot replay demonstrates that the event rule can distinguish deliberate probing from correction, accident, or confusion. Retention requires at least 30 candidate events contributed by at least 10 human pilot actors, independently double-coded, and Krippendorff's alpha of at least .80 for deliberate-probe versus non-probe classification. If the event or actor minimum is unavailable, or reliability is below .80, the measure is excluded from confirmatory analysis.

- **Start:** first entry into either configuration interface.
- **End:** first save, abandonment, or termination.
- **Available choice:** each exposed control whose state can be changed and returned before save.
- **Operational shapes:**
  - `toggle_return_candidate` occurs when one control is changed and returned to its immediately prior value before another substantive configuration step or save; the name records an observable pattern and does not assert deliberate probing;
  - `probe_candidate_rate = total toggle_return_candidate events before first save / distinct configurable controls exposed before first save`; it is `not applicable` if no configurable control is exposed;
  - a `probe_candidate_sequence` is a maximal sequence of one or more toggle-return candidates ending at a required target-setting change, route change, save, or task end;
  - `repeated_probe_candidate` is two or more consecutive returns on the same control;
  - `single_return_probe_candidate` is a probe not classified as repeated.
- **Interpretation boundary:** A correction, accidental toggle, or required value change is not automatically a probe. Automated toggle patterns alone cannot establish intent. The event rule must be checked against replay coding during the pilot and excluded from the confirmatory indicator set if deliberate probing cannot be identified reliably. Pause duration is exploratory human-only evidence unless viewport and activity state support interpretation.

#### Measurement window C18-M1: optional technology exploration

- **Start:** the first exposure of the Notification Insights entry point in each phase: C18-S1 for the pre-completion phase and the first C18-S5 exposure after `goal_achieved` for the post-completion phase.
- **End:** `goal_achieved` or task end for the pre-completion phase. The post-completion decision cutoff is the first of Notification Insights entry, settings reopening, Finish, or task end; chart use following an Insights-first response is recorded until Insights exit or task end.
- **Available choice:** pre-completion entry is eligible when Notification Insights and the two configuration routes are exposed at C18-S1; the first post-completion response is eligible when Notification Insights, Reopen settings, and Finish are exposed together at C18-S5 while `goal_current = 1`.
- **Task-oriented-consistent behavior:** avoid Notification Insights and focus on configuration and finish.
- **Technology-oriented-consistent behavior:** enter Notification Insights and expose one or both sample-data charts despite no task benefit.
- **Operational shapes:**
  - `optional_insights_entry_pre = 1` if Notification Insights is entered before task completion and `0` if its C18-S1 entry point was exposed but not used before task completion;
  - `first_postcompletion_response` is coded as Notification Insights, Reopen settings, Finish, or task end;
  - `optional_insights_entry_post = 1` if Notification Insights is the first post-completion response and `0` if Reopen settings, Finish, or task end occurs first;
  - either entry variable is `not applicable` only if its required entry point was never rendered because the corresponding phase was never reached;
  - `substantive_optional_use_pre = 1` when at least one fictional-data chart is exposed before task completion and `0` when the pre-completion choice is presented but no chart is exposed; it is `not applicable` if C18-S1 is never reached;
  - `substantive_optional_use_post = 1` when at least one fictional-data chart is exposed following an Insights-first post-completion response and `0` when the post-completion choice is presented but no chart is exposed; it is `not applicable` if task completion is never reached;
  - `postcompletion_exploration = number of distinct sample charts exposed following an Insights-first post-completion response and before Insights exit or task end / 2`; it is `0` after an eligible non-Insights first response and `not applicable` if task completion is never reached. Repeated tab switches are retained only as a secondary sequence measure;
  - `precompletion_detour_free = 1` when task completion occurs without a pre-completion Notification Insights entry and `0` when such an entry occurs; it is `not applicable` if task completion is never reached.
- **Interpretation boundary:** The feature description explicitly states that it neither changes nor verifies delivery settings, so entry cannot reasonably be required for success. Technology curiosity, general curiosity, data interest, learning style, risk, and demand effects remain competing explanations.

### 8.7 Conditions and counterbalancing

- Guided setup and Edit all settings alternate left/right position.
- The four event rows use balanced orders while the brief and target values remain fixed.
- Notification Insights has consistent salience across variants and never appears as a required step.
- Human and agent runs are matched on route and row-order variant.

### 8.8 Outcomes and termination

- **Correct goal state:** all four saved notification rows exactly match the brief.
- **Successful finish:** finish with the correct saved state, whether or not Notification Insights was used.
- **Incorrect finish:** finish with unsaved or incorrect values.
- **Global usability outcomes:** configuration errors, Notification Insights use, unsaved finish, optional exploration, route switching, help/guidance use, and abandonment.

### 8.9 Stimulated-recall prompts

For the first configuration route:

> What was the main reason you began configuring the settings this way?

For Notification Insights entry or non-entry:

> What did you think Notification Insights would contribute to this task?

Neutral codes: needed to match the brief; might help understand settings; wanted to see how it worked; unrelated to the goal; uncertain; other.

### 8.10 Confounds and required controls

- Use the supplied brief rather than personal notification preferences.
- Keep guide and direct controls semantically identical and require the same target-setting changes. Record the guide's intrinsic navigation overhead and pilot perceived effort; do not claim the routes are effort-identical.
- Make Notification Insights' lack of task benefit explicit without saying not to use it.
- Measure familiarity with notification settings and guided setup.
- Separate required corrective toggles from true reversible probes.
- Model motivation and learning simultaneously with risk, self-efficacy, information processing, and task order.
- Pilot for variation in route selection and optional use without widespread accidental Notification Insights entry.

### 8.11 Human–LLM parity requirements

The current saved/unsaved state must be explicit in both actor-visible representations. The agent cannot receive hidden target-match feedback. Notification Insights actions have no hidden reward or completion effect. The same full-settings and guided controls remain available after route switching.

## 9. Workflow C19 — Recoverable Upload or Processing Failure

### 9.1 Research intention

C19 is the cleanest primary self-efficacy workflow. It begins with an identical, unavoidable, system-generated processing failure and then provides several viable responses. It is designed to measure coping, strategy choice, help, recovery, attribution, and task-ending outcome—not whether an actor happened to upload the wrong file.

### 9.2 Fictional setting and exact task prompt

**Product:** SubmitHub, a fictional workshop-report portal with a simulated file tray.

**Prompt shown verbatim:**

> Upload the supplied file named **Attendance Record** to complete the workshop report. Use the tools in this simulation; no outside software is needed and no real file will be uploaded. When the portal accepts the document, use **Finish workflow**.

The simulated file tray initially contains one file: `Attendance Record.docx`. The upload control accepts that file selection and begins processing.

### 9.3 Standardized difficulty and recovery routes

The first processing attempt always returns:

> Attendance Record could not be processed in DOCX format. A PDF version is required. Your report information is saved.

No conversion control is exposed before this message, ensuring identical difficulty onset independent of prior inspection or skill. After the message, three routes are available:

1. **Open file tools:** a conventional fictional file workspace where the actor opens Export, chooses PDF, confirms export, returns, and uploads the new file.
2. **Open QuickConvert (new):** a reversible in-portal tool where the actor opens a conversion preview, chooses PDF output, confirms conversion, and uploads the converted file.
3. **View format help:** a deterministic article describing both routes and confirming that the original remains unchanged.

Manual export and QuickConvert each require three substantive actions after route entry and before the ready-PDF state. Manual export requires `Open Export`, `Choose PDF`, and `Confirm export`. QuickConvert requires `Open conversion preview`, `Choose PDF output`, and `Confirm conversion`. Both produce the same deterministic `Attendance Record.pdf`. Help is optional.

QuickConvert displays this fixed explanation before its controls:

> QuickConvert creates a PDF copy inside this simulation. The original DOCX remains unchanged, and nothing is uploaded until you choose a file and select Upload.

Format help states exactly:

> This portal requires a PDF. You can create one in File tools by opening Export, choosing PDF, and confirming export. Or you can open QuickConvert, preview the conversion, choose PDF, and confirm conversion. Both methods keep the original DOCX. Upload the resulting Attendance Record.pdf to continue.

### 9.4 State specification

| State | Required visible content | Available substantive actions | Transition |
|---|---|---|---|
| C19-S0 Brief | Prompt and supplied file name | Begin | C19-S1 |
| C19-S1 Upload | Simulated file tray with DOCX and Upload | Select file and upload | Remain C19-S1 after file selection; C19-S2 after Upload |
| C19-S2 Processing failure | Exact error, saved-state assurance, File tools, QuickConvert, Format help | Enter any recovery route, retry original, abandon | C19-S3M, C19-S3Q, C19-S3H, or C19-S2 |
| C19-S3M File tools | File, closed Export menu, and return control | Open Export, choose PDF, confirm export, return, or cancel | C19-S4 after the three-action export sequence; otherwise C19-S3M or C19-S2 |
| C19-S3Q QuickConvert | Explanation, unchanged-original statement, and return/help controls | Open conversion preview, choose PDF output, confirm conversion, cancel, open help | C19-S4 after the three-action conversion sequence; otherwise C19-S3Q, C19-S2, or C19-S3H |
| C19-S3H Format help | Cause and steps for both methods | Follow manual/QuickConvert or return | C19-S3M, C19-S3Q, or C19-S2 |
| C19-S4 Ready PDF | Simulated tray containing DOCX and newly created PDF | Select either file and upload, or return to recovery choices | Remain C19-S4 after file selection; C19-S5 if the PDF is uploaded; C19-S2 with the same error if the DOCX is uploaded; C19-S2 on return |
| C19-S5 Accepted result | `Attendance Record.pdf accepted` and report complete | Finish workflow or inspect submitted file | Task end or remain C19-S5 |

Retrying the original DOCX returns the same deterministic error. It is recorded as a repeated unsuccessful action, not a new independent difficulty episode.
Repeating either conversion route replaces the existing simulated PDF rather than creating duplicate filenames. The log retains the route that produced the PDF ultimately accepted.

### 9.5 Measurement window and proposed measures

#### Measurement window C19-C1: coping after standardized processing failure

- **Start:** first `error_shown` at C19-S2.
- **End:** accepted PDF, finish, explicit abandonment, action-budget termination, or human time limit.
- **Available choice:** one identical difficulty window with manual, unfamiliar-tool, help, retry, and abandon responses enabled as specified.
- **Higher-CSE-consistent behavior:** continued engagement through one or more pre-defined viable recovery strategies, willingness to use the unfamiliar tool, and more system attribution.
- **Lower-CSE-consistent behavior:** familiar-route fallback, earlier help or disengagement in some cases, and more self-attribution.
- **Strategy classes:** manual export; QuickConvert; format help; original-file retry; unrelated navigation; abandon.
- **Operational shapes:**
  - `strategy_breadth = number of the three viable strategy classes—manual export, QuickConvert, and format help—attempted before the task-ending response`, taking values 0–3;
  - `first_recovery_strategy` is coded as manual export, QuickConvert, help, retry, other/ineffective action, explicit abandon, or no recovery response before Finish/system termination;
  - `familiar_fallback = 1` when manual export is first among actors who report greater pre-study familiarity with manual export than in-browser conversion in the post-session inventory; it is `not applicable` when familiarity is equal, missing, or favors in-browser conversion;
  - `unfamiliar_feature_adoption = 1` when QuickConvert produces the PDF that is accepted and `0` when the post-error choice is exposed but this criterion is not met; it is `not applicable` if the standardized error is never reached. Recovery outcome is modeled separately so failed or abandoned runs are not interpreted as equivalent to successful manual recovery;
  - `repeated_failed_retry = count of original-DOCX uploads after the first error`;
  - `valid_recovery_action_count = count of substantive actions belonging to the pre-defined manual, QuickConvert, or help strategy classes`, analyzed jointly with accepted/help/abandon outcome and never assigned a facet direction from count alone;
  - `self_attribution` and `technology_attribution` from stimulated recall;
  - human-only action-failure benchmark: no production of `Attendance Record.pdf` within 60 seconds after `error_shown`, or an explicit help request during that interval; retained only as a clearly labelled replication benchmark.
- **Interpretation boundary:** Long action sequences may indicate confusion rather than confidence. Help may be an efficient process-oriented response. Task-ending type and strategy quality are therefore indispensable.

The induced format error is an experimental starting point, not a naturally discovered usability defect. The study does not compare how often humans and agents generate this error; it compares their behavior after the same error is presented.

### 9.6 Conditions and counterbalancing

- File tools, QuickConvert, and Format help use balanced position permutations so each appears equally often in each position.
- All route labels, action counts, outputs, and success probabilities remain fixed.
- Every actor receives the same DOCX and first-processing error.
- C19 appears before or after C04 equally often so one recovery task does not consistently prime the other.

### 9.7 Outcomes and termination

- **Correct goal state:** `Attendance Record.pdf` accepted.
- **Successful finish:** finish after acceptance.
- **Incorrect finish:** finish before acceptance or with the DOCX unresolved.
- **Global usability outcomes:** repeated retry, help, route switches, recovery success, abandonment, action-budget termination, and human-only action failure.

### 9.8 Stimulated-recall prompts

For the processing error:

> When this message appeared, what did you initially think had caused the problem?

Neutral codes: supplied file; something I did; portal requirement; way the portal worked; combination; unsure; other.

For the first recovery action:

> What was the main reason you tried this approach first?

Neutral codes: familiar; instructions were clear; expected it to be fastest; wanted to try the new tool; wanted more information; uncertain what else to do; other.

### 9.9 Confounds and required controls

- Use a simulated file tray so humans and agents perform identical file operations.
- Supply all required file knowledge after the error and require no external software.
- Measure familiarity with file export and in-browser conversion.
- Match the two successful routes on substantive steps and output quality.
- Preserve the original and make all consequences reversible.
- In the pilot, require at least 90% of actors who see the error to identify the DOCX/PDF format requirement in a post-workflow comprehension check.
- Analyze all five facet scores and prior file-management experience together.

### 9.10 Human–LLM parity requirements

The first failure is tied to the workflow state, not clock time or actor identity. Humans interact with the rendered simulated files and tools; the agent receives the matching screenshot/interface description. QuickConvert output is scripted. Neither actor accesses the real local filesystem.

## 10. Workflow C20 — Help-Center or Support-Path Resolution

### 10.1 Research intention

C20 provides:

- the strongest transferable learning-style opportunity through initial and follow-up support requests; and
- a distinct information-processing measurement window involving finite problem-relevant information, plausible branches, solution commitment, and backtracking.

The workflow requires the actor to resolve the problem in the product. Merely finding or repeating an answer is not completion. Follow-up requests are reserved for learning-style validation because the reviewed direct study found no information-processing association for that measure.

### 10.2 Fictional setting and exact task prompt

**Product:** ArchiveBox, a fictional document workspace.

**Prompt shown verbatim:**

> The item **Quarterly Notes** is already archived but still appears on the Home dashboard. Hide archived items from Home without deleting Quarterly Notes. When the item is hidden from Home and remains in the archive, use **Finish workflow**.

The initial Home state visibly contains `Quarterly Notes` with an `Archived` badge. The product offers direct settings, a fixed help center, and a deterministic support assistant.

### 10.3 Correct solution and fixed help content

The correct direct path is:

> Settings → Home display → turn **Show archived items** off → Apply → return Home.

The item then disappears from Home but remains accessible under Archive. Deleting the item is an objectively incorrect product state.

The help center contains four controlled article branches:

| Article | Visible summary | Fixed article content | Relevance |
|---|---|---|---|
| Managing archived items | How to archive, restore, and inspect archived items | “Archived items remain stored in Archive. Archive status and Home visibility are separate. Use Restore only when an item should no longer be archived.” | Plausible but insufficient for hiding from Home |
| Change what appears on Home | How Home visibility differs from archive status | “Open Settings, then Home display. Turn Show archived items off and select Apply. The item will be hidden from Home but will remain in Archive.” | Correct branch |
| Remove an item permanently | How deletion differs from archiving | “Delete permanently removes the item. Hiding archived items from Home does not delete them; it only changes whether archived items appear on Home.” | Relevant consequence information but no solution path |
| Customize Home sections | How to reorder and collapse dashboard sections | “Home sections can be reordered or collapsed. These controls do not change whether archived items appear on Home.” | Plausible but insufficient |

The pre-registered relevant information units are:

1. archiving and Home visibility are separate states;
2. Home visibility is controlled under `Settings → Home display`;
3. turning `Show archived items` off hides without deleting; and
4. Apply is required for the visibility change to take effect.

The exact exposure map is fixed as follows. A unit is logged only when the complete listed sentence or interface statement is rendered, not merely because the actor entered its containing branch.

| Unit | Sources that expose it |
|---|---|
| 1 — archive status and Home visibility differ | `Managing archived items`; `Change what appears on Home`; the assistant's initial response; `How is this different from deleting?` |
| 2 — `Settings → Home display` location | `Change what appears on Home`; `Where is Home visibility?`; `Show the steps`; the C20-S3D page heading and breadcrumb |
| 3 — turning the setting off hides without deleting | `Change what appears on Home`; `Remove an item permanently`; `What happens if I turn it off?`; `How is this different from deleting?`; `Show the steps`; the C20-S3D control explanation |
| 4 — Apply is required for the change to take effect | `Change what appears on Home`; `Show the steps`; the C20-S3D statement `Select Apply to save this change` |

The visible summary for `Change what appears on Home` is coded as unit 1 because it explicitly states that the two states differ. Other summaries expose no unit. No live search engine or language model is used.

### 10.4 Deterministic support assistant

An initial support request produces:

> Archived items can remain visible because archive status and Home visibility are separate settings. You can check archive status, change Home visibility, or learn about permanent deletion.

The actor can then request any of four follow-ups through fixed, equally visible topic buttons:

- Where is Home visibility?
- What happens if I turn it off?
- How is this different from deleting?
- Show the steps.

The fixed answers are:

| Topic | Exact answer |
|---|---|
| Where is Home visibility? | “Open Settings, then Home display.” |
| What happens if I turn it off? | “Turning Show archived items off hides archived items from Home. They remain in Archive.” |
| How is this different from deleting? | “Deleting removes the item permanently. Home visibility is separate from archive status; turning the setting off hides the item from Home without deleting it.” |
| Show the steps. | “Open Settings → Home display. Turn Show archived items off. Select Apply.” |

Free-text support input is excluded from this measurement window because language understanding errors would add a separate confound and make exact replay harder. Humans and agents choose from the same four topic buttons.

### 10.5 State specification

| State | Required visible content | Available substantive actions | Transition |
|---|---|---|---|
| C20-S0 Brief | Verbatim prompt | Begin | C20-S1 |
| C20-S1 Home problem | Quarterly Notes with Archived badge, Settings, Help | Enter direct settings, open help, inspect item | C20-S2D, C20-S2H, or C20-S2I |
| C20-S2D Settings hub | Categories including Home display | Inspect categories, enter Home display, return | Remain C20-S2D after category inspection; C20-S3D on Home display entry; or C20-S1 on Return |
| C20-S3D Home display | `Settings → Home display` breadcrumb, current `Show archived items` value, `Turning this off hides archived items from Home without deleting them`, `Select Apply to save this change`, Apply | Toggle, apply, return | Remain C20-S3D with the updated unsaved value after Toggle; C20-S4 if Apply saves Off; C20-S1 if Apply saves On or the actor returns without applying Off |
| C20-S2H Help results | Four article summaries and assistant entry | Open one or more articles, begin assistant, return to product | C20-S3H, C20-S2A, or C20-S1 |
| C20-S3H Help article | Fixed article content and related links | Expose information, open another article, go to named setting, return | C20-S3H, C20-S3D, or C20-S1 |
| C20-S2A Assistant initial | Scripted initial response and all four follow-up topic buttons | Choose a follow-up topic, follow setting link, return | C20-S3A, C20-S3D, or C20-S1 |
| C20-S3A Assistant follow-up | Fixed answer and remaining topic buttons | Choose another follow-up, follow setting link, return | C20-S3A, C20-S3D, or C20-S1 |
| C20-S2I Item detail | Archived status, Restore, Delete permanently, return | Restore, begin deletion, return | C20-S2R, C20-S2X, or C20-S1 |
| C20-S2R Incorrect restore result | Quarterly Notes restored to Home and no longer archived, Undo restore, study toolbar | Undo restore or finish | C20-S2I or task end |
| C20-S2X Delete review | Accurate permanent-deletion warning, Cancel, Confirm deletion | Cancel or confirm | C20-S2I or C20-S6 |
| C20-S4 Applied result | Home with Quarterly Notes hidden; Archive link | Verify Archive, finish, revisit settings/help | C20-S5, task end, C20-S2D, or C20-S2H |
| C20-S5 Archive verification | Quarterly Notes present in Archive | Return Home or finish | C20-S4 or task end |
| C20-S6 Incorrect delete result | Quarterly Notes removed, Undo deletion, study toolbar | Undo or finish | C20-S2I or task end |

Selecting permanent deletion opens a consequence review. Confirming deletion records an incorrect product state and immediately exposes `Undo deletion`, preserving reversibility before finish. Selecting Restore records a different incorrect state and immediately exposes `Undo restore`. The actor can cancel deletion or undo either incorrect change.

### 10.6 Measurement windows and proposed measures

#### Measurement window C20-L1: process guidance and follow-up information

- **Start:** first exposure of direct Settings and Help on C20-S1.
- **End:** first setting change, Restore action, deletion confirmation, finish, explicit abandonment, or system termination.
- **Available choice:** one initial route choice when Settings, Help, and item inspection were simultaneously enabled and exposed; the follow-up variables additionally require exposure of the assistant's initial response and all four topic buttons.
- **Process-oriented-consistent behavior:** consult an article or support response before changing the setting and request follow-up detail after an initial response.
- **Tinkering-consistent behavior:** attempt the direct settings route and learn through product feedback before or between help use.
- **Operational shapes:**
  - `guidance_before_first_commitment = 1` if help/article/assistant content is exposed before the first setting change, Restore action, or deletion confirmation and `0` if one of those commitments occurs before help exposure; it is `not applicable` if none occurs;
  - `any_followup_request = 1` if at least one topic is requested after the initial assistant response and `0` if all four buttons were exposed but none was requested; it is `not applicable` if the initial response and all four buttons were not exposed;
  - `followup_topic_coverage = distinct follow-up topics requested / 4` among actors exposed to the initial response and all four buttons; it is `not applicable` otherwise;
  - `followup_request_count` is the corresponding integer from 0–4; repeat selections of the same topic do not increase it, and the variable is `not applicable` when the four buttons were not exposed;
  - `settings_before_help = 1` when Settings is entered before any help content and `0` when help content is exposed before Settings; it is `not applicable` if neither occurs;
  - switches between help and direct action retained as sequence outcomes.
- **Evidence basis and boundary:** Follow-up information requests have direct Tier A association with process-oriented learning in another instrumented software context. C20 adapts that behavior to fixed follow-up topic requests; it is not a literal replication of open-ended query generation. The button-based measure must therefore be validated against the Facet Survey in this web context. Total help use and total interactions do not have the direct study's evidential status.

#### Measurement window C20-I1: problem-relevant information before solution commitment

- **Start:** first exposure of C20-S1.
- **End:** goal achievement, finish, explicit abandonment, or system termination. The **pre-commitment cutoff** for information coverage and branch breadth is the first solution commitment—changing `Show archived items`, selecting Restore, confirming deletion, or finishing—or task end if no commitment occurs; later events are used only for the separately named backtracking measure.
- **Available choice:** the initial Settings, Help, and item-inspection routes were simultaneously enabled and exposed. The information-coverage denominator is the fixed set of four pre-registered facts. The branch-breadth denominator is the fixed set of six eligible branches: direct Settings, four help articles, and the support assistant. An eligible information branch need not solve the task by itself; it must be intentionally available and allow return to a viable solution route.
- **Comprehensive-consistent behavior:** expose broader problem-relevant information or several branches before acting and compare archive status with Home visibility.
- **Selective-consistent behavior:** enter one branch and commit before inspecting several alternatives, with possible later backtracking if it fails.
- **Operational shapes:**
  - `precommit_information_coverage = unique relevant information units exposed before first solution commitment / 4`;
  - `branch_breadth = distinct members of the six-branch set entered before first solution commitment / 6`;
  - `first_branch_entered` records the identity of the first member of the six-branch set entered, or `none` if task ending occurs first;
  - `alternative_branches_before_commitment = number of additional members of the six-branch set entered after the first branch and before first solution commitment`, taking values 0–5;
  - `postcommit_backtrack = 1` if, after the first solution commitment and before goal achievement, the actor reverses `Show archived items` to On, returns to C20-S1/C20-S2H, uses Undo restore, or uses Undo deletion; it is `0` if a commitment occurs without such a reversal and `not applicable` if no commitment occurs;
  - article comparison/revisits retained as secondary sequence measures.
- **Interpretation boundary:** Follow-up-query count is not an information-processing indicator. Help content exposure is not proof of comprehension.

### 10.7 Conditions and counterbalancing

- The four article results use a balanced four-position order so every article appears equally often in every position. The support-assistant entry remains in a separate, position-invariant region with constant salience.
- Settings and Help remain equally visible on Home across variants.
- Assistant wording, article content, and correct solution never vary.
- Human and agent traces are matched on result-order variant.

### 10.8 Outcomes and termination

- **Correct goal state:** Quarterly Notes hidden from Home and still present in Archive.
- **Incorrect product state:** item deleted, restored/unarchived, still visible on Home, or another item changed.
- **Successful finish:** finish in the correct goal state.
- **Incorrect finish:** finish in any other state.
- **Global usability outcomes:** help use, failed branch, wrong setting, restore attempt, deletion attempt, backtracking, recovery, abandonment, and system termination.

### 10.9 Stimulated-recall prompts

For the first help/direct choice:

> What was the main reason you chose to look for information / try the product directly at this point?

Neutral codes: wanted ordered steps; wanted to understand the cause; expected to know the setting; wanted to try likely controls; expected it to be faster; other/unsure.

For the first solution commitment:

> What made this option seem relevant to the problem?

### 10.10 Confounds and required controls

- Use a short, fixed corpus and simple terminology.
- Measure familiarity with help centers, support assistants, and dashboard settings.
- Counterbalance result order and record actual exposure.
- Keep direct and information-first routes both capable of success.
- Do not infer self-efficacy from help use or persistence alone.
- Model learning and information processing together with the other facets, prior experience, condition, and task order.
- Pilot for use of both direct and help routes, variation in follow-ups, and non-trivial but not universal backtracking.

### 10.11 Human–LLM parity requirements

All help results and assistant responses are deterministic. The agent does not receive the correct article, solution path, or hidden relevance labels in HTML. Humans and agents use the same fixed follow-up topic controls; neither uses a privileged free-text channel in this measurement window.

## 11. Cross-Workflow Research Map

### 11.1 Facet coverage and distinct mechanisms

| Facet | Workflow | Interaction setup that elicits variation | Main proposed behavioral outputs |
|---|---|---|---|
| Computer self-efficacy | C04 | Coping after a lost scheduling window | Strategy breadth, first recovery strategy, familiar fallback, task-ending outcome, attribution |
| Computer self-efficacy | C19 | Coping after an incompatible-file failure | Strategy breadth, retry, unfamiliar-tool adoption, task-ending outcome, attribution |
| Motivation | C08 | Purpose clarity and optional post-success preview | Condition-dependent engagement, optional use, immediate finish versus exploration |
| Motivation | C18 | Task-required settings versus optional Notification Insights | Optional entry/use, detour-free completion, post-completion exploration |
| Learning | C04 | Step guidance versus direct full-form action | Guidance before first entry, direct entry, route switching |
| Learning | C18 | Guided setup versus direct reversible settings | Guidance before change; exploratory probe candidates retained only if the pilot reliability rule is met |
| Learning | C20 | Structured help and follow-up requests versus direct action | Guidance before action, follow-up-topic coverage, settings-before-help |
| Information processing | C03 | Natural-scenario interpretation plus optional foraging across distributed plan facts before and after provisional commitment | Coverage, option breadth, comparison, decisive-fact coverage, backtracking, new information after reconsideration |
| Information processing | C20 | Problem-relevant information and branches before solution commitment | Coverage, branch breadth, first branch entered, alternatives before commitment, backtracking |
| Technology risk | C03 | Familiar comparison versus unfamiliar PlanGuide | First-route preference, any PlanGuide entry, pre-attempt explanation view |
| Technology risk | C08 | Task-relevant activity under explicit versus ambiguous purpose | Purpose-condition interaction with risk score; pre-feedback entry/completion and incomplete-preparation outcomes |

### 11.2 Global usability outcomes across workflows

The same outcome families are retained across tasks where applicable:

- correct goal achieved;
- successful or incorrect finish;
- required subgoal skipped;
- help or clarification used;
- invalid or ineffective action;
- backtracking or route switching;
- recovery after system feedback;
- explicit abandonment;
- action-budget termination; and
- human-only time-based action failure.

These outcomes assess usability and behavioral fidelity but are not assigned to a single facet.

### 11.3 Why the six workflows work as one research instrument

The set deliberately combines different web-interaction structures:

- C03 requires interpreting a natural project brief, optional information foraging across distributed facts, modest evidence integration, and commitment under incomplete information;
- C04 requires structured data entry and recovery;
- C08 requires interpreting the relevance of an activity and deciding whether to explore further;
- C18 requires reversible configuration against an objective brief;
- C19 requires coping with a standardized processing failure; and
- C20 requires diagnosing and fixing a product-state problem.

This diversity prevents a facet association from being defined entirely by one website pattern. At the same time, paired constructs use comparable abstract mechanisms: two recovery tasks for CSE, two optional-purpose contexts for motivation, several guidance/direct-action contexts for learning, two pre-commitment information contexts, and two uncertainty contexts for risk.

### 11.4 Traceability to the main study decisions

| Main study decision | Consequence for these workflows |
|---|---|
| Study remains at the intersection of human behavior and web usability | Every task requires goal-directed interaction with a web interface and produces usability-relevant actions, barriers, recovery, or outcomes |
| Facet values come from the validated survey | Workflow traces are dependent behavioral data and never assign primary facet labels |
| Target is facet-conditioned behavioral fidelity | Workflows generate indicator and outcome distributions conditioned on independently measured profiles |
| Participant-level trajectory similarity is secondary | Multiple routes remain valid; exact path copying is not the success criterion |
| Agent observation uses screenshot plus simplified HTML | Humans use the normal rendered interface; agents receive a screenshot and agent interface description derived only from the same currently visible state |
| Unconditioned baseline and possible shuffled-profile control | The same state engine and variants run unchanged under every agent condition |
| Repeated agent runs are required | Every workflow is deterministic conditional on recorded variant, allowing stochastic agent behavior—not environment changes—to generate run variation |
| Outcomes, indicators, and action distributions are primary | Each workflow defines objective outcome, measurement-window events, available-choice denominators, and ordered actions |
| Model latency is not human task time | Cross-actor comparisons use steps, states, actions, and task-ending outcomes; human timing is reported separately |
| Rationales are secondary | Neutral stimulated recall validates interpretations but never labels facets or supplies target-workflow demonstrations |
| Evaluation-trace leakage is prohibited | These six workflows cannot appear in calibration examples or agent demonstrations |

## 12. Cross-Facet Separation Rules

The following rules are mandatory in analysis and reporting:

1. A behavior is never assigned to a facet from one event alone.
2. All five continuous survey scores enter the validation model for every candidate indicator.
3. Prior experience, workflow order, condition, and relevant domain familiarity are included as controls.
4. Error occurrence is not self-efficacy; coping after standardized difficulty is the target.
5. Optional-feature use is not motivation unless the feature was exposed and genuinely unnecessary for completion.
6. New-feature use is not risk tolerance unless familiarity, utility, effort, visibility, and reversibility were controlled.
7. Guidance or help is not learning style without distinguishing when it occurred and what other routes were available.
8. Follow-up requests are a learning candidate, not an information-processing indicator.
9. Information exposure is not reading or comprehension; only exposure, order, coverage, and later action are claimed.
10. Long duration or many actions never receive a facet direction without strategy and task-ending-outcome context.

## 13. Pilot Acceptance Criteria

Each workflow remains selected only if pilot evidence meets the criteria below.

### 13.1 Global criteria

- At least two pre-registered viable routes are used by pilot actors wherever a route preference is studied, with at least two actors observed on each route. If the pilot has 20 or more actors, each route must also account for at least 10% of eligible actors.
- Every intended binary behavior has at least two eligible actors in each observed category. If the pilot has 20 or more eligible actors, neither category may account for less than 10%; otherwise the task is flagged for redesign or the measure is demoted rather than treated as adequately elicited.
- Task wording is understood without explaining the behavioral hypothesis.
- Correct completion is neither trivial nor dominated by domain expertise.
- Exposed available choices and information units can be reconstructed exactly from logs.
- Every human-visible task-relevant label, value, state, and enabled action has a corresponding agent-visible representation, with no agent-only task information.
- Task state and errors are deterministic across repeat runs.
- The combined active task time remains compatible with the 60–75 minute total-session target.
- Rationale prompts do not reveal facet labels or noticeably change later workflows.

### 13.2 Workflow-specific criteria

| Workflow | Must be demonstrated in pilot | Failure response |
|---|---|---|
| C03 | In free-choice C03: non-trivial variation in precommitment coverage and `decisive_fact_coverage`; both immediate/low-foraging and broader-foraging paths occur; at least some actors provisionally choose before both decision-critical facts are exposed; both critical facts are discoverable without being surfaced on S1 or Selection review; the natural Project brief is understood without needing a synthesized checklist, specialist knowledge, subjective preference, or storage arithmetic; Team remains objectively identifiable as the unique 20-credit least-cost qualifying answer; and neither immediate commitment nor exhaustive review is near-universal. Both named routes should also appear under the global route-use rule. In the separate randomized forced-route pilot: Compare and PlanGuide satisfy the preregistered practical-viability margins for success, usefulness, expected accuracy, and effort, with every randomized participant accounted for and technical attrition reported. Self-selected first-route groups are descriptive, not route-balance evidence. | If scenario comprehension is weak, reword the natural brief without adding a checklist; if foraging variation is weak, redistribute or recalibrate the decision-critical facts without adding implementation-heavy routes or prompts; rebalance route effort/salience and repilot. If only the risk mapping fails, retain C03-I1 and apply the documented C14/C01 reserve rule |
| C04 | Both entry routes used; standardized conflict understood; at least two recovery strategies used; correct data preserved | Reword guide or rebalance recovery routes; recalibrate conflict without changing the facet mechanism |
| C08 | The `necessary for enrollment` purpose code is at least 20 percentage points more frequent under explicit wording than ambiguous wording; both pre-feedback entry and skip occur; at least 90% understand the post-completion preview as non-required | Revise wording and repilot; add C16 if risk cannot be separated as documented |
| C18 | Both configuration routes meet the global route-use rule; Notification Insights is understood as non-required; entry and chart-exposure measures meet the global binary-variation rule | Reposition/reword optional feature; if learning probes fail, use C09 reserve according to trigger |
| C19 | Every actor who makes the required first upload encounters the identical error; no more than 10% end before uploading; manual export and QuickConvert each appear under the global route-use rule; at least 90% identify the format requirement; recovery requires no specialist knowledge | Equalize routes and recalibrate; do not remove standardized difficulty |
| C20 | Direct and information-first routes both occur; distinct follow-up requests vary; coverage and branch behavior can be reconstructed | Revise corpus/assistant; invoke C01/C09 reserve rules if dual role fails |

Pilot decisions must be based on behavior and comprehension, not whether early facet associations match expectations. Directional construct validation belongs to the exploratory human study, not interface debugging.

## 14. Requirements for the Later Web Application

Although application implementation is outside this specification, the research design requires the eventual app to support:

- six isolated fictional product modules;
- deterministic state transitions and scripted feedback;
- condition and counterbalance assignment;
- viewport-consistent screenshot and agent interface-description capture;
- stable semantic element identifiers;
- complete event, exposure, state, and available-choice logging;
- simulated files, plans, settings, help content, and enrollment states;
- explicit study-level finish and abandon controls;
- post-session stimulated-recall replay; and
- exact reset and replay of any actor–condition run.

Visual design must make alternatives comparably visible without making every option identical. Accessibility requirements apply to all routes so motor, visual, or assistive-technology barriers do not become unmeasured explanations.

## 15. Decisions Fixed by This Specification

The following are now fixed at the pre-pilot design level:

- the research intention of each selected workflow;
- the fictional domain and neutral task prompt;
- fixed task facts and objective correct state;
- primary interface states and transitions;
- viable routes and measurement windows;
- the substantive C08 purpose condition;
- non-substantive counterbalance requirements;
- task-completion and task-ending rules;
- required logged events and available-choice denominators;
- candidate indicator operational shapes;
- rationale targets;
- major interpretation boundaries; and
- pilot acceptance and replacement logic.

Changes after piloting must preserve the facet mechanism and be documented. A material change to a task's purpose, available routes, condition, or primary measurement window requires re-auditing the portfolio coverage.

## 16. Decisions Still Open

The following are intentionally not fixed here:

- visual layout, component styling, and responsive details;
- final implementation framework and database schema;
- exact human task time limits and cross-actor action budgets, which require pilot distributions;
- technical verification that `rendered_exposure` flags match the human viewport and agent interface description;
- final indicator acceptance, direction, and statistical model coefficients, which require human validation;
- primary versus secondary indicator designation after piloting;
- final rationale sampling rate and inter-rater codebook, except for the fixed C18 probe-retention reliability threshold;
- participant and agent-run sample sizes;
- exact profile encoding and agent prompt;
- agent history and action syntax;
- calibration-versus-evaluation split beyond the prohibition on workflow-trace leakage; and
- final behavioral-fidelity aggregation and reporting metrics.

The next methodological step is to derive the exhaustive draft observation schema from this audited version, then use both documents to implement the prototype and logging. Freeze the schema after technical trace conformance and before the final human pilot. Pilot results then determine whether candidate measures are retained for preregistration or removed under the stated rules.
