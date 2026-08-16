# C03 Observation Schema

> **Deferred pre-redesign artifact:** Do not use or revise this schema until all six workflow interaction specifications are complete. Its original status below is historical.

**Status:** Stages 1–4 specified; prototype trace-conformance execution remains pending  
**Workflow authority:** [C03 Exact Interaction Specification](../c03-exact-interaction-specification.md)  
**Schema authority:** [Observation Schema Requirements](../../../04-observation/observation-schema-requirements.md)  
**Reference suite:** [C03 Reference-Trace Suite](c03-reference-trace-suite.md)  
**Scope:** C03 only

## 1. Purpose and boundary

This catalogue defines the raw semantic facts that must be observable for C03. A **raw semantic fact** (a direct record of what the actor was presented, what action was accepted, or what state effect occurred) precedes any interpretation as information-processing or technology-risk behavior.

This stage does not yet define:

- indicator formulas or final variable names;
- endpoint-consistent behavioral interpretation;
- statistical models or facet validity;
- database tables, storage formats, retries, or concurrency; or
- the expected coded result of reference traces.

The catalogue must not change the frozen workflow. If an observation cannot be recorded from the existing interaction, that is reported as a schema issue rather than silently adding a new interface feature.

## 2. Recording principles

1. **Presented, not merely generated:** content or an action is observable only after the complete matched state representation has been made available to the actor.
2. **Semantic parity:** the same identifiers describe equivalent human and agent states, content, and actions even though their rendered representations differ.
3. **Accepted actions only:** behavioral action records represent enabled semantic actions accepted from the actor's current presentation. Pointer noise, invalid control IDs, duplicate browser events, and implementation operations are not actor behavior.
4. **Full available-action set:** every completed presentation records all substantive actions available at that moment, including plan-specific targets and conditional Previous/Next controls.
5. **Ordered evidence:** records have a run-local sequence so presentation, action, state effect, and ending order can be reconstructed without using elapsed time.
6. **Exposure is not attention:** a content unit becoming visible records presentation opportunity, not reading or comprehension.
7. **No technical behavior fabrication:** reload, restoration, timeout, and technical invalidation are platform or system facts, never route choices, information seeking, commitment, backtracking, Finish, or Cannot complete.
8. **No duplicated semantic exposure:** an information unit receives a new exposure-start record when it changes from not visible to visible between consecutive completed presentations. If the same unit is visible in both presentations, it remains continuously exposed even when its layout or exposure source changes. Restoration after reload preserves the pre-reload visibility set rather than creating new behavioral exposure.

Core terms used below:

| Term | Meaning |
|---|---|
| **Completed presentation** | One complete state representation, including visible content and available actions, that has actually become available to the actor |
| **Available action** | An enabled substantive choice the actor can make from that completed presentation |
| **Measure opportunity** | A completed presentation in which every alternative required for one pre-registered measurement situation is simultaneously visible and enabled; it establishes that the actor had a valid chance to produce the behavior |
| **Accepted action** | An available semantic choice selected by the actor and accepted by the workflow |
| **Exposure start** | The point at which a registered content unit changes from not visible to visible |
| **State effect** | A research-relevant state change caused by an accepted action or system transition |
| **System transition** | A workflow change caused by a stopping rule rather than an actor choice |

## 3. Minimum linkage for every raw record

The later trace contract will fix exact field names and formats. Every record in this catalogue must nevertheless be linkable to:

| Required identity | Meaning |
|---|---|
| `run_id` | One execution of C03 by one actor under one assigned condition |
| `actor_id` | Anonymized identity of the human participant or agent-run actor |
| `session_id` | Anonymized study session containing the run |
| `actor_type` | `human` or `agent` |
| `agent_condition` | For agents: `profile_conditioned`, `unconditioned`, or `shuffled_profile` if retained; `not_applicable` for humans |
| `matched_source_profile_id` | Anonymized independently measured human profile that defines the intended comparison target; never inferred from C03 behavior |
| `presented_profile_id` | The approved profile-conditioning record actually presented to an agent; null for humans and unconditioned agents. It equals the matched source in a correctly profile-conditioned run and differs in a shuffled-profile run |
| `workflow_id` | Always `C03` |
| `workflow_version` | Frozen C03 interaction version used by the run |
| `sequence_index` | Strict run-local ordering of semantic records |
| `human_timestamp` | Human event time for descriptive usability and ordering checks; null for agents |
| `agent_step_index` | Agent decision-step number; null for humans. Several semantic records may belong to one decision step |
| `event_id` | Unique identity of the raw record |
| `semantic_event_id` | One event type from Sections 7–10 |
| `presentation_id` | The actor-visible presentation to which an exposure or action belongs, when applicable |
| `state_before` / `state_after` | Complete Section 5 state payloads surrounding an action or transition, inline or through deterministic links to completed presentations |
| `route_position_variant` | `RP-A` or `RP-B` |
| `plan_order_variant` | `PO-1`, `PO-2`, `PO-3`, or `PO-4` |
| `task_order_sequence_id` | Assigned six-workflow Williams-order sequence |
| `task_order_position` | C03's position in the actor's six-workflow sequence |
| `stopping_rule_version` | Frozen protocol version identifying the shared action limit and the applicable human-time rule |

`sequence_index` remains the authoritative order of semantic records within a run. Human timestamps are descriptive and support integrity checks; they are not compared with agent computation latency. `agent_step_index` groups the semantic consequences of each agent decision without replacing the finer event sequence.

For a human run, `matched_source_profile_id` identifies that participant's independently measured survey profile and `presented_profile_id` is null. For a correctly profile-conditioned agent run, the matched and presented IDs identify the same profile record. For a shuffled-profile run, the matched ID retains the intended human comparison target while the presented ID identifies the different profile actually supplied. For an unconditioned run, `presented_profile_id` is null even when the run is assigned to a matched comparison cell. These linkages describe experimental assignment; they never derive a profile from C03 behavior.

## 4. Entity and condition registry

### 4.1 Actor types

| ID | Meaning |
|---|---|
| `human` | Human participant using the rendered interface |
| `agent` | LLM agent using the matched screenshot-plus-description representation and constrained semantic actions |

### 4.2 Route IDs

| ID | Displayed route |
|---|---|
| `compare` | Compare plans |
| `planguide` | Open PlanGuide (new) |

Individual details and direct plan choice are eligible first responses but are not named routes.

### 4.3 Plan IDs

| ID | Display name |
|---|---|
| `lite` | Lite |
| `core` | Core |
| `team` | Team |
| `plus` | Plus |

### 4.4 Attribute IDs

| ID | Attribute |
|---|---|
| `price` | Monthly price |
| `members` | Members |
| `storage` | Storage |
| `guest_sharing` | Guest sharing |
| `version_history` | Version history |

The fixed attribute order is `price`, `members`, `storage`, `guest_sharing`, `version_history`.

### 4.5 Route-position conditions

| ID | Left control | Right control |
|---|---|---|
| `RP-A` | Compare plans | Open PlanGuide (new) |
| `RP-B` | Open PlanGuide (new) | Compare plans |

### 4.6 Plan-order conditions

| ID | Left-to-right order |
|---|---|
| `PO-1` | Lite, Core, Plus, Team |
| `PO-2` | Core, Team, Lite, Plus |
| `PO-3` | Team, Plus, Core, Lite |
| `PO-4` | Plus, Lite, Team, Core |

## 5. Top-level state catalogue

| State ID | Meaning | Required state-specific parameters |
|---|---|---|
| `C03-S0` | Task brief before Begin | No open product route or selection |
| `C03-S1` | Plan hub | `requirements_open`; `explanation_open` |
| `C03-S2M` | Compare plans | `requirements_open`; `comparison_rows_open` |
| `C03-S2G` | PlanGuide | `requirements_open`; `planguide_step` from 1–5 |
| `C03-S2D` | Individual plan details | `requirements_open`; `opened_plan_id` |
| `C03-S3` | Provisional-selection review | `requirements_open`; `provisional_plan_id` |
| `C03-S4` | Recorded selection | `requirements_open`; `confirmed_plan_id`; `goal_ever_achieved`; `goal_current` |
| `C03-ST` | Neutral terminal state after a valid behavioral or administrative ending | `end_type`; `ending_source_state` |

Every completed presentation also records these logical values, using null or an empty set when inapplicable:

| State value | Allowed values |
|---|---|
| `requirements_open` | Boolean; false in S0 and ST |
| `explanation_open` | Boolean in S1; false elsewhere |
| `comparison_rows_open` | Set of attribute IDs in S2M; empty elsewhere |
| `planguide_step` | 1–5 in S2G; null elsewhere |
| `opened_plan_id` | One plan ID in S2D; null elsewhere |
| `provisional_plan_id` | One plan ID in S3; null otherwise |
| `confirmed_plan_id` | One plan ID in S4 and a valid terminal record after confirmation; null otherwise |
| `goal_ever_achieved` | Boolean; becomes true only when Team is confirmed and never returns to false |
| `goal_current` | Boolean; true only after Team confirmation. It always equals `goal_ever_achieved` in C03 because confirmation is irreversible |
| `precommitment_cutoff_status` | `not_reached` or `reached` |
| `task_ended` | Boolean; false in S0–S4 and true in ST |
| `end_type` | Null in S0–S4; in ST one valid end type from Section 10.1 |
| `ending_source_state` | Null in S0–S4; in ST the nonterminal state from which ending occurred |

Returning to S1 clears comparison rows, PlanGuide step, opened plan, and any no-longer-visible explanation. It does not erase earlier presentations, exposures, actions, or route history. Change selection also clears the provisional plan. Confirmation is irreversible within C03.

## 6. Content and exposure catalogue

### 6.1 Registered plan-information units

These 20 units are the complete plan-attribute universe. Their values never vary by route or condition.

