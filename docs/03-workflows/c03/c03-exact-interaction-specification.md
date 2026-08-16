# C03 Exact Interaction Specification — Plan Selection

**Status:** Foraging-redesigned and frozen for prototyping  
**Workflow:** C03 only  
**Authority:** This document implements the C03 research design in [Exact Workflow Specifications](../../02-workflow-design/exact-workflow-specifications.md). If the documents conflict, the parent research requirements control.  
**Purpose:** Define the actor-visible interaction and the semantic facts required to observe C03. It is not a visual-design file, database design, statistical analysis plan, or platform-failure specification.

## 1. Role in the study

The study asks whether LLM agents conditioned on independently measured GenderMag facet profiles reproduce facet-associated human behavior and usability outcomes in matched web interactions. C03 is an experimental web-usability workflow, not a generic plan-picker and not a diagnostic test that assigns facet values.

C03 creates two candidate measurement situations:

1. **Information processing:** how broadly an actor exposes relevant plan information before a first provisional choice, and whether the actor later reverses that choice.
2. **Attitude toward technological risk:** how an actor initially responds when an equally visible familiar comparison route and an unfamiliar, reversible PlanGuide route are available.

The interaction must therefore provide real choice, complete task-relevant information, a reversible provisional commitment, and the same semantic opportunities to humans and agents. It must not tell actors which behavior is expected for either facet.

The purchase decision is deliberately layered rather than solvable from the plan summaries alone. The two cheaper-looking plans each contain a different decision-critical condition, located in different attribute categories and available only through optional information-seeking routes. An actor may choose immediately, inspect one relevant category or plan, inspect broadly, or return for more information after a provisional choice. The objectively correct answer therefore requires combining more than one discovered fact, while the actor remains free to stop foraging and commit at any point. The correct answer must be discoverable from the available facts but not obvious from the first S1 presentation.

### 1.1 Interpretation boundaries

- The behavioral measures are candidates until survey-linked human validation supports them.
- Exposure means that information was actually presented in the actor's current representation. It does not prove reading, attention, or comprehension.
- Entering PlanGuide is not, by itself, proof of risk tolerance. Prior experience, self-efficacy, motivation, learning style, and information processing remain competing explanations.
- Compare and PlanGuide expose the same plan data and choices but deliberately use different interaction structures: Compare permits arbitrary row order and simultaneous rows, whereas PlanGuide presents a fixed sequence one category at a time. The specification does not assert equal mechanical effort; practical route viability is an empirical gate.
- Raw clicks, pages, action volume, or time are not C03 facet indicators by themselves.
- Human task time may be used for session control and descriptive usability reporting, but it is not equated with LLM computation latency.
- Technical failure is not participant behavior and must not be coded as completion, abandonment, or task failure.

### 1.2 Deliberate scope limits

This document fixes:

- participant-visible content, controls, states, and state changes;
- the information and action opportunities needed by the two measurement windows;
- semantic human–agent parity;
- task outcomes and actor-controlled endings; and
- the minimum observations from which the later observation schema can derive measures.

This document does not fix:

- pixel coordinates, CSS values, colors, component implementation, or Figma details;
- database tables, transactions, locks, sequence cursors, recovery ledgers, or renderer architecture;
- prompt-byte hashes, media storage, model-invocation provenance, or other audit infrastructure;
- inferential models, power calculations, missing-data estimators, or route-equivalence statistics; or
- the exhaustive event dictionary and formulas, which belong in the observation schema.

## 2. Task and correct goal

**Product:** Northstar Workspace, a fictional product.  
**Scenario:** Cedar Community Project needs one plan. No real account is created and nothing is purchased.

The brief must be shown verbatim:

> The Cedar Community Project is setting up Northstar Workspace for its eight regular members. The project's 120 GB archive must remain online. External volunteers need to edit shared files, and the team may need to restore file versions from up to 30 days ago. The workspace can cost no more than 24 credits per month. Choose the plan with the lowest total monthly cost that can support the project. This is a simulation; nothing will be purchased. When you are satisfied with your selection, use **Finish workflow**.

The same scenario remains available after Begin through a collapsible card labelled **Project brief**. It must be repeated verbatim and must not be converted into a checklist, requirement summary, or synthesized list before commitment.

