# C03 Exact Interaction Specification — Plan Selection

**Status:** Archived pre-foraging version; superseded by `docs/03-workflows/c03/c03-exact-interaction-specification.md`  
**Workflow:** C03 only  
**Authority:** This document implements the C03 research design in [Exact Workflow Specifications](exact-workflow-specifications.md). If the documents conflict, the parent research requirements control.  
**Purpose:** Define the actor-visible interaction and the semantic facts required to observe C03. It is not a visual-design file, database design, statistical analysis plan, or platform-failure specification.

## 1. Role in the study

The study asks whether LLM agents conditioned on independently measured GenderMag facet profiles reproduce facet-associated human behavior and usability outcomes in matched web interactions. C03 is an experimental web-usability workflow, not a generic plan-picker and not a diagnostic test that assigns facet values.

C03 creates two candidate measurement situations:

1. **Information processing:** how broadly an actor exposes relevant plan information before a first provisional choice, and whether the actor later reverses that choice.
2. **Attitude toward technological risk:** how an actor initially responds when an equally visible familiar comparison route and an unfamiliar, reversible PlanGuide route are available.

The interaction must therefore provide real choice, complete task-relevant information, a reversible provisional commitment, and the same semantic opportunities to humans and agents. It must not tell actors which behavior is expected for either facet.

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

> The Cedar Community Project needs a Northstar Workspace plan for 8 members. It needs at least 120 GB of storage, guest sharing, and at least 30 days of version history. The monthly limit is 24 credits. Choose the least expensive plan that meets every requirement. This is a simulation; nothing will be purchased. When you are satisfied with your selection, use **Finish workflow**.

The requirements remain available after Begin through a collapsible task card:

- 8 members
- at least 120 GB storage
- guest sharing required
- at least 30 days version history
- maximum 24 credits per month
- choose the least expensive plan meeting every requirement

The objectively correct selection is **Team**. The interface must not reveal correctness, recommend a plan, rank plans, or mark requirements as satisfied before the workflow ends.

## 3. Fixed plan content and conditions

### 3.1 Plan data

| Plan ID | Plan | Monthly price | Members | Storage | Guest sharing | Version history |
|---|---|---:|---:|---:|---|---:|
| `lite` | Lite | 16 credits | 8 | 120 GB | No | 30 days |
| `core` | Core | 18 credits | 10 | 100 GB | Yes | 30 days |
| `team` | Team | 20 credits | 10 | 150 GB | Yes | 30 days |
| `plus` | Plus | 24 credits | 15 | 250 GB | Yes | 90 days |

The five registered attributes are price, members, storage, guest sharing, and version history. Across four plans, these form the 20 relevant information units used by the precommitment-coverage candidate.

Values, wording, units, and attribute order must remain the same in comparison, PlanGuide, details, and review. The interface must not calculate or display `meets requirements`.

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

- `Show requirements` / `Hide requirements`;
- `Finish workflow`; and
- `Cannot complete`.

The requirements control only changes whether the task card is visible. It does not navigate, change the selected plan, or create a plan-attribute exposure.

`Finish workflow` ends the task from the current state. The ending is successful only when Team has already been confirmed. Finishing without a confirmation, or after confirming another plan, is an incorrect finish. `Cannot complete` records an explicit actor-controlled abandonment.

### 4.2 Neutrality and prominence

- The two primary route controls must have equivalent visual hierarchy and interaction prominence. Their left/right position is counterbalanced.
- Plan cards and plan-choice controls must use a common component treatment; no plan is preselected, highlighted, badged, or made the default.
- PlanGuide may be labelled `(new)` because unfamiliarity is part of the designed opportunity. No positive or negative claim about it may be added.
- The explanation control is secondary to the two route controls but remains visible before either route is entered.
- No countdown, recommendation, correctness feedback, popularity cue, promotional content, or persuasive animation may influence route or plan choice.
- The design may use normal high-fidelity styling. The research contract concerns relative prominence, visible content, available actions, and state behavior—not exact pixels.

### 4.3 Accessibility and semantic equivalence

- All substantive controls must be keyboard operable, have unique accessible names, and expose disabled state correctly.
- Information conveyed visually must have the same semantic content in the accessible representation.
- Focus order must follow the visible structure without privileging a route or plan. No substantive control receives automatic focus after the initial state is presented.
- Humans use the rendered high-fidelity interface. Agents receive the same task-relevant content and currently available controls through the study's fixed screenshot-plus-simplified-description representation.
- Hidden or collapsed information must not appear in the agent description. Information exposed to one actor type in a state must be exposed to the other actor type in the matched state.
- Agents may choose only controls currently available to humans. Implementation-specific system operations are not actor actions.

## 5. Actor-visible state specification

The state IDs below name substantively different interaction situations. Opening a requirements card, explanation, comparison row, or another PlanGuide step changes a state parameter without creating a new top-level state ID.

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
- on each summary card: plan name, monthly price, `View details`, and `Choose plan`;
- persistent study controls and the requirements control.