| Information-unit ID | Plan | Attribute | Fixed displayed value |
|---|---|---|---|
| `c03.info.lite.price` | Lite | Price | 16 credits |
| `c03.info.lite.members` | Lite | Members | 8 |
| `c03.info.lite.storage` | Lite | Storage | 120 GB |
| `c03.info.lite.guest_sharing` | Lite | Guest sharing | No |
| `c03.info.lite.version_history` | Lite | Version history | 30 days |
| `c03.info.core.price` | Core | Price | 18 credits |
| `c03.info.core.members` | Core | Members | 10 |
| `c03.info.core.storage` | Core | Storage | 100 GB |
| `c03.info.core.guest_sharing` | Core | Guest sharing | Yes |
| `c03.info.core.version_history` | Core | Version history | 30 days |
| `c03.info.team.price` | Team | Price | 20 credits |
| `c03.info.team.members` | Team | Members | 10 |
| `c03.info.team.storage` | Team | Storage | 150 GB |
| `c03.info.team.guest_sharing` | Team | Guest sharing | Yes |
| `c03.info.team.version_history` | Team | Version history | 30 days |
| `c03.info.plus.price` | Plus | Price | 24 credits |
| `c03.info.plus.members` | Plus | Members | 15 |
| `c03.info.plus.storage` | Plus | Storage | 250 GB |
| `c03.info.plus.guest_sharing` | Plus | Guest sharing | Yes |
| `c03.info.plus.version_history` | Plus | Version history | 90 days |

### 6.2 Where plan-information exposure can begin

| Presentation | Units that become visible |
|---|---|
| First S1 plan hub | The four `price` units |
| S2M with an open comparison row | The four units for each currently open attribute row; price is open on initial S2M entry |
| S2G PlanGuide step | The four units for the current step's attribute |
| S2D plan details | The five units for the currently opened plan |
| S3 selection review | The five units for the provisional plan, necessarily after the first-choice cutoff |
| S0, S4, or ST | No registered plan-information units |

Each exposure-start record includes the information-unit ID, presentation ID, state ID, and exposure source: `hub_summary`, `comparison_row`, `planguide_step`, `plan_details`, or `selection_review`.

Exposure continuity is determined from consecutive completed presentations, not renderer frames. If a unit is present in both consecutive visibility sets, no new exposure start is recorded even if it moved from a plan summary to a comparison row or PlanGuide step. If at least one intervening completed presentation omits it, its later return begins a new exposure occurrence. Historical exposure records are never deleted when a row is closed, a route is left, or a selection is changed.

### 6.3 Auxiliary content IDs

Auxiliary content is actor-visible but is not part of the 20 plan-information denominator.

| Content ID | Meaning | Presentation rule |
|---|---|---|
| `c03.content.task_brief` | Exact C03 brief containing all task requirements | Presented in S0 |
| `c03.content.requirements_card` | Collapsible task requirements | Presented whenever `requirements_open = true` in S1–S4 |
| `c03.content.planguide_explanation` | Exact How PlanGuide works text | Presented whenever `explanation_open = true` in S1 |
| `c03.content.selection_recorded` | Neutral recorded-selection statement | Presented in S4 |
| `c03.content.workflow_ended` | Neutral workflow-ended statement | Presented in ST |

Opening the requirements card or PlanGuide explanation is recorded both as an accepted toggle action and, only after the content is presented, as an auxiliary-content exposure. Closing a panel is an action and visibility change but not a new content exposure.

Plan names, route labels, step position, selected-plan identity, and visible structural labels are retained in the complete presentation snapshot. They are not registered plan-information units.

## 7. Completed-presentation record

### `c03.workflow.started`

Record once when the assigned C03 run begins, immediately before the first S0 presentation. It establishes the anonymized actor and session, actor type, agent condition, matched and presented profile linkage, workflow version, assigned counterbalance variants, Williams sequence, task-order position, and stopping-rule version. It is a lifecycle fact, not an actor action.

### `c03.presentation.completed`

Record once whenever a complete substantive C03 state has been made available to the actor, including ST where no C03 action remains. It contains or links to:

- top-level state ID and all state values from Section 5;
- route-position, plan-order, and task-order conditions;
- the route sides and ordered plan/control positions actually presented, so conformance to the assigned variants can be checked rather than assumed;
- the exact set of visible plan IDs and registered information-unit IDs;
- the exact set of visible auxiliary-content IDs;
- the visible structural content and labels needed to reconstruct the actor's task-relevant representation, including route labels, step position, and selected-plan identity;
- the complete set of currently available semantic action IDs, including targets;
- the actor-specific representation version needed to verify semantic parity; and
- the preceding accepted action or system transition, if any.

An incomplete or failed render does not create this record. It is handled by the technical-invalid catalogue if the workflow cannot continue.

### `c03.exposure.plan_information_started`

Record once for every registered information unit that changes from not visible to visible in a completed presentation.

Required event-specific values:

- `information_unit_id`;
- `plan_id`;
- `attribute_id`;
- `exposure_source`;
- `presentation_id`; and
- whether the precommitment cutoff had already been reached at the moment exposure began.

### `c03.exposure.auxiliary_content_started`

Record whenever an auxiliary-content ID changes from not visible to visible. It includes the content ID, presentation ID, and state ID.

### Measure-opportunity records

A measure-opportunity record is emitted only after a completed presentation proves that the complete required alternative set was simultaneously visible and enabled. Each C03 opportunity below can occur at most once per run: the first qualifying presentation creates it, and later returns to the same state do not create another opportunity. Absence of the record does not itself mean `no`; the later coding rules will distinguish non-eligibility from technical invalidity.

| Semantic event ID | Qualifying completed presentation | Required event-specific values |
|---|---|---|
| `c03.opportunity.i1_information_acquisition_available` | First S1 presentation containing the four price exposures and available Compare, PlanGuide, four details, and four direct-choice actions | `opportunity_id = C03-I1`; presentation ID; complete required-action set; complete observed available-action set; four initial price-unit IDs; `opportunity_ordinal = 1` |
| `c03.opportunity.r1_first_response_available` | First S1 presentation containing available Compare, PlanGuide, PlanGuide-explanation toggle, four details, and four direct-choice actions | `opportunity_id = C03-R1`; presentation ID; complete required-action set; complete observed available-action set; `opportunity_ordinal = 1` |

The two records normally link to the same first S1 presentation in a conforming run, but they remain separate because their eligibility requirements serve different measures. C03-I1 records the start of the information-acquisition situation. C03-R1 proves that every registered first-response alternative was available before any eligible response. The requirements-card toggle, Finish, and Cannot complete may also be available in S1 but are not members of either required alternative set.

Within the semantic sequence, the completed presentation and its required exposure records precede these opportunity records, and both opportunity records precede any actor action accepted from that presentation. This makes the existence of the opportunity independent of which eligible response the actor subsequently selects.

## 8. Actor-action catalogue

Every accepted action produces one `c03.action.accepted` record containing the action ID below, its target where applicable, the presentation from which it was chosen, and state before/after. Ordinary state effects then produce the applicable Section 9 records. For the first provisional choice only, Section 9's precommitment boundary record precedes the accepted Choose record while still linking to it.

| Action ID | Available in | Target/effect |
|---|---|---|
| `c03.action.begin` | S0 | Enter S1 |
| `c03.action.requirements.toggle` | S1–S4 | Open or close requirements according to prior state |
| `c03.action.planguide_explanation.toggle` | S1 | Open or close the explanation according to prior state |
| `c03.action.route.compare.enter` | S1 | Enter S2M with price open |
| `c03.action.route.planguide.enter` | S1 | Enter S2G at step 1 |
| `c03.action.plan.{plan}.details.open` | S1 or S2D | From S1 enter S2D for `{plan}`; from S2D switch to another `{plan}` |
| `c03.action.plan.{plan}.choose` | S1, S2M, S2G, or S2D when `{plan}` is the applicable choice | Set `{plan}` provisionally and enter S3 |
| `c03.action.compare.{attribute}.toggle` | S2M | Open or close the named row according to prior state |
| `c03.action.planguide.previous` | S2G when step > 1 | Move back one step |
| `c03.action.planguide.next` | S2G when step < 5 | Move forward one step |
| `c03.action.return_to_hub` | S2M, S2G, or S2D | Return to S1 and clear current route-local display state |
| `c03.action.selection.change` | S3 | Clear provisional choice and return to S1 |
| `c03.action.selection.confirm` | S3 | Confirm the current provisional plan and enter S4 |
| `c03.action.workflow.finish` | S1–S4 | End with the appropriate Finish outcome |
| `c03.action.workflow.cannot_complete` | S1–S4 | End as explicit abandonment |

`{plan}` is one of `lite`, `core`, `team`, or `plus`. `{attribute}` is one of the five registered attribute IDs.

### 8.1 Complete available-action sets by state

| State | Required available actions |
|---|---|
| S0 | Begin only |
| S1 | Requirements toggle; explanation toggle; both route entries; details for all four plans; choice for all four plans; Finish; Cannot complete |
| S2M | Requirements toggle; toggle all five attribute rows; choice for all four plans; Return to hub; Finish; Cannot complete |
| S2G | Requirements toggle; Previous if step > 1; Next if step < 5; choice for all four plans; Return to hub; Finish; Cannot complete |
| S2D | Requirements toggle; details controls for the three plans not currently open; choice for the open plan; Return to hub; Finish; Cannot complete |
| S3 | Requirements toggle; Change selection; Confirm selection; Finish; Cannot complete |
| S4 | Requirements toggle; Finish; Cannot complete |
| ST | No C03 action; study-level Continue is outside the C03 trace |

Native-disabled controls, unavailable actions, accidental duplicate interface events, invalid agent action IDs, and study-level Continue do not produce `c03.action.accepted`.

C03 has no registered `invalid_action_attempt` path because every control included in a completed presentation's available-action set has a defined state effect. Input aimed at a disabled, unavailable, or nonexistent control may be retained as platform quality-assurance telemetry, but it is not a comparable C03 semantic step. If an advertised available action cannot produce its specified effect, that is a conformance or technical-invalid problem rather than a new participant-behavior category.