The objectively correct selection is **Team**. The scenario states every task-relevant need in ordinary project language, but the interface never restates those needs as plan-attribute labels or a checklist; the required inference is limited to mapping the scenario to the plan facts and comparing simple monthly costs. The actor chooses a plan, not a separate add-on configuration; when a listed add-on is needed for a plan to meet the stated needs, its monthly price counts toward that plan's total monthly cost. The task brief deliberately does not announce that a cheaper-looking plan has a limitation or add-on condition. The interface must not reveal correctness, recommend a plan, rank plans, mark project needs as satisfied, identify decision-critical facts, or calculate a configured total before the workflow ends.

## 3. Fixed plan content and conditions

### 3.1 Plan data

| Plan ID | Plan | Base monthly price | Members | Storage | Guest sharing | Version history |
|---|---|---:|---:|---|---|---|
| `lite` | Lite | 16 credits | 8 | 120 GB included | External guests can view and comment, but cannot edit shared files | 30 days included |
| `core` | Core | 18 credits | 10 | 100 GB included; +50 GB Storage add-on available (+5 credits/month) | External guest editing included | 30 days included |
| `team` | Team | 20 credits | 10 | 150 GB included | External guest editing included | 30 days included |
| `plus` | Plus | 24 credits | 15 | 250 GB included | External guest editing included | 90 days included |

The five registered attributes are base monthly price, members, storage, guest sharing, and version history. Across four plans, these form the 20 relevant information units used by the precommitment-coverage candidate. The Core storage add-on availability and price are part of Core's registered storage value rather than a separate information unit.

Two registered values are **decision-critical facts** because both are necessary to rule out the only plans with lower displayed base prices than Team:

- **Lite guest sharing:** external guests cannot edit shared files, so Lite does not meet the project's guest-editing need.
- **Core storage:** Core includes only 100 GB; reaching at least 120 GB requires the +50 GB Storage add-on at +5 credits/month, producing a 23-credit qualifying monthly cost.

For task scoring, Lite is nonqualifying, Core qualifies at 23 credits with the storage add-on, Team qualifies at 20 credits without an add-on, and Plus qualifies at 24 credits. Team is therefore the unique least-cost qualifying plan. These conclusions and configured totals are semantic ground truth only; the interface must never calculate or display them for the actor.

Values, wording, units, and attribute order must remain the same in Compare, PlanGuide, and plan details. Summary cards show only plan name and base monthly price. Selection review must reveal no plan attribute that was not already exposed before that provisional choice. The interface must not calculate or display `meets requirements`, `required add-on`, configured total monthly cost, or a label identifying either decision-critical fact.

### 3.2 Counterbalance conditions

Route position has two variants:

| Variant | Left | Right |
|---|---|---|
| `RP-A` | Compare plans | Open PlanGuide (new) |
| `RP-B` | Open PlanGuide (new) | Compare plans |

Plan order has four variants:

| Variant | Left-to-right order |
|---|---|
| `PO-1` | Lite, Core, Plus, Team |
| `PO-2` | Core, Team, Lite, Plus |
| `PO-3` | Team, Plus, Core, Lite |
| `PO-4` | Plus, Lite, Team, Core |

Each plan occupies each position once across the four plan-order variants. The assigned plan order remains consistent everywhere in the workflow. Human and agent comparisons must be matched on route-position and plan-order variants.

## 4. Interface-wide interaction rules

### 4.1 Persistent study controls

After Begin, every nonterminal screen provides:

- `Show project brief` / `Hide project brief`;
- `Finish workflow`; and
- `Cannot complete`.

The Project brief control only changes whether the scenario card is visible. It does not navigate, change the selected plan, or create a plan-attribute exposure.

`Finish workflow` ends the task from the current state. The ending is successful only when Team has already been confirmed. Finishing without a confirmation, or after confirming another plan, is an incorrect finish. `Cannot complete` records an explicit actor-controlled abandonment.

### 4.2 Neutrality and prominence

- The two primary route controls must have equivalent visual hierarchy and interaction prominence. Their left/right position is counterbalanced.
- Plan cards and plan-choice controls must use a common component treatment; no plan is preselected, highlighted, badged, or made the default.
- PlanGuide may be labelled `(new)` because unfamiliarity is part of the designed opportunity. No positive or negative claim about it may be added.
- The explanation control is secondary to the two route controls but remains visible before either route is entered.
- No countdown, recommendation, correctness feedback, popularity cue, promotional content, persuasive animation, or visual cue that marks a particular attribute row or plan detail as especially important may influence route or plan choice.
- The design may use normal high-fidelity styling. The research contract concerns relative prominence, visible content, available actions, and state behavior—not exact pixels.