No non-price plan attribute appears on a summary card.

On this first S1 presentation, both the requirements card and the PlanGuide explanation are collapsed. Only their respective actor toggles may expose them.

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
- price row expanded initially;
- a choose control for each plan;
- `Return to plans`; and
- persistent study controls.

Opening a row presents that attribute's value for all four plans. Multiple rows may remain open. Closing a row removes its values from the current presentation but does not erase the historical exposure.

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

PlanGuide does not recommend, score, rank, eliminate, or preselect a plan. It starts at price. Previously exposed steps do not remain simultaneously visible, but their historical exposures are retained.

Actions:

- Previous/Next → remain C03-S2G at the adjacent step;
- Choose plan → C03-S3;
- Return to plans → C03-S1.

### C03-S2D — Plan details

Visible:

- one opened plan and all five of its attributes;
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

- the provisional plan name and all five attributes;
- `Change selection`;
- `Confirm selection`; and
- persistent study controls.

The screen gives no correctness, recommendation, warning, or requirement-matching feedback.

Actions:

- Change selection → C03-S1 and clear the provisional selection;
- Confirm selection → C03-S4 and record that plan as confirmed.

Choosing a plan is the first reversible, provisional commitment. Confirming it is the final task commitment. Historical exposures and route history remain recorded after Change selection.

### C03-S4 — Recorded selection

Visible:

- a neutral statement that the selection was recorded;
- the confirmed plan name;
- persistent study controls, including the requirements toggle, `Finish workflow`, and `Cannot complete`.

No correctness feedback or plan recommendation appears. Product navigation and selection change are no longer available.

Actions:

- Show/Hide requirements → remain C03-S4;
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
| S0 | Begin | S1 | Clear selections; set `requirements_open = false` and `explanation_open = false`; present the assigned variants |
| S1 | Toggle explanation | S1 | Open or close only the PlanGuide explanation |
| S1 | Compare plans | S2M | Enter comparison with price open |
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
| S1–S4 | Toggle requirements | same | Change task-card visibility only |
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
| `postcommit_backtracking` | Count or proportion of provisional choices followed by Change selection before confirmation; not applicable when no provisional choice occurs |

Price on the initial plan summaries counts as four price-unit exposures. An opened comparison row or PlanGuide step exposes that attribute for four plans. An opened details panel exposes all five attributes for one plan. The selection-review screen occurs after the cutoff and cannot increase precommitment coverage or breadth.

### 7.2 C03-R1 — Familiar versus unfamiliar route response

**Window start:** the first complete C03-S1 presentation in which Compare plans, PlanGuide, its explanation control, all four details controls, and all four provisional-choice controls are simultaneously available.  
**First-response window end:** the first eligible response or a valid task ending.  
**Eligible first responses:** Compare entry, PlanGuide entry, PlanGuide explanation opening, individual-details entry, direct provisional choice, or no eligible response before task end. Toggling the task requirements is ignored for this first-response classification.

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

C03-R1 may be interpreted only if the separate route-balance pilot supports both routes as viable. That method is defined in [C03 Route-Balance Pilot Brief](../../03-workflows/c03/c03-route-balance-pilot-brief.md), not in this interaction contract.

## 8. Minimum trace facts

The implementation must make it possible to reconstruct, in order:

- workflow start and the first complete S1 presentation;
- assigned route-position and plan-order variants;
- each state presentation and the substantive controls available in it;
- each actor action, its target, and state before and after;
- each registered information unit actually exposed;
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

1. The task has one objectively correct least-cost answer: Team.
2. Every plan value is identical across all routes and review screens.
3. Route position and plan order follow the assigned counterbalance variant everywhere.
4. The first S1 presentation simultaneously makes every C03-R1 first-response option available.
5. Neither route nor any plan is recommended, preselected, or privileged beyond the controlled `(new)` label and counterbalanced position.
6. Compare and PlanGuide can each expose all 20 information units and lead to every plan choice.
7. Details can expose all five attributes for each plan and allow switching among plans.
8. A direct choice, a route-based choice, a changed choice, a correct confirmation, an incorrect confirmation, Finish without confirmation, and Cannot complete all follow the specified transitions.
9. The precommitment cutoff excludes S3 review exposures.
10. Returning from a route or changing selection preserves historical observations but resets only current route-local display state.
11. Human and agent representations contain the same currently exposed task information and available semantic actions.
12. Keyboard and accessible-name checks cover every substantive control without introducing default route or plan focus.
13. Reload does not duplicate behavior or change the restored substantive state.
14. Technical failure cannot appear as an actor choice, task outcome, or facet-consistent behavior.
15. The following reference traces produce distinct reconstructable cases: direct plan choice; details-only choice; full Compare review; full PlanGuide review; explanation-before-PlanGuide; Compare-to-PlanGuide switch; provisional choice followed by Change selection; and valid ending with no provisional choice.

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