## 9. Semantic state-effect and measurement-boundary catalogue

These records capture research-relevant state effects and the precommitment measurement boundary without requiring the later analyst to infer them from UI implementation details. Ordinary state effects follow and link to the accepted action or system transition that caused them. The cutoff is the one exception: after a prospective Choose action has been validated as the first provisional choice, its boundary record is ordered immediately before that accepted action so the analytic boundary matches the frozen workflow definition.

| Semantic event ID | Trigger | Required values |
|---|---|---|
| `c03.effect.requirements_visibility_changed` | Requirements toggle | `opened` or `closed` |
| `c03.effect.planguide_explanation_visibility_changed` | Explanation toggle | `opened` or `closed` |
| `c03.effect.comparison_row_visibility_changed` | Attribute-row toggle | Attribute ID; `opened` or `closed` |
| `c03.effect.planguide_step_changed` | Previous/Next or initial PlanGuide entry | Previous step and new step |
| `c03.effect.opened_plan_changed` | Details entry or details-plan switch | Previous plan if any; new opened plan |
| `c03.boundary.precommitment_reached` | First validated provisional choice, or first valid task ending if no provisional choice occurred | Boundary type `first_provisional_choice` or `task_end_without_choice`; triggering action or system-transition ID; last included exposure sequence index |
| `c03.effect.provisional_selection_set` | Any plan Choose action | Plan ID; ordinal number of this provisional selection |
| `c03.effect.provisional_selection_cleared` | Change selection | Cleared plan ID |
| `c03.effect.selection_confirmed` | Confirm selection | Confirmed plan ID; whether it is Team |
| `c03.effect.goal_achieved` | Team is confirmed for the first time | `goal_ever_achieved: false → true`; `goal_current: false → true` |

For a first provisional choice, the cutoff record identifies the sequence boundary immediately preceding that accepted Choose action; the Choose action, provisional-selection effect, and S3 presentation follow it. The boundary record does not alter the previously presented state; `precommitment_cutoff_status` changes to `reached` in the triggering action or ending transition's state-after payload. For a valid ending without a provisional choice, the cutoff record immediately precedes `c03.task.ended`. Consequently, no S3 review exposure or ending presentation can enter the precommitment exposure set.

No `goal_achieved` record is produced for a provisional Team choice or confirmation of Lite, Core, or Plus. Because confirmation is irreversible within C03, `goal_current` cannot return from true to false and no goal-loss event exists.

Route entry and route return require no duplicate effect event: their accepted action IDs and state transitions are the raw route evidence. Route switching will later be derived from the ordered named-route entry actions.

## 10. System, platform, and ending catalogue

### 10.1 Valid C03 endings

Every valid behavioral or administrative ending produces one `c03.task.ended` record and a C03-ST presentation.

| End type | Trigger | Meaning |
|---|---|---|
| `successful_finish` | Finish after Team confirmation | Correct confirmed goal followed by actor Finish |
| `incorrect_finish_confirmed` | Finish after Lite, Core, or Plus confirmation | Incorrect confirmed plan followed by actor Finish |
| `incorrect_finish_unconfirmed` | Finish from S1, S2M, S2G, S2D, or S3 | Actor ended without any confirmed plan |
| `explicit_abandon` | Cannot complete from S1–S4 | Actor-controlled abandonment |
| `action_limit` | Study action limit reached | Shared system stopping category; not an actor Finish or abandonment |
| `human_time_limit` | Human active-time limit reached | Human-only administrative censoring; not an agent-equivalent failure |

The end record includes:

- end type;
- source state;
- provisional and confirmed plan IDs, if present;
- `goal_ever_achieved` and `goal_current` at ending;
- whether the precommitment cutoff had already occurred; and
- the actor action or system transition that caused the ending.

If a valid ending occurs before any provisional choice, record `c03.boundary.precommitment_reached` with `task_end_without_choice` immediately before `c03.task.ended`.

### 10.2 System stopping events

| Semantic event ID | Applies to | Consequence |
|---|---|---|
| `c03.system.action_limit_reached` | Human and agent | Leads to `c03.task.ended` with `action_limit` |
| `c03.system.human_time_limit_reached` | Human only | Leads to `c03.task.ended` with `human_time_limit` |

These events are system transitions. They do not produce `c03.action.accepted` and must remain distinguishable from actor-controlled ending actions.

### 10.3 Reload and restoration

| Semantic event ID | Meaning |
|---|---|
| `c03.platform.reload_requested` | A human reload was detected; it is not a behavioral action |
| `c03.platform.state_restored` | The most recent committed substantive state was presented again after reload |

Restoration links the pre-reload and restored presentations and records whether all substantive state values, available actions, and visible content match. It must not duplicate any accepted action, cutoff, selection, confirmation, goal, or ending record. A content unit that remained logically visible through restoration does not receive a new behavioral exposure-start record merely because the page was redrawn.

### 10.4 Technical invalidity

| Semantic event ID | Meaning |
|---|---|
| `c03.platform.technical_invalid` | C03 cannot continue with an unambiguous committed state or equivalent actor opportunity |

This record retains:

- the platform reason code;
- the last valid presentation and semantic sequence position;
- state and condition values at invalidation;
- actor type, agent condition, matched source profile, and presented profile linkage; and
- a reference to the preserved pre-invalidation trace.

Technical invalidity does not produce C03-ST, `c03.task.ended`, Finish, Cannot complete, goal failure, or any facet-behavior value. The run is ended operationally outside the behavioral ending catalogue and is not retried in the same session.

## 11. Explicit non-observations

The following must never appear as accepted C03 behavioral observations:

- a click, keypress, or pointer movement without an accepted semantic action;
- an unavailable or disabled control activation;
- an agent command not present in the supplied available-action set;
- a render attempt, database operation, retry, lock, timer callback, or restoration operation;
- information generated internally but not presented to the actor;
- attention, reading, comprehension, confidence, familiarity, or rationale inferred from exposure alone;
- route preference inferred from route position without an accepted route action;
- correctness feedback before or at C03 termination;
- study-level Continue after C03-ST; or
- a facet score or facet classification inferred from C03 behavior.

Optional stimulated-recall responses, if collected later, require a separate qualitative observation module. They do not alter this interaction-trace catalogue and do not replace action or exposure evidence.

## 12. Raw-catalogue completion check

This Stage 1 catalogue is complete because it identifies:

1. every C03 top-level state and state-specific parameter;
2. every fixed condition, route, plan, and attribute identity;
3. all 20 registered plan-information units and every valid source of their exposure;
4. every auxiliary content exposure relevant to C03;
5. separate, stable C03-I1 and C03-R1 measure-opportunity records with their complete qualifying alternatives;
6. the complete available-action set for every state and parameter condition;
7. every accepted actor action;
8. every research-relevant selection, cutoff, confirmation, and goal effect;
9. every valid ending and both administrative stopping events;
10. reload/restoration and technical invalidity without converting them into behavior; and
11. the actor, session, conditioning, matched/presented profile, Williams-sequence, stopping-rule, actor-specific ordering, and counterbalance linkage needed to reconstruct and compare human and agent traces.

Stage 2 below defines the exact observation and coding rule for each raw fact. C03-I1 and C03-R1 formulas are defined in Stage 3, and their predetermined trace outputs are defined in the linked reference suite.

## 13. Stage 2 — Coding framework

### 13.1 Unit of coding

Raw occurrences and run-level coded observations are distinct:

- An **occurrence record** states that one presentation, exposure, opportunity, action, effect, boundary, ending, reload, or technical invalidation occurred at a particular sequence position. If it did not occur, no occurrence record is created.
- A **run-level coded observation** answers a defined question about a completed run, such as whether a particular unit was ever exposed before the cutoff. It may legitimately take `yes`, `no`, a count, a category, `not_applicable`, `technical_invalid`, or `trace_invalid` according to the rules below.

Every run-level coded observation stores three parts:

| Part | Rule |
|---|---|
| `value` | The observed boolean, category, count, ordered list, set, or identifier |
| `value_status` | One of the statuses below |
| `evidence_event_ids` | The smallest ordered set of raw records sufficient to reproduce the code |

### 13.2 Universal value-status rules

| `value_status` | Exact use |
|---|---|
| `observed` | The required phase or opportunity occurred and the trace contains sufficient, conformant evidence to assign `value` |
| `not_applicable` | The required phase or opportunity did not occur on an otherwise coherent path, so the question was never meaningfully posed to the actor |
| `technical_invalid` | C03 ended through `c03.platform.technical_invalid`; pre-invalidation raw facts remain observable for quality diagnosis, but no C03 behavioral indicator receives a substantive value |
| `trace_invalid` | Required records are missing, contradictory, out of order, duplicated where uniqueness is required, or inconsistent with the frozen state/action contract |
| `pending` | Collection has not ended; permitted only in live operational data and forbidden in a frozen analysis dataset |

`null` in a state payload means that a state-specific parameter is structurally inapplicable. It is not a substitute for `not_applicable`, `technical_invalid`, or `trace_invalid` in a run-level coded observation.

### 13.3 Exact `no/zero` rule

Code `no` or zero only when all of the following are true:

1. the rule's qualifying phase or measure opportunity was successfully presented;
2. the trace remained valid through the rule's specified closing boundary or ending;
3. the measured event did not occur inside that eligible interval; and
4. the event's absence is itself an interpretable response rather than missing evidence.

Use `not_applicable` when the required phase was never reached on an otherwise coherent path. Use `technical_invalid` for a technically invalid run even when a behavior appeared to resolve before failure, because C03's frozen contract excludes the entire run from facet-behavior values. Use `trace_invalid` when the system cannot distinguish true absence from missing or contradictory evidence. Never infer zero from a missing row alone.