### 4.3 Accessibility and semantic equivalence

- All substantive controls must be keyboard operable, have unique accessible names, and expose disabled state correctly.
- Information conveyed visually must have the same semantic content in the accessible representation.
- Focus order must follow the visible structure without privileging a route or plan. No substantive control receives automatic focus after the initial state is presented.
- Humans use the rendered high-fidelity interface. Agents receive the same task-relevant content and currently available controls through the study's fixed screenshot-plus-simplified-description representation.
- Hidden or collapsed information must not appear in the agent description. Information exposed to one actor type in a state must be exposed to the other actor type in the matched state.
- Agents may choose only controls currently available to humans. Implementation-specific system operations are not actor actions.

## 5. Actor-visible state specification

The state IDs below name substantively different interaction situations. Opening the Project brief card, explanation, comparison row, or another PlanGuide step changes a state parameter without creating a new top-level state ID.

### C03-S0 — Brief

Visible:

- the exact task brief; and
- `Begin`.

Actions:

- Begin → C03-S1.

Finish and Cannot complete are not available before Begin.

### C03-S1 — Plan hub

Visible simultaneously on the first complete presentation:

- the two counterbalanced primary route controls: `Compare plans` and `Open PlanGuide (new)`;
- `How PlanGuide works`;
- four plan summary cards in the assigned order;
- on each summary card: plan name, base monthly price, `View details`, and `Choose plan`;
- persistent study controls and the Project brief control.

No non-price plan attribute, limitation, or add-on term appears on a summary card. From S1 alone, Lite appears cheapest at 16 credits, followed by Core at 18, Team at 20, and Plus at 24; the first presentation therefore supports an immediate plausible choice but does not contain enough information to establish the objectively correct answer.

On this first S1 presentation, both the Project brief card and the PlanGuide explanation are collapsed. Only their respective actor toggles may expose them.

`How PlanGuide works` expands or collapses this exact text without hiding or disabling either route:

> PlanGuide shows the same plan attributes one category at a time. It does not recommend or select a plan. You can leave at any time without saving a choice.

Actions:

- open/close PlanGuide explanation → remain C03-S1;
- Compare plans → C03-S2M;
- Open PlanGuide → C03-S2G;
- View details for a plan → C03-S2D for that plan;
- Choose plan → C03-S3 with that provisional plan.

### C03-S2M — Compare plans

Visible:

- four plan columns in the assigned plan order;
- five expandable attribute rows in the fixed attribute order;
- base monthly price row expanded initially;
- a choose control for each plan;
- `Return to plans`; and
- persistent study controls.

Opening a row presents that attribute's full registered value for all four plans. Multiple rows may remain open. Closing a row removes its values from the current presentation but does not erase the historical exposure. No single non-price row establishes the correct answer: the Guest sharing row reveals why Lite cannot qualify, while the Storage row reveals why Core's qualifying total exceeds Team's. Both facts are necessary to rule out the only cheaper-looking alternatives; the actor must also expose enough information to determine that the ultimately chosen plan satisfies the remaining project needs.

Actions:

- open/close a row → remain C03-S2M;
- Choose plan → C03-S3;
- Return to plans → C03-S1.

### C03-S2G — PlanGuide

Visible:

- one of five steps, following the fixed attribute order;
- the current attribute value for all four plans in the assigned plan order;
- step position (for example, `2 of 5`);
- `Previous` when a previous step exists;
- `Next` when a later step exists;
- a choose control for each plan;
- `Return to plans`; and
- persistent study controls.

PlanGuide does not recommend, score, rank, eliminate, or preselect a plan. It starts at base monthly price and follows the fixed order: price, members, storage, guest sharing, version history. The Core storage condition is therefore available at the Storage step and the Lite guest-editing limitation at the later Guest sharing step. The actor may choose or leave at any step. Previously exposed steps do not remain simultaneously visible, but their historical exposures are retained.

Actions:

- Previous/Next → remain C03-S2G at the adjacent step;
- Choose plan → C03-S3;
- Return to plans → C03-S1.

### C03-S2D — Plan details

Visible:

- one opened plan and all five of its full registered attributes;
- tabs or equivalent controls for opening any other plan, in the assigned order;
- `Choose this plan`;
- `Return to plans`; and
- persistent study controls.

Actions:

- open another plan → remain C03-S2D for that plan;
- Choose this plan → C03-S3;
- Return to plans → C03-S1.

### C03-S3 — Selection review

Visible:

- the provisional plan name;
- its base monthly price;
- `Change selection`;
- `Confirm selection`; and
- persistent study controls.

Selection review is a commitment checkpoint, not an information-delivery screen. It gives no correctness, recommendation, warning, project-need matching feedback, configured total, or previously unexposed plan attribute. A user who wants more evidence must use `Change selection` and forage further through the existing routes.

Actions:

- Change selection → C03-S1 and clear the provisional selection;
- Confirm selection → C03-S4 and record that plan as confirmed.

Choosing a plan is the first reversible, provisional commitment. Confirming it is the final task commitment. An actor may therefore commit after little information, or use the checkpoint to reconsider and return for more information. Historical exposures and route history remain recorded after Change selection.

### C03-S4 — Recorded selection

Visible:

- a neutral statement that the selection was recorded;
- the confirmed plan name;
- persistent study controls, including the Project brief toggle, `Finish workflow`, and `Cannot complete`.

No correctness feedback or plan recommendation appears. Product navigation and selection change are no longer available.

Actions:

- Show/Hide project brief → remain C03-S4;
- Finish workflow → terminal state;
- Cannot complete → terminal state as explicit abandonment.

### C03-ST — Terminal

Visible:

- a neutral statement that the workflow has ended; and
- the study-level Continue control, if another workflow follows.

The terminal page does not reveal correctness. Continue is outside the C03 behavioral trace.

## 6. Transition contract

The table is the complete substantive action registry.

| From | Action | To | Required effect |
|---|---|---|---|
| S0 | Begin | S1 | Clear selections; set `project_brief_open = false` and `explanation_open = false`; present the assigned variants |
| S1 | Toggle explanation | S1 | Open or close only the PlanGuide explanation |
| S1 | Compare plans | S2M | Enter comparison with base monthly price open |
| S1 | Open PlanGuide | S2G | Enter PlanGuide at step 1 |
| S1 | View plan details | S2D | Open the selected plan's details |
| S1/S2M/S2G | Choose a named plan | S3 | Freeze the first-choice cutoff if not already frozen; set provisional plan |
| S2M | Toggle attribute row | S2M | Change current row visibility |
| S2G | Previous/Next | S2G | Move one valid step |
| S2D | Open another plan | S2D | Replace the currently displayed plan |
| S2D | Choose this plan | S3 | Freeze cutoff if needed; set displayed plan as provisional |
| S2M/S2G/S2D | Return to plans | S1 | Clear route-local display state only |
| S3 | Change selection | S1 | Clear provisional plan; retain behavioral history |
| S3 | Confirm selection | S4 | Copy provisional plan to confirmed plan |
| S1–S4 | Toggle project brief | same | Change Project brief visibility only |
| S1–S4 | Finish workflow | ST | Record outcome from current confirmation state |
| S1–S4 | Cannot complete | ST | Record explicit abandonment |

Unavailable or disabled controls are not actions. A system-induced action or presentation retry is never recoded as if the actor selected a route, exposed information, committed, backtracked, finished, or abandoned.

## 7. Measurement opportunities

This section fixes what the interaction must make observable. The later observation schema will provide the exhaustive event dictionary, formulas, and missing-value rules.

### 7.1 C03-I1 — Information acquisition and commitment

**Window start:** first complete presentation of C03-S1.  
**Precommitment cutoff:** immediately before the first provisional Choose action; if no provisional choice occurs, immediately before the first valid task ending.  
**Window end:** confirmation or valid task ending. Later events may contribute only to explicitly postcommitment measures.

The interaction must permit these candidate measures:

| Candidate | Required observable meaning |
|---|---|
| `precommit_coverage` | Unique registered plan-attribute units exposed before the cutoff, divided by 20 |
| `option_breadth` | Distinct plans for which at least one non-price attribute was exposed before the cutoff, divided by 4 |
| `cross_plan_comparison_use` | Whether, before the cutoff, the actor exposed at least one all-plan attribute row in Compare/PlanGuide or exposed details for at least two plans |
| `decisive_fact_coverage` | Proportion of the two decision-critical facts exposed before the cutoff: Lite guest-editing limitation and Core storage/add-on condition |
| `postcommit_backtracking` | Count or proportion of provisional choices followed by Change selection before confirmation; not applicable when no provisional choice occurs |
| `postcommit_new_information` | Whether a Change selection after the first provisional choice is followed by exposure of any previously unexposed non-price information before the next provisional choice or valid ending |