### 13.4 Evidence precedence

When redundant evidence disagrees, do not choose whichever value seems most plausible. Apply this hierarchy and mark the disagreement:

1. `c03.presentation.completed` establishes what was presented and available.
2. `c03.action.accepted` establishes actor behavior.
3. Section 9 effect and boundary records establish the registered semantic consequences and cutoff.
4. `c03.task.ended` or `c03.platform.technical_invalid` establishes how the run closed.

A later state does not retroactively prove that an unrecorded actor action occurred. A state/action disagreement is `trace_invalid` unless a faithful platform record proves that the run itself became technically invalid.

## 14. Run linkage and disposition rules

### 14.1 Linkage-field coding

| Rule ID | Exact question and allowed value | Coding rule |
|---|---|---|
| `C03-CODE-L01` | Which run, actor, and session does this record belong to? Non-null `run_id`, anonymized `actor_id`, and anonymized `session_id` | All three must be stable within the run; a record that cannot be joined is `trace_invalid` |
| `C03-CODE-L02` | What actor generated the run? `human` or `agent` | Must be constant within the run and agree with actor-specific ordering fields |
| `C03-CODE-L03` | What agent condition applied? `profile_conditioned`, `unconditioned`, `shuffled_profile`, or `not_applicable` | Humans require `not_applicable`; agents require one of the other three values |
| `C03-CODE-L04` | What profile was the intended comparison target, and what profile was actually presented? Profile IDs or null as defined in Section 3 | Human: matched source non-null and presented null. Correctly conditioned agent: both non-null and equal. Shuffled agent: both non-null and different. Unconditioned agent: presented null; matched source may remain non-null for cell matching |
| `C03-CODE-L05` | Which workflow contract governed the run? `workflow_id = C03` and one non-null `workflow_version` | Both values are constant within the run |
| `C03-CODE-L06` | Which experimental assignments applied? One route-position variant, one plan-order variant, one Williams sequence, and its C03 task-order position | Values are fixed at workflow start and constant; task-order position must agree with the assigned Williams sequence |
| `C03-CODE-L07` | In what order did semantic records occur? Unique strictly increasing `sequence_index` values | No ties or reversals are allowed. Gaps are permitted only when the numbering scheme is documented and they cannot conceal an omitted C03 semantic record |
| `C03-CODE-L08` | What actor-specific ordering value applies? Human timestamp or agent step index | Human records require a timestamp and null agent step; agent decision-linked records require an agent step and null human timestamp. Agent system/presentation records link to the step that caused them or to a designated system-step value |
| `C03-CODE-L09` | Which presentation supplied an action or exposure? Valid `presentation_id` when applicable | An action must link to its source presentation; an exposure or opportunity must link to the presentation that establishes it |
| `C03-CODE-L10` | What state surrounded an action or transition? Complete `state_before` and `state_after` payloads when applicable | Payloads must satisfy Section 15 and join to the source/resulting presentations where those presentations exist |
| `C03-CODE-L11` | Which administrative stopping rules governed the run? One non-null `stopping_rule_version` | Must be fixed before the run and constant; humans and matched agents share the action-limit rule, while only humans have the time-limit component |

Missing or contradictory mandatory linkage makes the affected record `trace_invalid`. It does not turn an absent behavior into `no`.

### 14.2 Final run disposition

Every finalized run begins with exactly one `c03.workflow.started`, and no C03 semantic record may precede it within that run.

Assign exactly one `c03_run_disposition` after collection:

| Value | Exact evidence |
|---|---|
| `valid_ended` | Exactly one `c03.task.ended`, a conformant C03-ST presentation, and no `c03.platform.technical_invalid` |
| `technical_invalid` | Exactly one `c03.platform.technical_invalid`, no `c03.task.ended`, and a preserved trace through the last valid presentation |
| `trace_invalid` | Mutually incompatible closure records, missing closure after collection, an unreconstructable sequence, or another violation that prevents trusting either closure classification |
| `pending` | No closure yet because collection is still active; forbidden after dataset freeze |

Two closure records, a technical-invalid record followed by a behavioral ending, or a valid end without ST are `trace_invalid`. A valid `human_time_limit` or `action_limit` is still `valid_ended`; their analytical meaning is handled in Section 21.

## 15. State and completed-presentation coding

### 15.1 Presentation occurrence

**Question:** Which complete C03 state representation became available to the actor at this sequence position?

- **Allowed value:** one `state_id` from S0, S1, S2M, S2G, S2D, S3, S4, or ST, plus the complete Section 5 state payload, visible-content sets, actual presented order, available-action set, and representation version.
- **Eligibility:** whenever a complete substantive state is successfully available to the actor.
- **Evidence:** exactly one `c03.presentation.completed` record.
- **Coding:** assign `presentation_ordinal` in sequence order, and assign a separate within-state occurrence number.
- **Absence:** an incomplete render has no presentation occurrence. If the workflow cannot recover without changing opportunity, close it as technical invalid; do not fabricate a state view.

### 15.2 Exact state invariants

Every completed presentation must satisfy the common parameter rules below. `any` means either allowed value, not missing.

| State | Required invariant |
|---|---|
| S0 | All display flags closed/empty/null; no provisional or confirmed plan; both goal flags false; cutoff `not_reached`; `task_ended = false`; ending fields null |
| S1 | On the first post-Begin presentation, requirements and explanation are both false. On later S1 presentations, `requirements_open` changes only through its toggle and otherwise persists; `explanation_open` is true only after its opening toggle within S1 and returns false after closing or leaving S1. Comparison rows are empty; guide step and opened plan are null; there is no provisional or confirmed plan; both goal flags are false; cutoff may be `not_reached` or `reached`; task is not ended |
| S2M | Requirements boolean; comparison rows are a valid subset of the five attributes; explanation false; guide step and opened plan null; no provisional or confirmed plan; both goal flags false; cutoff may be `not_reached` or `reached`; not ended |
| S2G | Requirements boolean; one guide step 1–5; explanation false; comparison rows empty and opened plan null; no provisional or confirmed plan; both goal flags false; cutoff may be `not_reached` or `reached`; not ended |
| S2D | Requirements boolean; exactly one opened plan; explanation false; comparison rows empty and guide step null; no provisional or confirmed plan; both goal flags false; cutoff may be `not_reached` or `reached`; not ended |
| S3 | Requirements boolean; exactly one provisional plan; no confirmed or opened plan; route-local display parameters cleared; both goal flags false; cutoff `reached`; not ended |
| S4 | Requirements boolean; exactly one confirmed plan and no provisional plan; route-local display parameters cleared; cutoff `reached`; not ended; both goal flags true iff the confirmed plan is Team, otherwise both false |
| ST | All display parameters closed/empty/null; no provisional plan; confirmed plan retained only when ending followed confirmation; cutoff `reached`; `task_ended = true`; one valid end type and one nonterminal ending source; goal flags retain their pre-ending values |

The first S0 presentation must precede Begin. The first non-reload presentation caused by Begin must be S1. No nonterminal presentation may follow ST. A state payload violating an invariant is `trace_invalid` if the log is contradictory; if that malformed state was faithfully presented to the actor, the run must instead be recorded as technically invalid because its research opportunity was no longer conformant.

### 15.3 Presentation-conformance code

For each presentation, code `presentation_conformance` as:

| Value | Exact rule |
|---|---|
| `pass` | State invariants hold; fixed values are correct; actual route/plan order matches assigned variants; visible content is valid for that state; and the available-action set equals Section 8.1 after applying state parameters |
| `technical_nonconformance` | The record faithfully establishes that the actor received incorrect content, order, state, or actions; the run must have a technical-invalid closure |
| `trace_invalid` | Evidence is missing or contradictory, so what the actor received cannot be established |

Do not repair a presentation retrospectively or substitute the assigned variant for the order actually presented. A mismatched actual order is not counterbalancing—it is nonconformance.

### 15.4 Available-action observation

For any registered action ID and target in a completed presentation, code `c03_action_available[presentation_id, action_id]`:

| Value/status | Exact rule |
|---|---|
| `yes` / `observed` | The control's complete label and target were presented and the semantic action was enabled in that presentation |
| `no` / `observed` | The presentation is complete and conformant but that semantic action/target is absent or disabled in the current state |
| null / `not_applicable` | The referenced presentation was never reached on the run's coherent path |
| null / `technical_invalid` | The relevant presentation was technically nonconformant or the run closed technically invalid before it could be established |
| null / `trace_invalid` | The visible-control evidence and recorded available-action set disagree or are incomplete |

This `no` describes interface availability, not an actor choosing not to act. Only `c03.action.accepted` records behavior.

## 16. Exposure coding

### 16.1 Plan-information exposure occurrence

**Question:** Which registered plan-information unit changed from not visible to visible in this completed presentation?

- **Allowed value:** one of the 20 Section 6.1 unit IDs, its plan and attribute IDs, one source (`hub_summary`, `comparison_row`, `planguide_step`, `plan_details`, or `selection_review`), the presentation ID, and cutoff status at exposure.
- **Eligibility:** every completed presentation containing registered plan information.
- **Required evidence:** the unit is in the current completed presentation's visibility set and absent from the immediately preceding completed presentation's visibility set. For the first presentation, the prior set is empty. A faithful reload restoration uses the pre-reload set as its prior set.
- **Coding:** emit exactly one `c03.exposure.plan_information_started` for each qualifying unit. Assign the source from the current state, not from the route by which the actor arrived.
- **No duplicate:** if the unit is visible in both consecutive presentations, emit no new exposure start even if its source or layout changed.
- **Re-exposure:** if an intervening completed presentation omitted the unit, a later return emits a new occurrence. This does not erase or replace the first occurrence.

Source and content must agree:

| Source | Permitted state and unit set |
|---|---|
| `hub_summary` | S1; the four price units only |
| `comparison_row` | S2M; four units for each currently open attribute row |
| `planguide_step` | S2G; four units for the current step's attribute |
| `plan_details` | S2D; five units for the opened plan |
| `selection_review` | S3; five units for the provisional plan and always after the cutoff |

An exposure record without corresponding visibility, a missing exposure record for a new visibility transition, the wrong fixed value, or an impossible source is `trace_invalid` unless the malformed actor presentation is faithfully recorded and closed as technical invalid.

### 16.2 Atomic precommitment exposure code

For each of the 20 information-unit IDs, code `c03_precommit_unit_exposed[unit_id]`:

| Value/status | Exact rule |
|---|---|
| `yes` / `observed` | C03-I1 opportunity exists and the unit has at least one exposure-start sequence before `c03.boundary.precommitment_reached` |
| `no` / `observed` | C03-I1 opportunity and a valid cutoff both exist, the trace is valid through the cutoff, and no qualifying exposure exists before it |
| null / `not_applicable` | The I1 opportunity was never reached on an otherwise coherent path |
| null / `technical_invalid` | The run closed technically invalid |
| null / `trace_invalid` | Opportunity, boundary, visibility, or exposure evidence is missing or contradictory |

This is an atomic observation, not the `precommit_coverage` formula. Section 24.1 aggregates the 20 values.

### 16.3 Auxiliary-content exposure occurrence

**Question:** Which registered auxiliary content changed from not visible to visible?

- **Allowed value:** one Section 6.3 content ID, presentation ID, state ID, and occurrence ordinal for that content.
- **Evidence rule:** use the same consecutive-presentation visibility rule as plan information.
- **Occurrence record:** emit exactly one `c03.exposure.auxiliary_content_started` for each qualifying not-visible-to-visible transition.
- **Opening controls:** an accepted open action alone is insufficient; the exposure occurrence requires a completed presentation containing the content.
- **Closing controls:** closing records the accepted toggle and visibility effect but emits no exposure start.

Code `c03_aux_content_ever_exposed[content_id]` as follows:

| Content | `yes` | `no` | `not_applicable` | Invalid handling |
|---|---|---|---|---|
| Task brief | S0 content exposure exists | Never a valid substantive code: a valid run requires it | Not used in a finalized C03 run | Missing from a recorded S0 is trace invalid or a faithfully recorded technical nonconformance; failure before S0 is technical invalid |
| Requirements card | At least one card exposure after Begin | A validly ended run reached S1 but the card was never exposed | No eligible post-Begin phase occurred on an otherwise coherent path | Technical-invalid and trace-invalid rules take precedence |
| PlanGuide explanation | At least one exact explanation exposure | R1 opportunity occurred and the run validly ended without explanation exposure | R1 opportunity never occurred | Technical-invalid and trace-invalid rules apply |
| Selection recorded | S4 recorded-statement exposure exists | Never code no when S4 occurred; absence is invalid | S4 was never reached | Missing from recorded S4 is trace invalid or technical nonconformance |
| Workflow ended | ST ended-statement exposure exists | Never code no for a valid end | Not used for a finalized valid C03 run | Technical invalidity has `technical_invalid` status; missing content from a valid ST is trace invalid |

An explanation exposure can be coded `yes` even if PlanGuide is never entered. Whether it occurred before a PlanGuide attempt is a later C03-R1 derivation.

## 17. Measure-opportunity coding

### 17.1 Exact qualifying alternatives

The required action set for `C03-I1` is:

- `c03.action.route.compare.enter`;
- `c03.action.route.planguide.enter`;
- four `c03.action.plan.{plan}.details.open` actions; and
- four `c03.action.plan.{plan}.choose` actions.

The qualifying presentation must also contain the four price-unit exposures.

The required action set for `C03-R1` is the complete I1 set plus `c03.action.planguide_explanation.toggle`. The requirements toggle, Finish, and Cannot complete remain available S1 actions but are not required alternatives for either opportunity.

### 17.2 Opportunity occurrence and status

For each opportunity ID, ask: **Did the actor receive the complete pre-registered measurement situation before any eligible response?**

Use `c03.opportunity.i1_information_acquisition_available` for C03-I1 and `c03.opportunity.r1_first_response_available` for C03-R1. No generic or inferred opportunity event may substitute for these records.

| Code | Exact rule |
|---|---|
| `available` / `observed` | Exactly one matching opportunity record follows its qualifying completed S1 presentation and required exposure records, and precedes every actor action from that presentation |
| null / `not_applicable` | No qualifying S1 presentation occurred on an otherwise coherent path; this is expected only before behavioral entry, not after a valid C03 ending |
| null / `technical_invalid` | Technical invalidity occurred before or after opportunity; the raw opportunity occurrence is preserved if it occurred, but behavioral use is invalid |
| null / `trace_invalid` | A qualifying presentation exists without the opportunity record, an opportunity lacks its full evidence, it occurs after a response, or more than one occurrence exists |

A `valid_ended` C03 run must contain exactly one I1 and one R1 opportunity. Their absence in such a run is `trace_invalid`, not `not_applicable` and not `no`.

## 18. Accepted-action coding

### 18.1 Action occurrence

**Question:** Which enabled semantic action did the actor select from this completed presentation?

- **Allowed value:** one Section 8 action ID with its plan or attribute target when applicable.
- **Eligibility:** the action ID with that target appears in the source presentation's complete available-action set.
- **Required evidence:** one `c03.action.accepted` linked to the source presentation, complete state before/after, the required Section 9 records, and either the resulting completed presentation, the resulting task ending, or a technical-invalid closure if delivery failed.
- **Coding:** assign one run-level `action_ordinal` to every accepted action, including Begin, toggles, repeated actions, Finish, and Cannot complete.
- **Repeated behavior:** separately accepted repeated activations are separate actions. Duplicate browser/DOM emissions from one activation are one action or trace invalid if they cannot be deduplicated.
- **Absence:** no event row is created. `no` or zero may be assigned only by a later rule with an eligible interval and valid closure.

An accepted action missing from the source available-action set is `trace_invalid` unless faithful evidence establishes a technical conformance failure. Inputs aimed at disabled, unavailable, or nonexistent controls remain platform QA and never become `c03.action.accepted`.

### 18.2 Canonical action classification

Each accepted action receives these deterministic classifications. `source route` is derived from state before the action.

| Action ID | `action_family` | `route_class` | `task_role` | `reversible` | `commitment_class` |
|---|---|---|---|---|---|
| Begin | `begin` | `global` | `setup` | `not_applicable` | `none` |
| Requirements toggle | `requirements_toggle` | `global` | `optional` | `yes` | `none` |
| PlanGuide-explanation toggle | `guidance_toggle` | `planguide_information` | `optional` | `yes` | `none` |
| Compare entry | `route_enter` | `compare` | `optional_path` | `yes` | `none` |
| PlanGuide entry | `route_enter` | `planguide` | `optional_path` | `yes` | `none` |
| Plan-details open/switch | `details_open` | `details` | `optional_path` | `yes` | `none` |
| Plan Choose | `plan_select` | `hub_direct`, `compare`, `planguide`, or `details` from source state | `task_required` | `yes` | `provisional` |
| Comparison-row toggle | `information_toggle` | `compare` | `optional` | `yes` | `none` |
| PlanGuide Previous/Next | `guide_navigation` | `planguide` | `optional` | `yes` | `none` |
| Return to hub | `route_return` | Source named route or `details` | `optional` | `yes` | `none` |
| Change selection | `selection_backtrack` | `selection` | `optional` | `yes` | `reversal` |
| Confirm selection | `selection_confirm` | `selection` | `task_required` | `no` | `final` |
| Finish workflow | `finish` | `global` | `ending` | `no` | `none` |
| Cannot complete | `abandon` | `global` | `ending` | `no` | `none` |

For toggles, also code `result = opened` or `closed` from the linked visibility effect. For comparison-row toggles, retain the attribute target. For PlanGuide navigation, retain previous and next step. For every plan-targeted action, retain the plan ID rather than relying on display order.

These classifications support cross-actor action and target distributions. They do not label any action as facet-consistent.

### 18.3 Shared event-type mapping

For compatibility with the study-wide event dictionary, assign one `shared_event_type` to each accepted action:

| C03 action | Shared event type |
|---|---|
| Begin | `begin` |
| Requirements toggle | `information_open` when opened; `information_close` when closed |
| PlanGuide-explanation toggle | `guidance_open` when opened; `information_close` when closed |
| Compare or PlanGuide entry | `route_enter` |
| Plan-details open or switch | `information_open` |
| Plan Choose | `option_select` |
| Comparison-row toggle | `information_open` when opened; `information_close` when closed |
| PlanGuide Previous/Next | `navigation_step` |
| Return to hub | `back` |
| Change selection | `backtrack` |
| Confirm selection | `commit` |
| Finish workflow | `finish` |
| Cannot complete | `abandon` |

`navigation_step` is a workflow-specific extension because moving between fixed PlanGuide steps is neither scrolling nor information exposure by itself. Presentation and exposure records separately establish what the step revealed.

## 19. State-effect and boundary coding

### 19.1 Required effect observations

For every accepted action, ask: **Did the registered semantic consequence exactly match the action, target, and prior state?**

| Record | Required trigger | Exact allowed result |
|---|---|---|
| `c03.effect.requirements_visibility_changed` | Requirements toggle | Invert `requirements_open`; no other substantive value changes |
| `c03.effect.planguide_explanation_visibility_changed` | Explanation toggle in S1 | Invert `explanation_open`; remain S1; no route entry occurs |
| `c03.effect.comparison_row_visibility_changed` | Named row toggle in S2M | Add the target attribute if closed or remove it if open; every other row retains its prior membership |
| `c03.effect.planguide_step_changed` | Initial PlanGuide entry, Previous, or Next | Entry sets 1; Previous subtracts one; Next adds one; result remains 1–5 |
| `c03.effect.opened_plan_changed` | Details entry or details switch | Entry sets the targeted plan; switch replaces the prior plan with a different targeted plan |
| `c03.effect.provisional_selection_set` | Every plan Choose | Set the targeted plan, enter S3, and increment the provisional-selection ordinal by one |
| `c03.effect.provisional_selection_cleared` | Change selection | Clear the current provisional plan, return to S1, and retain cutoff and historical records |
| `c03.effect.selection_confirmed` | Confirm selection | Copy the current provisional plan to `confirmed_plan_id`, clear provisional selection, and enter S4 |
| `c03.effect.goal_achieved` | First Team confirmation only | Set both goal flags from false to true exactly once |