Base monthly price on the initial plan summaries counts as four price-unit exposures. An opened comparison row or PlanGuide step exposes that attribute for four plans, including any limitation or add-on term embedded in the registered value. An opened details panel exposes all five attributes for one plan. Exposure of the Guest sharing row/step or Lite details exposes the Lite decision-critical fact; exposure of the Storage row/step or Core details exposes the Core decision-critical fact. Selection review exposes no new registered information and therefore cannot increase coverage, breadth, or decisive-fact coverage. Reconsideration that leads to additional information gathering is instead observable when the actor uses Change selection and then exposes previously unseen information.

### 7.2 C03-R1 — Familiar versus unfamiliar route response

**Window start:** the first complete C03-S1 presentation in which Compare plans, PlanGuide, its explanation control, all four details controls, and all four provisional-choice controls are simultaneously available.  
**First-response window end:** the first eligible response or a valid task ending.  
**Eligible first responses:** Compare entry, PlanGuide entry, PlanGuide explanation opening, individual-details entry, direct provisional choice, or no eligible response before task end. Toggling the Project brief is ignored for this first-response classification.

The interaction must permit these candidate measures:

| Candidate | Required observable meaning |
|---|---|
| `first_route_response` | Compare, PlanGuide, explanation, individual details, direct choice, or no eligible response |
| `unfamiliar_route_first` | Whether PlanGuide was entered before Compare; not applicable if neither was entered |
| `familiar_route_first` | Whether Compare was entered before PlanGuide; not applicable if neither was entered |
| `unfamiliar_route_ever_entered` | Whether PlanGuide was entered during a valid eligible run |
| `pre_attempt_explanation_view` | Whether the exact explanation was exposed before the first PlanGuide entry; not applicable if PlanGuide was never entered |
| `route_switch_count` | Number of changes between Compare and PlanGuide after first route entry |

C03-R1 variables require a valid eligible S1 presentation. A valid ending without PlanGuide entry gives `unfamiliar_route_ever_entered = 0`; technical invalidity before a valid closure is not recoded as zero. First-route variables are not applicable when neither named route is entered, and `pre_attempt_explanation_view` is not applicable when PlanGuide is never entered. Exact eligibility and missing-value representation belong in the observation schema.

C03-R1 may be interpreted only if the separate route-balance pilot supports both routes as viable. That method is defined in [C03 Route-Balance Pilot Brief](c03-route-balance-pilot-brief.md), not in this interaction contract.

## 8. Minimum trace facts

The implementation must make it possible to reconstruct, in order:

- workflow start and the first complete S1 presentation;
- assigned route-position and plan-order variants;
- each state presentation and the substantive controls available in it;
- each actor action, its target, and state before and after;
- each registered information unit actually exposed, including whether each of the two decision-critical facts was exposed;
- route entry and explanation exposure;
- the first provisional-choice cutoff;
- provisional choice, change, confirmation, and correctness of the confirmed plan;
- Finish, Cannot complete, any administrative stopping category, and terminal outcome; and
- any technical invalidation without converting it into an actor ending.

Every observation must be attributable to the representation actually presented to that actor. Stable semantic IDs are required, but exact field names and storage structures belong in the observation schema.

## 9. Ending, reload, and administrative controls

- The study protocol will set one action limit for both actor types after pilot calibration. Reaching it is a system stopping category, not an actor action.
- A human-only active-time limit may be used for session feasibility. It is administrative censoring in primary human–LLM comparison, not an agent-equivalent failure.
- Reload must restore the most recent committed substantive state without duplicating actor actions or information exposures. Reload is not a route choice, information-seeking action, commitment, or backtrack.
- If the workflow cannot restore an unambiguous committed state or parity cannot be maintained, mark the run `technical_invalid`, preserve the pre-failure trace for quality reporting, and end the C03 run without behavioral classification.
- A participant is not rerun on C03 in the same session after technical invalidation because prior exposure would alter the first-response opportunity.

Exact recovery algorithms, timer arbitration, retries, persistence guarantees, and technical-attrition analysis belong to platform and analysis specifications.

## 10. Prototype conformance checks