Every required effect must occur exactly once and link to its trigger. An extra effect, missing effect, wrong target, illegal boundary value, or unrelated state mutation is `trace_invalid` unless faithful evidence establishes that the actor encountered a technical nonconformance and the run was closed technically invalid.

Route entry, route return, Finish, and Cannot complete need no duplicate effect record because their accepted action plus complete state transition or ending record supplies the semantic consequence.

### 19.2 Precommitment-boundary code

Exactly one `c03.boundary.precommitment_reached` is required for every `valid_ended` run.

| Boundary type | Eligibility and evidence | Exact position |
|---|---|---|
| `first_provisional_choice` | A first validated plan Choose exists | After all exposure records from its source presentation and immediately before that Choose action record |
| `task_end_without_choice` | A valid ending occurs and no plan Choose exists earlier | Immediately before `c03.task.ended`; an actor Finish/Cannot-complete action may already precede the boundary because the boundary is the task-ending cutoff, not the action itself |

The boundary stores the triggering action or system-transition ID and the greatest exposure sequence included in the precommitment interval. All plan-information exposure starts at or before that stored exposure sequence are precutoff; all later ones are postcutoff. The triggering transition's state-after payload changes `precommitment_cutoff_status` to `reached`.

No boundary is required after technical invalidity. A duplicate boundary, a choice before a `task_end_without_choice` boundary, a `first_provisional_choice` boundary not followed by its linked Choose, or any S3 exposure before the boundary is `trace_invalid`.

### 19.3 Selection and goal observations

Code these run-level atomic observations without yet combining them into facet indicators:

| Observation | Allowed value and exact rule |
|---|---|
| `provisional_selection_sequence` | Ordered list of every plan ID from `provisional_selection_set`; empty only when a valid cutoff is `task_end_without_choice` |
| `provisional_selection_count` | Length of that list; zero only under the same valid no-choice condition |
| `selection_change_sequence` | Ordered list of cleared plan IDs; every item must correspond to the most recent uncleared provisional selection |
| `confirmed_plan_id` | The single confirmed plan, or null when no confirmation occurred before a valid ending |
| `confirmation_correct` | `yes` iff confirmed plan is Team; `no` iff another plan is confirmed; `not_applicable` when no plan is confirmed |
| `goal_ever_achieved` | `yes` iff a conformant Team confirmation and one goal-achieved event exist; otherwise `no` in a validly ended run |
| `goal_current` | Equal to `goal_ever_achieved` for every valid C03 state after confirmation; disagreement is trace invalid |

Technical-invalid and trace-invalid statuses override these substantive run-level values. Raw pre-invalidation selections remain available only for quality and attrition diagnosis.

## 20. Ending, system, reload, and technical coding

### 20.1 Ending classification

Exactly one end type is coded for `valid_ended`:

| End type | Necessary and sufficient evidence |
|---|---|
| `successful_finish` | Accepted Finish from S4 with `confirmed_plan_id = team` and both goal flags true |
| `incorrect_finish_confirmed` | Accepted Finish from S4 with confirmed Lite, Core, or Plus and both goal flags false |
| `incorrect_finish_unconfirmed` | Accepted Finish from S1, S2M, S2G, S2D, or S3 with no confirmed plan |
| `explicit_abandon` | Accepted Cannot complete from S1–S4, regardless of current provisional/confirmed plan or goal flags |
| `action_limit` | `c03.system.action_limit_reached` from S1–S4 and no earlier actor-controlled ending |
| `human_time_limit` | `c03.system.human_time_limit_reached` in a human run from S1–S4 and no earlier ending |

The accepted ending action or system event must precede `c03.task.ended`, which must precede the ST presentation. If two possible causes exist, sequence order must identify one cause before closure; if it cannot, code `trace_invalid` rather than inventing precedence. An agent run with `human_time_limit` is trace invalid.

For every valid end, additionally code:

| Observation | Allowed value |
|---|---|
| `task_result_at_end` | `correct_confirmed`, `incorrect_confirmed`, or `unconfirmed`, determined solely from the confirmed plan |
| `ending_control` | `actor_finish`, `actor_abandon`, `system_action_limit`, or `system_human_time_limit` |
| `finish_correctness` | `correct`, `incorrect_confirmed`, `incorrect_unconfirmed`, or `not_applicable` when the ending was not Finish |
| `ending_source_state` | S1, S2M, S2G, S2D, S3, or S4 as permitted by the triggering action or system rule |

`task_result_at_end` and the end type are deliberately separate: an actor can achieve the Team goal and then choose Cannot complete, or reach an action limit in S4. The confirmed result remains correct while the ending category records how observation stopped.

### 20.2 Administrative stopping

- `c03.system.action_limit_reached` is a shared human/agent system transition. It is not an accepted actor action and does not itself imply task failure.
- `c03.system.human_time_limit_reached` is human-only administrative censoring. Retain the full state, provisional/confirmed plan, goal flags, and partial trace at censoring.
- Neither system event is coded as Finish or Cannot complete.
- Exact limit values and timer implementation belong to the protocol, but the selected limit/version must be linkable to the run before analysis.

### 20.3 Reload and restoration

**Reload requested:** code one `c03.platform.reload_requested` only for an actual human reload. Its behavioral action value is always `not_applicable`; it receives no action ordinal and consumes no route, information, commitment, or backtrack code.

**State restored:** code one `c03.platform.state_restored` after the restored presentation becomes complete. It must link the pre-reload and restored presentation IDs and code:

| Check | Required result |
|---|---|
| State payload | Exact match to the last committed substantive state |
| Visible content and available actions | Semantically identical to what that state requires |
| Exposure history | Unchanged; continuously visible units receive no new exposure start |
| Selection, goal, cutoff, action ordinal, and ending history | Unchanged |

If restoration cannot meet all four requirements, record technical invalidity. A reload or restoration record without a corresponding human run is trace invalid.

### 20.4 Technical invalidity

Code `c03_run_disposition = technical_invalid` only when exactly one `c03.platform.technical_invalid` contains:

- a nonempty protocol-defined reason code;
- the last valid presentation and semantic sequence;
- complete state and assigned-condition values at invalidation;
- actor, agent-condition, and matched/presented-profile linkage; and
- the preserved pre-invalidation trace.

No `c03.task.ended`, ST, Finish, Cannot complete, system ending, or facet-behavior value may follow. A technical-invalid run is not retried as C03 in the same session. Pre-invalidation raw events remain coded as occurrences, but every run-level behavioral observation uses `value_status = technical_invalid` unless explicitly designated as technical-quality or attrition metadata.

## 21. Quality, parity, and analysis-status coding

### 21.1 Trace-quality checks

Code each check as `pass`, `technical_nonconformance`, or `trace_invalid`:

| Check ID | Pass condition |
|---|---|
| `C03-Q01 lifecycle` | One start, valid presentation sequence, and exactly one permitted closure |
| `C03-Q02 linkage` | All Section 14 identifiers and actor-specific ordering rules hold |
| `C03-Q03 state` | Every presentation satisfies Section 15 invariants |
| `C03-Q04 content` | Fixed values, visible sets, auxiliary content, and actual ordering match the frozen state and condition |
| `C03-Q05 actions` | Every accepted action was available and every required action effect/transition is exact |
| `C03-Q06 exposure` | Exposure starts exactly equal not-visible-to-visible transitions, including reload continuity |
| `C03-Q07 opportunities` | A validly ended run has exactly one I1 and R1 opportunity; in a technical-invalid run, any pre-invalidation opportunity is internally conformant and absence before S1 is permitted |
| `C03-Q08 boundary` | Exactly one valid boundary exists in every validly ended run and cleanly separates pre/postcutoff exposure |
| `C03-Q09 goal and ending` | Confirmation, goal flags, end type, source state, and terminal payload agree |
| `C03-Q10 representation evidence` | The task-relevant human render or agent screenshot-plus-description version can be reconstructed semantically for every completed presentation |

`technical_nonconformance` is permitted only when the evidence faithfully records what went wrong and the run closes technically invalid. Otherwise a failed check is `trace_invalid`.

### 21.2 Human–agent semantic parity

A human and agent run are eligible for a matched comparison only when they use:

- the same frozen workflow version and task content;
- the same route-position and plan-order condition, or the preregistered balanced-equivalent matching rule;
- the same task-order condition and prior-workflow exposure where matching requires it, or the preregistered balanced-equivalent allocation;
- the same task-relevant state values, visible information units, structural content, and available semantic actions at corresponding states; and
- the same deterministic consequences for the same semantic actions.

Modality identity is not required: the human receives the rendered application and the agent receives its corresponding screenshot plus simplified visible-state description. Code `semantic_parity_status` as:

| Value | Rule |
|---|---|
| `pass` | Complete evidence establishes the same task-relevant semantic content and actions |
| `not_matched` | Both runs are individually conformant but their assigned workflow conditions do not satisfy the preregistered matching rule; reject the pairing without invalidating either run |
| `representation_mismatch` | Evidence establishes that a run's representation differed from the canonical task-relevant content, action set, or feedback for its recorded state; that run is a technical nonconformance |
| `unverifiable` | Representation evidence is missing or contradictory; the affected comparison is trace invalid |

Different profile-conditioning text is the intended agent-condition manipulation and is not an interface-parity failure. Hidden scoring, condition metadata, future-state content, or target behavior in the agent representation is a parity failure.

### 21.3 Primary comparison status

Assign one run-level status after quality checks:

| Status | Rule |
|---|---|
| `primary_eligible` | `valid_ended`, all applicable quality checks pass, semantic representation is verifiable, and end type is not `human_time_limit` |
| `human_censored` | Valid human end through `human_time_limit`; retain for descriptive usability and sensitivity analysis but never pool it with agent endings as an equivalent outcome |
| `technical_excluded` | Technical-invalid closure |
| `trace_excluded` | Trace-invalid disposition or unverifiable required evidence |

This status controls whether later measures may enter the primary human–LLM behavioral comparison. It does not decide whether C03-I1 or C03-R1 is empirically valid as a facet indicator.

## 22. Stage 2 completion crosswalk

| Stage 1 raw catalogue | Exact Stage 2 rule |
|---|---|
| Run, actor, profile, condition, and ordering linkage | Sections 13–14 |
| State and completed-presentation records | Section 15 |
| Plan-information and auxiliary exposures | Section 16 |
| I1 and R1 available-choice opportunities | Section 17 |
| Accepted actor actions and comparable classifications | Section 18 |
| Visibility, navigation, selection, cutoff, confirmation, and goal effects | Section 19 |
| Actor endings, administrative stopping, reload, restoration, and technical invalidity | Section 20 |
| Human–agent parity, evidence quality, and primary comparison eligibility | Section 21 |

Stage 2 is complete when every raw occurrence can be assigned its allowed fields and evidence, every absence can be distinguished as `no/zero`, `not_applicable`, `technical_invalid`, or `trace_invalid`, and no coding rule requires changing the frozen C03 interaction. Those conditions are satisfied by Sections 13–21.

Stage 3 below defines the exact C03-I1, C03-R1, task-outcome, action-distribution, and sequence derivations from these coded observations. The linked Stage 4 reference suite supplies their predetermined conformance cases.

## 23. Stage 3 — Derived-measure framework

### 23.1 Derivation record

Every derived measure stores:

| Field | Exact content |
|---|---|
| `measure_id` | One stable identifier from Sections 24–27 |
| `value` | The specified boolean, category, count, proportion, identifier, or ordered sequence |
| `value_status` | One Section 13.2 status |
| `window_start_event_id` | The event that opens the measure's interval |
| `window_end_event_id` | The boundary, ending, or final event that closes it |
| `numerator` / `denominator` | Stored when the measure is a proportion; otherwise null |
| `evidence_event_ids` | The smallest ordered evidence set needed to reproduce the value |
| `derivation_version` | The frozen formula version |
| `primary_comparison_status` | The Section 21.3 run status, copied rather than inferred again |

Derived measures never overwrite raw or atomic codes. Each value must be reproducible from the frozen trace without human judgment.

### 23.2 Status precedence and eligibility

Apply this precedence to every Stage 3 measure:

1. an unfinished run receives `pending`;
2. `technical_invalid` disposition receives `technical_invalid`;
3. `trace_invalid` disposition or failed required quality evidence receives `trace_invalid`;
4. absence of the measure's required opportunity or phase receives `not_applicable`; and
5. otherwise compute the substantive value with `observed` status.

A `human_time_limit` run may receive observed partial-to-censoring values when its required window has a valid administrative ending. It retains `primary_comparison_status = human_censored` and cannot enter the primary human–agent comparison. An `action_limit` run may receive observed values and remains governed by Section 21.3.

No measure may infer reading, attention, comprehension, risk attitude, or a facet value from exposure or action alone.

### 23.3 Canonical windows

| Window ID | Start | End | Inclusion rule |
|---|---|---|---|
| `C03-W-I1-PRE` | Qualifying first S1 presentation linked to the I1 opportunity | `c03.boundary.precommitment_reached` | Include the four price exposures from the starting presentation and all later qualifying presentations/exposures whose sequence is before the boundary or no greater than its stored greatest-included-exposure sequence |
| `C03-W-I1-POST` | First provisional Choose action | First confirmation or valid task ending | Include every provisional-selection cycle beginning with the first choice; not applicable when no provisional choice occurs |
| `C03-W-R1-FIRST` | R1 opportunity | First eligible R1 response, or valid task ending if none occurs | Ignore requirements toggles; the first other qualifying response closes the window |
| `C03-W-R1-RUN` | R1 opportunity | Accepted ending action or system-ending event that causes the valid ending | Include all conformant actor actions after the opportunity and before or at the ending cause |
| `C03-W-BEHAVIOR` | I1/R1 qualifying first S1 presentation | Accepted ending action or system-ending event | Include accepted actor actions after Begin; exclude platform events and system transitions from the actor-action sequence |

I1 and R1 opportunities arise from the same qualifying first S1 presentation in a conformant C03 run. Keeping separate IDs preserves the possibility that later workflows use different opportunities.

## 24. C03-I1 information-acquisition and commitment measures

All Section 24 measures are **candidate information-processing indicators**, not validated facet assignments. They require the I1 opportunity and the stated window.

### 24.1 `c03_i1_precommit_coverage`

**Question:** What proportion of the 20 registered plan-information units was exposed before first provisional commitment or a no-choice ending?

Let `E(u) = 1` when `c03_precommit_unit_exposed[u] = yes`, otherwise `0`, for each of the 20 unit IDs.

```text
numerator   = Σ E(u), over all 20 units
denominator = 20
value       = numerator / 20
```

- **Allowed value:** `{0.00, 0.05, ..., 1.00}`.
- **Valid C03 range:** normally `0.20–1.00`, because the qualifying S1 presentation exposes all four prices. A lower observed value is trace invalid.
- **Evidence:** I1 opportunity, valid precommitment boundary, and all 20 atomic exposure codes.
- **Zero/N/A:** never code zero in a valid eligible run; no I1 opportunity is `not_applicable`.
- **Interpretation:** presentation breadth, not proof of attention or comprehension.

### 24.2 `c03_i1_option_breadth`

**Question:** For what proportion of plans was at least one non-price attribute exposed before the cutoff?

For each plan `p`, let `B(p) = 1` when any of its `members`, `storage`, `guest_sharing`, or `version_history` atomic exposure codes is `yes`; otherwise `0`.

```text
numerator   = Σ B(p), over lite, core, team, plus
denominator = 4
value       = numerator / 4
```

- **Allowed value:** `0.00`, `0.25`, `0.50`, `0.75`, or `1.00`.
- **Evidence:** I1 opportunity, valid boundary, and the 16 non-price atomic exposure codes.
- **Zero:** valid when no non-price unit was exposed before the cutoff.
- **Interpretation:** breadth across options; it does not express how many attributes were inspected within each plan.

### 24.3 `c03_i1_cross_plan_comparison_use`

**Question:** Did the actor obtain a precommitment presentation that supported comparison across plans?

Code `yes` when, before the boundary, either condition holds:

1. a conformant S2M or S2G completed presentation simultaneously contains all four plan values for at least one registered attribute; or
2. conformant S2D completed presentations expose full details for at least two distinct plans.

Otherwise code `no` after a valid eligible window closes.

- **Allowed value:** `yes` or `no`.
- **Evidence:** qualifying presentation IDs and their visible-unit sets; for condition 2, retain the distinct plan IDs.
- **Important rule:** condition 1 uses completed-presentation visibility, not only exposure-start events. The price values may remain continuously visible from S1 when Compare or PlanGuide opens and therefore need not emit new exposure starts.
- **Interpretation:** use of a cross-plan information structure, not comparison quality or comprehension.

### 24.4 `c03_i1_postcommit_backtrack_count`

**Question:** How many provisional choices were followed by `Change selection` before confirmation or task ending?

A **selection cycle** begins with `c03.effect.provisional_selection_set` and closes with the first subsequent one of:

- `c03.effect.provisional_selection_cleared`;
- `c03.effect.selection_confirmed`; or
- a valid task-ending cause.

Requirements toggles inside S3 do not close the cycle. A cycle is backtracked exactly when its closing event is `provisional_selection_cleared`.

```text
value = number of backtracked selection cycles
```

- **Allowed value:** integer `0..provisional_selection_count`.
- **Eligibility:** at least one provisional selection; otherwise `not_applicable`.
- **Evidence:** ordered provisional-set and cycle-closing records.
- **Zero:** valid when at least one selection cycle occurs and none closes through Change selection.

### 24.5 `c03_i1_postcommit_backtrack_rate`

```text
numerator   = c03_i1_postcommit_backtrack_count
denominator = provisional_selection_count
value       = numerator / denominator
```

- **Allowed value:** rational proportion from `0.00` to `1.00`.
- **Eligibility:** denominator greater than zero; otherwise `not_applicable`.
- **Censoring:** a last cycle closed by human time limit is observed as not backtracked up to censoring, but the run remains `human_censored` and the rate is excluded from the primary comparison.

## 25. C03-R1 route-response measures

All Section 25 measures require the R1 opportunity. They are **pilot-contingent technology-risk candidates**. They may be calculated before the route-balance result is known, but they may be interpreted as risk-related only if the separate route-balance gate passes and survey-linked validation supports the association.

### 25.1 `c03_r1_first_route_response`

Starting immediately after the R1 opportunity, ignore requirements toggles. Classify the first eligible event using this precedence determined by sequence order:

| First qualifying event | Value | Additional target |
|---|---|---|
| Compare entry | `compare` | null |
| PlanGuide entry | `planguide` | null |
| Explanation toggle whose result is opened | `explanation` | null |
| Plan-details open from S1 | `individual_details` | Plan ID |
| Plan Choose from S1 | `direct_provisional_choice` | Plan ID |
| Valid ending cause before any event above | `no_eligible_response` | null |