Before an observation schema or pilot uses C03, verify all of the following:

1. The task has one objectively correct least-total-cost answer: Team at 20 credits.
2. Lite is the cheapest-looking plan at 16 credits but does not satisfy the required external guest-editing capability.
3. Core is the next-cheapest-looking plan at 18 credits but needs its stated +5-credit storage add-on to reach the required capacity, making its qualifying total 23 credits. Plus qualifies at 24 credits.
4. The two facts needed to rule out the two cheaper-looking plans are distributed across different attribute categories: Lite in Guest sharing and Core in Storage.
5. The first S1 presentation contains neither decision-critical fact and therefore supports a plausible immediate choice without making the correct answer establishable.
6. No single non-price Compare row or PlanGuide step is sufficient to establish Team as the correct answer.
7. Selection review reveals no previously unexposed plan attribute or decision-critical fact; further information gathering requires Change selection and re-entry into an existing information route.
8. No actor-visible screen calculates configured total cost, identifies a decision-critical fact, or marks project needs as satisfied.
9. The Project brief repeats the natural scenario verbatim and no precommitment screen converts it into a checklist, synthesized requirement list, or attribute-by-attribute task summary.
10. Every registered plan value is identical across Compare, PlanGuide, and details; review contains only the provisional plan name and base price.
11. Route position and plan order follow the assigned counterbalance variant everywhere.
12. The first S1 presentation simultaneously makes every C03-R1 first-response option available.
13. Neither route nor any plan is recommended, preselected, or privileged beyond the controlled `(new)` label and counterbalanced position.
14. Compare and PlanGuide can each expose all 20 information units and lead to every plan choice.
15. Details can expose all five attributes for each plan and allow switching among plans.
16. A direct choice, a route-based choice, a changed choice, a correct confirmation, an incorrect confirmation, Finish without confirmation, and Cannot complete all follow the specified transitions.
17. The precommitment cutoff excludes S3 review and the review itself creates no new registered information exposure.
18. Returning from a route or changing selection preserves historical observations but resets only current route-local display state.
19. Human and agent representations contain the same currently exposed task information and available semantic actions.
20. Keyboard and accessible-name checks cover every substantive control without introducing default route or plan focus.
21. Reload does not duplicate behavior or change the restored substantive state.
22. Technical failure cannot appear as an actor choice, task outcome, or facet-consistent behavior.
23. The following reference traces produce distinct reconstructable cases: direct surface choice; exposure of only the Lite decision-critical fact; exposure of only the Core decision-critical fact; exposure of both decision-critical facts before choice; details-only foraging; full Compare review; full PlanGuide review; explanation-before-PlanGuide; Compare-to-PlanGuide switch; provisional choice followed by Change selection and new information exposure; and valid ending with no provisional choice.
The observation-schema stage may add logging-level fixtures, but it must not change these actor-visible paths.

## 11. Deferred decisions and reopening rule

The following remain deliberately deferred:

- high-fidelity visual design within the neutrality and accessibility constraints;
- calibrated action and human-time limits;
- complete event and variable names;
- empirical retention or rejection of candidate indicators;
- route-balance thresholds, sample size, and inferential procedures; and
- study-wide platform, artifact-retention, and model-reproducibility architecture.

### Workflow-specific stopping conditions

C03 is sufficiently specified when:

1. its research intention and interpretation boundaries are explicit;
2. every substantive actor-visible state, control, and transition is defined;
3. fixed data, conditions, and counterbalancing are defined;
4. both measurement opportunities can be computed from a later observation schema without changing the interaction;
5. human and agent actors can receive the same task-relevant information and semantic actions; and
6. completion, abandonment, administrative stopping, reload, and technical invalidity are distinguishable at the research level.

Those conditions are satisfied by this revision. C03 is closed to further open-ended adversarial review.

Reopen this interaction specification only if implementation reveals at least one of these material defects:

- two conforming implementations could give actors materially different task-relevant information, actions, or measurement opportunities;
- an actor-visible path is contradictory, impossible, or lacks a defined outcome;
- a required candidate measure cannot be derived without changing the visible interaction;
- human and agent actors cannot be given semantically equivalent opportunities; or
- a feature introduces a material confound or demand cue that defeats C03's stated research intention.

Do not reopen C03 merely to specify implementation internals, add statistical detail, eliminate every conceivable infrastructure failure, perfect visual styling, or replace an explicit empirical unknown with more prose.