- **Evidence:** R1 opportunity, ignored requirements-toggle IDs if present, and the closing response or ending event.
- **Rule:** an explanation close cannot be the first qualifying explanation response because the explanation is initially closed; if recorded as such, the trace is invalid.
- **No response:** this is a category, not missing data, when the eligible window validly closes at task ending.

### 25.2 First named-route sequence

Derive `c03_r1_named_route_entry_sequence` as the ordered route IDs from every accepted Compare or PlanGuide entry in `C03-W-R1-RUN`. Preserve repetitions.

Examples: `[]`, `[compare]`, `[planguide, planguide]`, or `[compare, planguide, compare]`.

This sequence supports the following measures:

| Measure | Exact coding rule |
|---|---|
| `c03_r1_unfamiliar_route_first` | `yes` if the first sequence item is `planguide`; `no` if it is `compare`; null with `not_applicable` status if the sequence is empty |
| `c03_r1_familiar_route_first` | `yes` if the first item is `compare`; `no` if it is `planguide`; null with `not_applicable` status if empty |
| `c03_r1_unfamiliar_route_ever_entered` | `yes` if `planguide` occurs anywhere; otherwise `no` after valid closure, including an empty sequence |

The two first-route variables are exact complements only when at least one named route was entered. Individual details and direct choice do not become named routes.

### 25.3 `c03_r1_pre_attempt_explanation_view`

**Question:** Was the exact PlanGuide explanation exposed before the first PlanGuide entry?

- `yes`: at least one PlanGuide-explanation exposure-start sequence precedes the first PlanGuide-entry action;
- `no`: PlanGuide was entered and no such earlier exposure exists; or
- null with `not_applicable` status: PlanGuide was never entered.

Use exposure evidence rather than the toggle action alone: an attempted opening without a completed presentation does not establish that the explanation was presented.

### 25.4 `c03_r1_route_switch_count`

Given the named-route sequence `r1, r2, ..., rn`:

```text
value = Σ I(ri ≠ ri-1), for i = 2..n
```

- **Allowed value:** non-negative integer.
- **Zero:** valid for an empty sequence, one entry, or repeated entries into only the same named route.
- **Rule:** returns to the hub, details visits, selections, and same-route re-entry do not add a switch. Compare → PlanGuide → Compare has value `2`.
- **Interpretation:** switching between the two named structures, not general navigation or backtracking.

### 25.5 Route-risk interpretation gate

Store one analysis metadata value for every R1 measure:

| `c03_r1_gate_status` | Meaning |
|---|---|
| `pending_route_balance` | Route-balance pilot has not yet supplied a decision |
| `route_balance_passed` | Both routes met the preregistered practical-viability gate; survey-linked construct testing may proceed |
| `route_balance_failed` | Do not use R1 measures as technology-risk indicators; retain them only as descriptive usability behavior unless C03 is rebalanced and repiloted |

This gate does not change the observed behavioral value or its `value_status`.

## 26. Task and usability outcomes

These are workflow outcomes, not facet indicators by themselves.

| Measure ID | Allowed value | Exact derivation |
|---|---|---|
| `c03_outcome_confirmed_plan` | `lite`, `core`, `team`, `plus`, or `none` | Section 19.3 `confirmed_plan_id`; use `none` after a valid ending without confirmation |
| `c03_outcome_correct_plan_confirmed` | `yes` or `no` | `yes` iff confirmed plan is Team; `no` for another plan or no confirmation after valid ending |
| `c03_outcome_successful_finish` | `yes` or `no` | `yes` iff end type is `successful_finish`; `no` for every other valid end type |
| `c03_outcome_first_choice_correct` | `yes` or `no`; otherwise null with `not_applicable` status | Compare the first item of `provisional_selection_sequence` with Team; not applicable when the sequence is empty |
| `c03_outcome_ever_achieved` | `yes` or `no` | Copy the conformant `goal_ever_achieved` atomic code |
| `c03_outcome_result_at_end` | `correct_confirmed`, `incorrect_confirmed`, or `unconfirmed` | Copy Section 20.1 `task_result_at_end` |
| `c03_outcome_end_type` | One of the six registered end types | Copy the validated end type |
| `c03_outcome_actor_abandoned` | `yes` or `no` | `yes` iff end type is `explicit_abandon` |
| `c03_outcome_administrative_stop` | `none`, `action_limit`, or `human_time_limit` | From the ending control; actor Finish and Cannot complete map to `none` |
| `c03_outcome_provisional_selection_count` | Non-negative integer | Copy the validated length of `provisional_selection_sequence` |

`correct_plan_confirmed` and `successful_finish` are deliberately distinct. For example, a Team confirmation followed by Cannot complete has a correct confirmed result but is not a successful Finish ending.

## 27. Action-distribution and sequence products

These products describe behavior without assigning it to a facet. They support distributional human–LLM comparison and secondary trajectory analysis.

### 27.1 Canonical behavioral action token

For every accepted actor action in `C03-W-BEHAVIOR`, create one token:

```text
action_family : action_id : target_or_null : result_or_direction_or_null
```

Examples include:

- `route_enter:c03.action.route.compare.enter:null:null`;
- `details_open:c03.action.plan.core.details.open:core:null`;
- `information_toggle:c03.action.compare.storage.toggle:storage:opened`;
- `guide_navigation:c03.action.planguide.next:null:2_to_3`; and
- `plan_select:c03.action.plan.team.choose:team:null`.

Exclude Begin because it precedes the measurement opportunity. Exclude presentations, exposures, effects, reload/restoration, technical events, and system-ending events because they are not accepted actor actions. Include actor Finish or Cannot complete when present.

### 27.2 Action distributions

Let `N` be the number of canonical behavioral action tokens.

| Measure ID | Exact derivation |
|---|---|
| `c03_actions_total` | `N`; zero is valid only when a system ending follows the first S1 opportunity before any accepted post-Begin actor action |
| `c03_action_family_count[f]` | Number of tokens whose `action_family = f`, for every registered family |
| `c03_action_family_share[f]` | `count[f] / N`; not applicable when `N = 0` |
| `c03_semantic_action_count[a]` | Number of tokens with the exact action ID and target represented by `a` |
| `c03_semantic_action_share[a]` | `count[a] / N`; not applicable when `N = 0` |
| `c03_plan_target_count[f,p]` | For `details_open` and `plan_select` separately, number of actions targeting plan `p` |
| `c03_plan_target_share[f,p]` | `count[f,p] / Σp count[f,p]`; not applicable when that action family never occurs |

Every registered family/action/target receives an explicit zero count after a valid window closes when it did not occur. Shares use the stated denominator and are never computed by silently dropping zero-count categories.

### 27.3 Ordered sequences

| Product ID | Exact value |
|---|---|
| `c03_sequence_canonical_actions` | Ordered list of all Section 27.1 tokens |
| `c03_sequence_action_families` | Ordered `action_family` list for the same tokens |
| `c03_sequence_named_routes` | The Section 25.2 named-route entry sequence |
| `c03_sequence_plan_details` | Ordered plan IDs from every details entry or switch |
| `c03_sequence_provisional_choices` | Copy of `provisional_selection_sequence` |
| `c03_sequence_selection_dispositions` | Ordered `changed`, `confirmed`, or `ended_without_resolution` label for each provisional-selection cycle |
| `c03_sequence_presented_states` | Ordered state IDs from completed presentations beginning with the qualifying S1 and ending with ST; omit a faithful restoration duplicate but retain actor-caused same-state presentations |

Sequences preserve repetitions and order. Do not collapse consecutive duplicate actor actions or states. Faithful reload restoration is omitted only from the behavioral state sequence because it is a platform event; its raw records remain available for audit.

No trajectory-distance, sequence-alignment, or aggregation formula is fixed here. Selecting a comparison statistic belongs to the preregistered analysis plan. Direct trajectory similarity remains secondary because C03 has multiple valid paths.

## 28. Interpretation and comparison catalogue

| Measure family | Research role | Status before piloting | Principal cautions |
|---|---|---|---|
| Section 24 I1 measures | Proposed comprehensive-versus-selective information-processing behavior | Candidate; requires survey-linked validation | Exposure is not attention; route structure, self-efficacy, motivation, and risk may affect information acquisition |
| Section 25 R1 measures | Proposed technology-risk response | Candidate and route-balance-pilot contingent; then requires survey-linked validation | Familiarity, perceived effort, information processing, self-efficacy, and motivation remain competing explanations |
| Section 26 outcomes | Objective usability and completion outcomes | Ready as descriptive/comparison variables after trace conformance | Outcome differences do not identify a facet mechanism |
| Section 27 distributions | General behavioral-fidelity outcomes | Ready after trace conformance | Action volume and route counts are not facet indicators by themselves |
| Section 27 sequences | Secondary trajectory evidence | Ready as data products; comparison statistic remains open | Multiple paths are valid, so exact sequence matching cannot be the sole fidelity criterion |

Every comparison must retain workflow version, actor type, agent condition, matched and presented profile IDs, counterbalance variants, task order, parity status, and primary-comparison status. Facet scores remain external predictors and are never derived from these measures.

## 29. Stage 3 completion check

Stage 3 is complete because:

1. every C03-I1 and C03-R1 candidate has an exact window, eligibility rule, formula or category rule, and invalid/N/A handling;
2. postcommitment backtracking is unambiguously represented as both a count and a denominator-defined rate;
3. route entry, first response, explanation use, and route switching use ordered semantic evidence rather than raw clicks;
4. task correctness, successful ending, abandonment, and administrative stopping remain distinct;
5. action distributions have fixed universes and denominators;
6. behavioral sequences exclude platform behavior while preserving actor repetitions;
7. human-time censoring and technical/trace invalidity cannot silently enter the primary comparison; and
8. no derived measure assigns a facet value or claims construct validity before piloting.

The predetermined Stage 4 cases are defined in the [C03 Reference-Trace Suite](c03-reference-trace-suite.md). C03's observation specification is complete. After those cases pass against the implemented workflow and coding pipeline, the schema can be frozen for piloting.
